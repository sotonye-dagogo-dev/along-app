/**
 * @jest-environment node
 *
 * CORS contract for the Vercel auth service.
 *
 * The same-origin proxy stays the primary path. The direct-call fallback must
 * stay env-driven so moving to auth.alongng.com or a deployment-specific
 * .vercel.app URL is a configuration change, not a code change.
 */
import fs from "fs";
import path from "path";

const root = process.cwd();

function read(rel: string): string {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

// The guard is about executable code, not explanatory comments. Strip block
// comments and whitespace-led line comments so a doc note that names an
// example host cannot trip the check. `https://` is left intact because it is
// not preceded by whitespace.
function codeOnly(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "$1");
}

describe("auth service CORS contract", () => {
  const cors = read("services/auth/lib/cors.ts");
  const middleware = read("services/auth/middleware.ts");

  it("reads the allowlist from an environment variable", () => {
    expect(cors).toContain("AUTH_ALLOWED_ORIGINS");
    expect(cors).toContain("NEXT_PUBLIC_APP_URL");
  });

  it("does not hardcode production or Vercel domains", () => {
    for (const source of [cors, middleware]) {
      const code = codeOnly(source);
      expect(code).not.toMatch(/alongng\.com/);
      expect(code).not.toMatch(/\.vercel\.app/);
    }
  });

  it("allows credentials only by echoing an allowlisted origin", () => {
    expect(cors).toContain("Access-Control-Allow-Credentials");
    expect(cors).not.toContain('"*"');
    expect(cors).toContain("Vary");
    expect(middleware).toContain("resolveOrigin");
  });

  it("handles preflight and scopes itself to the auth API", () => {
    expect(middleware).toContain("204");
    expect(middleware).toContain("Access-Control-Allow-Methods");
    expect(middleware).toContain('matcher: "/api/auth/:path*"');
  });

  it("documents the allowlist in the service env sample", () => {
    expect(read("services/auth/.env.example")).toContain(
      "AUTH_ALLOWED_ORIGINS"
    );
  });
});
