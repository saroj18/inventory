export type QueryValue = string | number | boolean | undefined | null;

/**
 * Drops empty / "all" filter values so URLs stay clean before hitting the API.
 */
export function cleanParams(params: Record<string, QueryValue>): Record<string, string | number | boolean> {
  const result: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (typeof value === "string" && (value.trim() === "" || value === "all")) continue;
    result[key] = typeof value === "string" ? value.trim() : value;
  }
  return result;
}
