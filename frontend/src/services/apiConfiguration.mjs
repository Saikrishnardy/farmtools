export function resolveApiBaseUrl(configuredBaseUrl, isDevelopment) {
  const normalizedBaseUrl = typeof configuredBaseUrl === "string"
    ? configuredBaseUrl.trim().replace(/\/+$/, "")
    : "";

  if (normalizedBaseUrl) return normalizedBaseUrl;
  return isDevelopment ? "http://localhost:8080" : null;
}
