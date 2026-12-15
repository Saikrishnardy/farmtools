import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const vercelConfig = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));

test("Vercel routes application pages and equipment details to the SPA entry point", () => {
  const rewrites = new Map(vercelConfig.rewrites.map(({ source, destination }) => [source, destination]));

  for (const route of ["/browse", "/wishlist", "/login", "/register", "/list-tool", "/equipment/:id"]) {
    assert.equal(rewrites.get(route), "/index.html", `${route} should be handled by React Router`);
  }
  assert.equal(rewrites.has("/assets/:path*"), false, "static asset paths should not be rewritten as app routes");
});

test("Vercel automatic deployment from main is enabled", () => {
  assert.equal(vercelConfig.git.deploymentEnabled.main, true);
});
