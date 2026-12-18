/**
 * axios transformResponse for the AdsManager API.
 *
 * The PHP backend sometimes prints a trailing error object after a valid JSON body, e.g.
 *   {"status":"success",...}{"error":{"text":SQLSTATE[HY093]: Invalid parameter number}}
 * That makes the whole body invalid JSON, axios leaves it as a string and callers crash
 * (e.g. Dashboard: "Cannot read properties of undefined (reading 'map')").
 *
 * Behaviour: parse normally; only if that fails, recover the first complete JSON value and
 * log the discarded trailing text. If nothing can be recovered the raw string is returned
 * (same as axios' default).
 */
export default function parseApiResponse(data) {
  if (typeof data !== "string" || data === "") return data;

  try {
    return JSON.parse(data);
  } catch (_) {
    // fall through to recovery
  }

  const start = data.search(/[\[{]/);
  if (start === -1) return data;

  // Walk the string to find where the first top-level JSON value ends.
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < data.length; i++) {
    const ch = data[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") {
      depth--;
      if (depth === 0) {
        try {
          const value = JSON.parse(data.slice(start, i + 1));
          console.warn(
            "API response had trailing text after the JSON body (ignored):",
            data.slice(i + 1, i + 301)
          );
          return value;
        } catch (_) {
          return data;
        }
      }
    }
  }
  return data;
}
