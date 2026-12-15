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
    expect(pkg.dependencies.wrangler).toBeTruthy();
    for (const script of ["cf:build", "cf:preview", "cf:deploy"]) {
      expect(pkg.scripts[script]).toBeTruthy();
    }
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toContain("worker.ts");
    expect(wrangler).toContain("nodejs_compat");
    expect(read("open-next.config.ts")).toContain("defineCloudflareConfig");
  });

  it("runs the OpenNext build in the npm build pipeline", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.scripts.build).toContain("opennextjs-cloudflare build");
    expect(pkg.scripts["next:build"]).toContain("next build");
    expect(pkg.scripts["next:build"]).toContain("prisma generate");
    expect(pkg.scripts["cf:build"]).toBeTruthy();
    const config = read("open-next.config.ts");
    expect(config).toContain("buildCommand");
    expect(config).toContain("npm run next:build");
  });

  it("keeps every build-time package in production dependencies", () => {
    const pkg = JSON.parse(read("package.json"));
    const service = JSON.parse(read("services/auth/package.json"));
    const rootBuildPackages = [
      "@tailwindcss/postcss",
      "@types/js-cookie",
      "@types/mapbox__polyline",
      "@types/node",
      "@types/react",
      "@types/react-dom",
      "@types/web-push",
      "autoprefixer",
      "postcss",
      "prisma",
      "tailwindcss",
      "typescript",
      "wrangler",
    ];
    for (const name of rootBuildPackages) {
      expect(pkg.dependencies[name]).toBeTruthy();
      expect(pkg.devDependencies[name]).toBeUndefined();
    }
    for (const name of [
      "@types/node",
      "@types/react",
      "@types/react-dom",
      "@types/web-push",
      "prisma",
      "typescript",
    ]) {
      expect(service.dependencies[name]).toBeTruthy();
      expect(service.devDependencies[name]).toBeUndefined();
    }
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

  it("adds a scheduled handler for the daily deletion cron", () => {
    const worker = read("worker.ts");
    expect(worker).toContain("scheduled");
    expect(worker).toContain("/api/cron/process-deletions");
    expect(worker).toContain(".open-next/worker.js");
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toContain("triggers");
    expect(wrangler).toContain("0 2 * * *");
  });

  it("ships the auth service route extraction and same-origin proxy", () => {
    expect(fs.existsSync(path.join(root, "app/api/auth/[...path]/route.ts"))).toBe(true);
    const serviceRoutes = walk(path.join(root, "services/auth/app/api/auth"))
      .map((file) => path.relative(path.join(root, "services/auth"), file).replace(/\\/g, "/"))
      .sort();
    for (const route of [
      "app/api/auth/register/route.ts",
      "app/api/auth/login/route.ts",
      "app/api/auth/change-password/route.ts",
      "app/api/auth/reset-password/route.ts",
      "app/api/auth/forgot-password/route.ts",
      "app/api/auth/otp/route.ts",
      "app/api/auth/otp/resend/route.ts",
      "app/api/auth/verify-email/route.ts",
      "app/api/auth/change-email/route.ts",
      "app/api/auth/link/password/route.ts",
    ]) {
      expect(serviceRoutes).toContain(route);
    }
    expect(fs.existsSync(path.join(root, "services/auth/app/api/internal/resend-verification/route.ts"))).toBe(true);
  });

  it("has no request-time node:fs read in the blog store", () => {
    const store = read("app/lib/utils/blogStore.ts");
    expect(store).not.toMatch(/from\s+["']node:fs["']/);
    expect(store).not.toMatch(/from\s+["']fs["']/);
    expect(fs.existsSync(path.join(root, "app/lib/utils/blog.ts"))).toBe(false);
  });

  it("declares a Worker Previews block while keeping the production cron", () => {
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toMatch(/"previews"\s*:\s*\{/);
    expect(wrangler).toMatch(/"crons"\s*:\s*\[[^\]]*"0 2 \* \* \*"/);
  });

  it("enables workers.dev Preview URLs and configures the Preview runtime", () => {
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toMatch(/"preview_urls"\s*:\s*true/);
    expect(wrangler).toMatch(
      /"previews"\s*:\s*\{[\s\S]*?"vars"\s*:\s*\{[\s\S]*?"AUTH_COOKIE_DOMAIN"\s*:\s*"host-only"/
    );
    expect(wrangler).toMatch(
      /"previews"\s*:\s*\{[\s\S]*?"hyperdrive"\s*:\s*\[[\s\S]*?"binding"\s*:\s*"HYPERDRIVE"/
    );
  });

  it("gives OpenNext's local platform proxy a non-production Hyperdrive string", () => {
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toMatch(
      /"localConnectionString"\s*:\s*"postgresql:\/\/[^"]*127\.0\.0\.1[^"]*"/
    );
  });

  it("uses edge-safe jose subpaths instead of the full barrel", () => {
    for (const rel of ["middleware.ts", "app/lib/utils/auth.ts"]) {
      const source = read(rel);
      expect(source).toMatch(/from\s+["']jose\/jwt\/sign["']/);
      expect(source).toMatch(/from\s+["']jose\/jwt\/verify["']/);
      expect(source).not.toMatch(/from\s+["']jose["']/);
    }
  });

  it("uses the Workers/Edge Upstash export rather than the Node build", () => {
    const source = read("app/lib/db/redis.ts");
    expect(source).toMatch(/from\s+["']@upstash\/redis\/cloudflare["']/);
    expect(source).not.toMatch(/from\s+["']@upstash\/redis["']/);
  });

  it("generates the Prisma client with the static-WASM Cloudflare runtime", () => {
    const rootSchema = read("prisma/schema.prisma");
    expect(rootSchema).toMatch(/runtime\s*=\s*["']cloudflare["']/);
    const serviceSchema = read("services/auth/prisma/schema.prisma");
    expect(serviceSchema).not.toMatch(/runtime\s*=\s*["']cloudflare["']/);
    expect(read("app/generated/prisma/client.ts")).toContain(
      "@prisma/client/runtime/wasm-compiler-edge"
    );
    expect(read("app/generated/prisma/internal/class.ts")).toContain(
      "query_compiler_bg.wasm?module"
    );
  });

  it("builds with Turbopack so OpenNext can patch Prisma's WASM chunk loading", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.scripts["next:build"]).toContain("--turbopack");
  });

  it("binds the production custom domain through config", () => {
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toMatch(/"routes"\s*:\s*\[/);
    expect(wrangler).toMatch(/"pattern"\s*:\s*"alongng\.com"/);
    expect(wrangler).toMatch(/"custom_domain"\s*:\s*true/);
  });

  it("binds Hyperdrive for the database and shares auth cookies on .alongng.com", () => {
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toMatch(/"hyperdrive"\s*:\s*\[/);
    expect(wrangler).toMatch(/"binding"\s*:\s*"HYPERDRIVE"/);
    expect(wrangler).toMatch(/"AUTH_COOKIE_DOMAIN"\s*:\s*"\.alongng\.com"/);
    expect(read("worker.ts")).toContain("runWithDbRequest");
  });
});
