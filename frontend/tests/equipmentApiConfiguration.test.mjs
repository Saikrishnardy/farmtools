import assert from "node:assert/strict";
import test from "node:test";
import { resolveApiBaseUrl } from "../src/services/apiConfiguration.mjs";
import { combineEquipmentPageContent } from "../src/services/equipmentPageUtils.mjs";

test("uses the configured API origin and removes trailing slashes", () => {
  assert.equal(resolveApiBaseUrl(" https://api.farmtools.example/// ", false), "https://api.farmtools.example");
});

test("uses localhost only during Vite development", () => {
  assert.equal(resolveApiBaseUrl(undefined, true), "http://localhost:8080");
  assert.equal(resolveApiBaseUrl(undefined, false), null);
});

test("reads and combines equipment records from paginated content arrays", () => {
  const records = combineEquipmentPageContent([
    { content: [{ id: 4, name: "First page record" }], totalPages: 2 },
    { content: [{ id: 5, name: "Second page record" }], totalPages: 2 },
  ]);

  assert.deepEqual(records.map(({ id }) => id), [4, 5]);
});

test("rejects a malformed pagination response without content", () => {
  assert.throws(() => combineEquipmentPageContent([{ items: [] }]), /content array/);
});
