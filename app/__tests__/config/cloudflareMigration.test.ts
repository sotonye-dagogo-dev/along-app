import fs from "fs";
import path from "path";

const root = process.cwd();

function read(rel: string): string {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe("cloudflare migration scaffolding", () => {
  it("excludes the auth service from the root TypeScript build", () => {
    const tsconfig = read("tsconfig.json");
    expect(tsconfig).toMatch(/"services"/);
    expect(tsconfig).toMatch(/\.open-next/);
  });

  it("declares the adapter, build scripts, and worker config", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.dependencies["@opennextjs/cloudflare"]).toBeTruthy();
    expect(pkg.devDependencies.wrangler).toBeTruthy();
    for (const script of ["cf:build", "cf:preview", "cf:deploy"]) {
      expect(pkg.scripts[script]).toBeTruthy();
    }
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toContain(".open-next/worker.js");
    expect(wrangler).toContain("nodejs_compat");
    expect(read("open-next.config.ts")).toContain("defineCloudflareConfig");
  });

  it("keeps services out of the Next output trace", () => {
    expect(read("next.config.mjs")).toContain("outputFileTracingExcludes");
  });

  it("does not import services from app code or middleware", () => {
    const files = [...walk(path.join(root, "app")), path.join(root, "middleware.ts")];
    for (const file of files) {
      const source = fs.readFileSync(file, "utf8");
      expect(source).not.toMatch(/from\s+["'](?:\.\.\/)*services\//);
      expect(source).not.toMatch(/require\(["'](?:\.\.\/)*services\//);
    }
  });

  it("has no request-time node:fs read in the blog store", () => {
    const store = read("app/lib/utils/blogStore.ts");
    expect(store).not.toMatch(/from\s+["']node:fs["']/);
    expect(store).not.toMatch(/from\s+["']fs["']/);
    expect(fs.existsSync(path.join(root, "app/lib/utils/blog.ts"))).toBe(false);
  });
});
