import assert from "node:assert/strict";
import test from "node:test";
import {
  mapEquipmentToToolForm,
  mapToolToEquipmentRequest,
} from "../src/services/equipmentFormMapping.mjs";

function listing(overrides = {}) {
  return {
    id: 8,
    backendId: 8,
    source: "backend",
    name: "Field Tractor",
    category: "Tractors",
    brand: "Mahindra",
    model: "575 DI",
    description: "Ready for field work",
    condition: "GOOD",
    price: 1400,
    pricingUnit: "DAY",
    deposit: 300,
    location: "Hyderabad",
    latitude: 17.385,
    longitude: 78.4867,
    availability: "AVAILABLE",
    status: "ACTIVE",
    quantity: 2,
    image: "https://images.example/tractor.jpg",
    ownerId: "owner-uid",
    ...overrides,
  };
}

function updatePayload(equipment) {
  const form = mapEquipmentToToolForm(equipment);
  return mapToolToEquipmentRequest(form, form.image, "verified-owner", {
    status: equipment.status,
    originalEquipment: equipment,
  });
}

test("editing WEEK and HOUR listings preserves their pricing unit", () => {
  for (const pricingUnit of ["WEEK", "HOUR"]) {
    assert.equal(updatePayload(listing({ pricingUnit })).pricingUnit, pricingUnit);
  }
});

test("ordinary edits preserve DRAFT and INACTIVE status", () => {
  for (const status of ["DRAFT", "INACTIVE"]) {
    assert.equal(updatePayload(listing({ status })).status, status);
  }
});

test("MAINTENANCE availability loads into the form and maps back to the API enum", () => {
  const equipment = listing({ availability: "MAINTENANCE" });
  const form = mapEquipmentToToolForm(equipment);

  assert.equal(form.availability, "Maintenance");
  assert.equal(mapToolToEquipmentRequest(form, form.image, "verified-owner", {
    status: equipment.status,
    originalEquipment: equipment,
  }).availability, "MAINTENANCE");
});

test("editing one field preserves unrelated values and leaves ownership to the authenticated user", () => {
  const equipment = listing({
    availability: "UNAVAILABLE",
    pricingUnit: "WEEK",
    deposit: null,
    latitude: null,
    longitude: null,
    status: "INACTIVE",
  });
  const form = mapEquipmentToToolForm(equipment);
  const updatedForm = { ...form, name: "Updated tractor name" };
  const payload = mapToolToEquipmentRequest(updatedForm, updatedForm.image, "verified-owner", {
    status: equipment.status,
    originalEquipment: equipment,
  });

  assert.equal(payload.name, "Updated tractor name");
  assert.equal(payload.category, equipment.category);
  assert.equal(payload.brand, equipment.brand);
  assert.equal(payload.model, equipment.model);
  assert.equal(payload.condition, equipment.condition);
  assert.equal(payload.pricingUnit, equipment.pricingUnit);
  assert.equal(payload.status, equipment.status);
  assert.equal(payload.availability, equipment.availability);
  assert.equal(payload.quantity, equipment.quantity);
  assert.equal(payload.deposit, equipment.deposit);
  assert.equal(payload.location, equipment.location);
  assert.equal(payload.image, equipment.image);
  assert.equal(payload.latitude, equipment.latitude);
  assert.equal(payload.longitude, equipment.longitude);
  assert.equal(payload.ownerId, "verified-owner");
});

test("new listings retain daily pricing and active status defaults", () => {
  const payload = mapToolToEquipmentRequest({
    name: "New Tractor",
    category: "Tractors",
    condition: "Good",
    price: "1000",
    location: "Hyderabad",
    availability: "Available",
  }, "https://images.example/new-tractor.jpg", "verified-owner");

  assert.equal(payload.pricingUnit, "DAY");
  assert.equal(payload.status, "ACTIVE");
});
