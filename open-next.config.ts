import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// OpenNext's build command normally runs `npm run build`. Since `build` now
// invokes `opennextjs-cloudflare build` (so `npm run build` produces
// `.open-next/worker.js` for the Wrangler deploy), point the adapter at the
// inner Next.js build instead. This avoids recursion, and OpenNext still runs
// the Next build itself so it can set standalone mode first.
export default {
  ...defineCloudflareConfig({}),
  buildCommand: "npm run next:build",
};
