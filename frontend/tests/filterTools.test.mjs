import assert from "node:assert/strict";
import test from "node:test";
import { filterTools } from "../src/utils/filterTools.js";

const tools = [
  {
    id: 1,
    name: "Mahindra 575 DI Tractor",
    category: "Tractors",
    brand: "Mahindra",
    model: "575 DI",
    location: "Hyderabad",
    price: 1400,
  },
  {
    id: 2,
    name: "Power Weeder",
    category: "Cultivators",
    brand: "Green Field",
    model: "PW 20",
    location: "Warangal",
    price: 700,
  },
  { id: 3, name: "Unclassified tool", category: null, brand: null, model: null, location: "Hyderabad", price: 450 },
];

const noFilters = { search: "", category: "All Equipment", location: "", minPrice: "", maxPrice: "" };

test("partial equipment-name searches continue to match", () => {
  assert.deepEqual(filterTools(tools, { ...noFilters, search: "actor" }).map(({ id }) => id), [1]);
});

test("full category terms match the category", () => {
  assert.deepEqual(filterTools(tools, { ...noFilters, search: "tractors" }).map(({ id }) => id), [1]);
});

test("search is case-insensitive and trims surrounding whitespace", () => {
  assert.deepEqual(filterTools(tools, { ...noFilters, search: "  mAhInDrA  " }).map(({ id }) => id), [1]);
});

test("brand and model values are searchable", () => {
  assert.deepEqual(filterTools(tools, { ...noFilters, search: "Green Field" }).map(({ id }) => id), [2]);
  assert.deepEqual(filterTools(tools, { ...noFilters, search: "575 DI" }).map(({ id }) => id), [1]);
});

test("missing optional fields are handled safely", () => {
  assert.deepEqual(filterTools(tools, { ...noFilters, search: "unknown" }), []);
  assert.deepEqual(filterTools(tools, noFilters).map(({ id }) => id), [1, 2, 3]);
});

test("search, category, location, and price filters combine with AND", () => {
  const filtered = filterTools(tools, {
    ...noFilters,
    search: "tractor",
    category: "Tractors",
    location: "hyderabad",
    minPrice: "1000",
    maxPrice: "1500",
  });
  assert.deepEqual(filtered.map(({ id }) => id), [1]);

  assert.deepEqual(filterTools(tools, {
    ...noFilters,
    search: "tractor",
    category: "Cultivators",
    location: "Hyderabad",
    minPrice: "1000",
    maxPrice: "1500",
  }), []);
});
