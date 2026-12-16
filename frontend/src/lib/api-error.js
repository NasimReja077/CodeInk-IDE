export function getApiErrorMessage(error, fallback = "Request failed") {
  const data = error?.response?.data
  const message = data?.error?.message ?? data?.message ?? error?.message
  return typeof message === "string" && message.trim() ? message : fallback
}
