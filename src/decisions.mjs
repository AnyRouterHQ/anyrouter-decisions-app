import { LOOK_ALIKE_HOSTS, OFFICIAL_DECISIONS_URL } from "./config.mjs"

export { OFFICIAL_DECISIONS_URL } from "./config.mjs"

export function findLookAlikes(text) {
  return LOOK_ALIKE_HOSTS.filter((host) => String(text).includes(host))
}

/** Throw unless the endpoint is the official AnyRouter Decisions URL. */
export function assertOfficialUrl(url = OFFICIAL_DECISIONS_URL) {
  if (url !== OFFICIAL_DECISIONS_URL) {
    throw new Error(`refusing a non-official AnyRouter decisions URL: ${url}`)
  }
  const hits = findLookAlikes(url)
  if (hits.length > 0) {
    throw new Error(`non-official domain in decisions URL: ${hits.join(", ")}`)
  }
  return url
}

/**
 * Ask AnyRouter for typed decisions about some state.
 *
 * Data shape: `{ state, questions, model, apiKey, signal }` in, the API's
 * `{ model, answers, usage }` out. `questions` is a non-empty object keyed by
 * question id, each `{ type, instructions, criteria? }` with type `noul`,
 * `choice` or `score`.
 */
export async function decide({
  state,
  questions,
  model = "anyrouter/decision",
  apiKey = process.env.ANYROUTER_API_KEY ?? "",
  signal,
}) {
  assertOfficialUrl()
  if (state == null || state === "") {
    throw new Error("state is required")
  }
  if (
    !questions ||
    typeof questions !== "object" ||
    Array.isArray(questions) ||
    Object.keys(questions).length === 0
  ) {
    throw new Error("questions must be a non-empty object")
  }
  const response = await fetch(OFFICIAL_DECISIONS_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({ state, model, questions }),
    signal,
  })
  if (!response.ok) {
    throw new Error(`AnyRouter decisions failed: HTTP ${response.status}`)
  }
  return response.json()
}
