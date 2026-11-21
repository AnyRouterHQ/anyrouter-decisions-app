import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import {
  OFFICIAL_DECISIONS_URL,
  findLookAlikes,
  assertOfficialUrl,
  decide,
} from "../src/decisions.mjs"

test("the demo targets the official Decisions endpoint", () => {
  assert.equal(OFFICIAL_DECISIONS_URL, "https://anyrouter.dev/api/v1/decisions")
  assert.equal(assertOfficialUrl(), OFFICIAL_DECISIONS_URL)
})

test("a look-alike decisions URL is refused", () => {
  assert.throws(() => assertOfficialUrl("https://anyrouter.top/api/v1/decisions"), /non-official/)
})

test("decide posts state and questions and returns the structured answer", async () => {
  const calls = []
  const original = globalThis.fetch
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init })
    return {
      ok: true,
      json: async () => ({
        model: "jev-1.13.0",
        answers: { is_urgent: { type: "noul", noul: 0.92 } },
        usage: { input_tokens: 312, output_tokens: 48, cost: 0 },
      }),
    }
  }
  try {
    const result = await decide({
      state: "Help! My payouts have been failing for 3 days.",
      questions: { is_urgent: { type: "noul", instructions: "Does this convey urgency?" } },
      apiKey: "sk-ar-v1-test",
    })
    assert.equal(result.answers.is_urgent.noul, 0.92)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].url, OFFICIAL_DECISIONS_URL)
    const body = JSON.parse(calls[0].init.body)
    assert.equal(body.model, "anyrouter/decision")
    assert.equal(body.questions.is_urgent.type, "noul")
    assert.equal(calls[0].init.headers.authorization, "Bearer sk-ar-v1-test")
  } finally {
    globalThis.fetch = original
  }
})

test("an empty or array questions map is rejected before any request", async () => {
  await assert.rejects(() => decide({ state: "x", questions: {} }), /non-empty object/)
  await assert.rejects(() => decide({ state: "x", questions: [] }), /non-empty object/)
})

test("the source never names a look-alike domain", () => {
  for (const file of ["server.mjs", "src/decisions.mjs", "README.md", "package.json"]) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), "utf8")
    assert.deepEqual(findLookAlikes(text), [], `${file} mentions a look-alike domain`)
  }
})
