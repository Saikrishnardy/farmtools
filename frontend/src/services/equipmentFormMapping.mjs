const conditionEnumValues = {
  new: "NEW",
  excellent: "EXCELLENT",
  good: "GOOD",
  fair: "FAIR",
  "needs repair": "NEEDS_REPAIR",
  used: "FAIR",
};

const availabilityEnumValues = {
  available: "AVAILABLE",
  unavailable: "UNAVAILABLE",
  "currently rented": "UNAVAILABLE",
  maintenance: "MAINTENANCE",
};

const pricingUnits = new Set(["HOUR", "DAY", "WEEK", "MONTH"]);

function normalizedLabel(value) {
  return String(value ?? "")
    .trim()
    .replace(/[_-]+/g, " ")
    .toLocaleLowerCase();
}

function toTitleCase(value) {
  return normalizedLabel(value).replace(/(^|\s)\S/g, (letter) => letter.toLocaleUpperCase());
}

function toPricingUnit(value) {
  const candidate = String(value ?? "DAY").trim().replace(/[\s-]+/g, "_").toLocaleUpperCase();
  return pricingUnits.has(candidate) ? candidate : "DAY";
}

function toAvailabilityLabel(value) {
  const normalized = normalizedLabel(value);
  if (normalized === "unavailable" || normalized === "currently rented") return "Currently Rented";
  if (normalized === "maintenance") return "Maintenance";
  return "Available";
}

export function mapEquipmentToToolForm(equipment) {
  const conditionValue = equipment.displayValues?.condition || equipment.condition || "Good";
  const normalizedCondition = normalizedLabel(conditionValue);

  return {
    name: equipment.name || "",
    category: equipment.category || "",
    brand: equipment.brand || "",
    model: equipment.model || "",
    description: equipment.description || "",
    condition: normalizedCondition === "used" ? "Fair" : toTitleCase(conditionValue),
    price: equipment.price ?? "",
    deposit: equipment.deposit ?? "",
    location: equipment.location || "",
    availability: toAvailabilityLabel(equipment.availability),
    pricingUnit: toPricingUnit(equipment.pricingUnit),
    quantity: Number(equipment.quantity) > 0 ? Number(equipment.quantity) : 1,
    image: equipment.image || "",
  };
}

export function mapToolToEquipmentRequest(
  tool,
  imageUrl,
  ownerId,
  { status = "ACTIVE", originalEquipment = null } = {},
) {
  const condition = conditionEnumValues[normalizedLabel(tool.condition)];
  const availability = availabilityEnumValues[normalizedLabel(tool.availability)];

  if (!condition || !availability) {
    throw new Error("The equipment condition or availability cannot be mapped to the backend request.");
  }

  const depositIsEmpty = tool.deposit === "" || tool.deposit === null || tool.deposit === undefined;
  return {
    name: String(tool.name || "").trim(),
    category: String(tool.category || "").trim(),
    brand: String(tool.brand || "").trim() || null,
    model: String(tool.model || "").trim() || null,
    description: String(tool.description || "").trim(),
    condition,
    price: Number(tool.price),
    pricingUnit: toPricingUnit(tool.pricingUnit),
    deposit: depositIsEmpty
      ? (originalEquipment ? null : 0)
      : Number(tool.deposit),
    location: String(tool.location || "").trim(),
    latitude: originalEquipment?.latitude ?? null,
    longitude: originalEquipment?.longitude ?? null,
    availability,
    status,
    quantity: Number(tool.quantity || 1),
    image: imageUrl || null,
    ownerId,
  };
}
