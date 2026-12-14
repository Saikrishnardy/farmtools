export const BACKEND_TOOL_ID_PREFIX = "backend-";

export function getBackendEquipmentId(toolId) {
  if (typeof toolId !== "string" || !toolId.startsWith(BACKEND_TOOL_ID_PREFIX)) {
    return null;
  }

  const suffix = toolId.slice(BACKEND_TOOL_ID_PREFIX.length);
  if (!/^\d+$/.test(suffix)) return null;

  const backendId = Number(suffix);
  return Number.isSafeInteger(backendId) && backendId > 0 ? backendId : null;
}

export function createBackendToolId(backendId) {
  return `${BACKEND_TOOL_ID_PREFIX}${backendId}`;
}
