# Environment Readiness Protocol

> **Metadata**
>
> - last-updated-by: v4.1.0
> - last-verified-against-code: (set on first run)
> - staleness-policy: this file changes rarely. Trust it unless a command output contradicts it.

> **Overview:** A change is not checked until a check ran. Missing packages are a problem to fix. They are not a reason to skip the check. This protocol tells you how to decide what to run, how to get the project ready, and how to report the result. It works in every session. It matters most in headless sessions, where nobody can answer a question.

---

## 1. Read the Facts First

1. Read `testing/qa-profile.md`. Its commands win over any guess.
2. If a tool named `detect_environment` is available, call it. It reports: headless or not, the stack, the install command from the lockfile, whether packages are installed, the gate commands, the change tier, and a suggested plan.
3. If no such tool exists, look yourself: manifests (`package.json`, `pyproject.toml`, `pom.xml`, `composer.json`, `*.csproj`, `go.mod`, `Cargo.toml`), lockfiles, a `node_modules` or `.venv` folder, and the variables `CI` and `GITHUB_ACTIONS`.

## 2. Pick the Change Tier

Choose the tier from the files you plan to change or did change. When you are not sure, choose the higher tier.

| Tier | Typical change | Install packages? | Checks to run |
| ---- | -------------- | ----------------- | ------------- |
| 0 | Docs, text, images only | No | Link and format checks only if the project has them |
| 1 | Config or data files only | Only if a check needs them | Schema or lint check, if it exists |
| 2 | Code in one module or feature | Yes, if missing | Lint, type check, build, tests for the changed code |
| 3 | Manifests, lockfiles, build config, CI, migrations, shared modules, or a wide change | Yes | Everything in tier 2, then the full test suite, then integration or end-to-end tests that can run headless |

Test: if you are about to write "should build" or "should pass" in your report, the tier is at least 2. Run the check instead.

## 3. Restore Packages (Not a Dependency Change)

To restore packages means to install what the lockfile already lists. It does not change the project. Do it in tier 2 and 3 when packages are missing. Do it even when the directive says "do not add dependencies".

| Change type | Meaning | Needs pre-authorization? |
| ----------- | ------- | ------------------------ |
| Restore | Install from the lockfile. No tracked file changes. | No |
| Dependency change | Edit a manifest or lockfile, add or remove a package, bump a version | Yes |

Use the command that respects the lockfile:

| Ecosystem | Command |
| --------- | ------- |
| npm | `npm ci` |
| pnpm | `pnpm install --frozen-lockfile` |
| yarn | `yarn install --immutable` (or `--frozen-lockfile` on classic) |
| bun | `bun install --frozen-lockfile` |
| Python | `uv sync --frozen`, `poetry install --no-interaction`, or `pip install -r requirements.txt` |
| PHP | `composer install --no-interaction --prefer-dist` |
| .NET | `dotnet restore` |
| Java | `mvn -B -ntp dependency:go-offline` or `./gradlew dependencies` |
| Go / Rust | `go mod download` / `cargo fetch --locked` |

Rules:

- If the project pins a package manager (`packageManager` field), run `corepack enable` first.
- Run the install once per session. Skip it when the packages are already there and the lockfile did not change.
- Use quiet flags. On failure, read only the last 40 lines of output.
- After the install, run `git status`. No tracked file may change. If a lockfile changed, revert it and write a note.

## 4. When the Install Fails

Do not stop at the first error. Work down this list. Make at most two recovery attempts for each cause.

| Cause | What to do |
| ----- | ---------- |
| Network or registry timeout | Retry once after a short wait |
| Peer dependency conflict | For checking only, retry with the package manager's relaxed flag. Never keep the lockfile change. Write a note |
| Wrong runtime version | Read `.nvmrc`, `engines`, `.tool-versions`. Use the version manager that is present |
| Missing secret or private registry login | Run the checks that do not need it. Mark the others blocked |
| Disk, memory, or time limit | Run the cheaper gates first. Mark the others blocked |

If packages still cannot be installed, run every check that does not need them (syntax check, format check, a global linter). Then report the rest as blocked, with the cause and what you tried.

## 5. Run the Gates

Run them from cheap to expensive. Stop at the first failure and fix it, then run only the failed gate again.

1. Format and lint
2. Type check
3. Build
4. Unit tests (the changed code first, then the rest in tier 3)
5. Integration and end-to-end tests, only if they run without an external service

Save time and tokens:

- Run the build once after a batch of edits, not after each edit.
- Do not run a passing gate again if no related file changed.
- Never print a full log. Show the last 40 lines of a failure.
- After 3 fix cycles on the same error, stop and follow `protocols/escalation-rules.md`.

## 6. Report With These Words Only

For each gate, use one status:

| Status | Meaning |
| ------ | ------- |
| passed | The command ran and exited with 0. Give the command and the counts. |
| failed | The command ran and failed. Give the first error. |
| not-applicable (reason) | The gate does not apply. Give the tier or the missing script. |
| blocked (cause, attempts) | The gate could not run. Give the cause and what you tried. |

Do not write "not run because packages were missing" unless you tried to install them. Do not write "should work".

## 7. Headless Sessions

Nobody can answer a question. You are usually on a disposable machine. So:

- Do not ask whether to install packages. Follow section 3.
- You may restore packages, build, run tests and linters, and start a local server on localhost for a smoke test.
- You may not change manifests or lockfiles, or change the system outside the package manager, unless the directive allows it.
- If the network is off, retry once, then mark the gates blocked (network).

## 8. Keep the Project Facts Current

When you find a command that works, write it in `testing/qa-profile.md`. Next time, nobody needs to detect it again. Record gate results in `testing/test-results.md`.

## Examples

- **README fix.** Tier 0. No install. Check links if a link checker exists. Report: tests not-applicable (docs only).
- **Bug fix in one component, no `node_modules`.** Tier 2. Restore with the lockfile command. Run lint, type check, build, and the component tests. Report each status with counts.
- **Version bump in `package.json`.** Tier 3. This is a dependency change, so the directive must allow it. Then install, build, run the full tests, and report any lockfile change.
