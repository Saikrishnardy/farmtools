import axios from "axios";
import { auth } from "../firebase";
import { resolveApiBaseUrl } from "./apiConfiguration.mjs";

const API_BASE_URL = resolveApiBaseUrl(
  import.meta.env.VITE_API_BASE_URL,
  import.meta.env.DEV,
);

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

export class EquipmentApiError extends Error {
  constructor(message, { status = null, code = null, details = null, cause = null } = {}) {
    super(message, cause ? { cause } : undefined);
    this.name = "EquipmentApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function getErrorMessage(error) {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : "An unexpected equipment API error occurred.";
  }

  if (!error.response) {
    return "Could not reach the FarmTools API. Check that the backend is running and try again.";
  }

  const responseMessage = error.response.data?.message;
  return typeof responseMessage === "string" && responseMessage.trim()
    ? responseMessage
    : `The FarmTools API request failed with HTTP ${error.response.status}.`;
}

async function requestResponse(request) {
  if (!API_BASE_URL) {
    throw new EquipmentApiError(
      "The production API URL is not configured. Set VITE_API_BASE_URL to the deployed Spring Boot API origin.",
      { code: "API_BASE_URL_MISSING" },
    );
  }

  try {
    return await request();
  } catch (error) {
    if (error instanceof EquipmentApiError) throw error;

    throw new EquipmentApiError(getErrorMessage(error), {
      status: axios.isAxiosError(error) ? error.response?.status ?? null : null,
      code: axios.isAxiosError(error) ? error.code ?? null : null,
      details: axios.isAxiosError(error) ? error.response?.data ?? null : null,
    });
  }
}

function getResponseData(response) {
  if (response.data === null || response.data === undefined) {
    throw new EquipmentApiError("The FarmTools API returned an empty response.", {
      status: response.status,
    });
  }
  return response.data;
}

async function requestData(request) {
  return getResponseData(await requestResponse(request));
}

async function authenticatedRequest(request) {
  const user = auth.currentUser;
  if (!user) {
    throw new EquipmentApiError("Sign in to perform this equipment operation.", {
      status: 401,
      code: "AUTH_REQUIRED",
    });
  }

  let idToken;
  try {
    idToken = await user.getIdToken();
  } catch {
    throw new EquipmentApiError("Could not obtain a Firebase ID token. Please sign in again.", {
      status: 401,
      code: "TOKEN_UNAVAILABLE",
    });
  }

  return requestResponse(() => request({
    headers: { Authorization: `Bearer ${idToken}` },
  }));
}

function formatEnumValue(value) {
  if (typeof value !== "string") return value;
  return value
    .toLocaleLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toLocaleUpperCase() + word.slice(1))
    .join(" ");
}

function addDisplayValues(equipment) {
  return {
    ...equipment,
    displayValues: {
      condition: formatEnumValue(equipment.condition),
      pricingUnit: formatEnumValue(equipment.pricingUnit),
      availability: formatEnumValue(equipment.availability),
      status: formatEnumValue(equipment.status),
    },
  };
}

function isEquipment(value) {
  return value !== null
    && typeof value === "object"
    && !Array.isArray(value)
    && (typeof value.id === "number" || typeof value.id === "string")
    && typeof value.name === "string";
}

function validateEquipment(value, context) {
  if (!isEquipment(value)) {
    throw new EquipmentApiError(`The FarmTools API returned an invalid ${context} structure.`);
  }
  return addDisplayValues(value);
}

function validatePage(value) {
  const validPage = value !== null
    && typeof value === "object"
    && !Array.isArray(value)
    && Array.isArray(value.content)
    && Number.isInteger(value.pageNumber)
    && Number.isInteger(value.pageSize)
    && Number.isInteger(value.totalPages)
    && Number.isFinite(value.totalElements);

  if (!validPage || !value.content.every(isEquipment)) {
    throw new EquipmentApiError("The FarmTools API returned an invalid equipment page structure.");
  }

  return {
    ...value,
    content: value.content.map((item) => addDisplayValues(item)),
  };
}

/** Fetch a page of equipment. Query params are passed to Spring unchanged. */
export async function getEquipment(params = {}) {
  if (params !== undefined && (params === null || typeof params !== "object" || Array.isArray(params))) {
    throw new EquipmentApiError("Equipment query parameters must be an object.");
  }

  const data = await requestData(() => apiClient.get("/api/equipment", { params }));
  return validatePage(data);
}

/** Create equipment through the backend and return its response record. */
export async function createEquipment(equipmentData) {
  if (equipmentData === null || typeof equipmentData !== "object" || Array.isArray(equipmentData)) {
    throw new EquipmentApiError("Equipment data must be an object.");
  }

  const response = await authenticatedRequest((config) =>
    apiClient.post("/api/equipment", equipmentData, config),
  );
  const data = getResponseData(response);
  return validateEquipment(data, "created equipment");
}

/** Fetch the authenticated user's equipment page. */
export async function getMyEquipment(params = {}) {
  if (params !== undefined && (params === null || typeof params !== "object" || Array.isArray(params))) {
    throw new EquipmentApiError("Equipment query parameters must be an object.");
  }

  const response = await authenticatedRequest((config) =>
    apiClient.get("/api/equipment/mine", { ...config, params }),
  );
  return validatePage(getResponseData(response));
}

/** Update one backend equipment record. */
export async function updateEquipment(id, equipmentData) {
  if (id === null || id === undefined || String(id).trim() === "") {
    throw new EquipmentApiError("An equipment ID is required.");
  }
  if (equipmentData === null || typeof equipmentData !== "object" || Array.isArray(equipmentData)) {
    throw new EquipmentApiError("Equipment data must be an object.");
  }

  const response = await authenticatedRequest((config) =>
    apiClient.put(`/api/equipment/${encodeURIComponent(id)}`, equipmentData, config),
  );
  return validateEquipment(getResponseData(response), "updated equipment");
}

/** Delete one backend equipment record. */
export async function deleteEquipment(id) {
  if (id === null || id === undefined || String(id).trim() === "") {
    throw new EquipmentApiError("An equipment ID is required.");
  }

  const response = await authenticatedRequest((config) =>
    apiClient.delete(`/api/equipment/${encodeURIComponent(id)}`, config),
  );
  return response.data === "" || response.data === null || response.data === undefined
    ? undefined
    : response.data;
}

/** Fetch one equipment record by its backend ID. */
export async function getEquipmentById(id) {
  if (id === null || id === undefined || String(id).trim() === "") {
    throw new EquipmentApiError("An equipment ID is required.");
  }

  const data = await requestData(() => apiClient.get(`/api/equipment/${encodeURIComponent(id)}`));
  return validateEquipment(data, "equipment detail");
}
