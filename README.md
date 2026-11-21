# anyrouter-decisions-app

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A one-page demo that sends application state and a typed question to the
[AnyRouter Decisions API](https://anyrouter.dev/docs/api-reference/systemone) and
prints the structured answer. It shows the shortest useful path from product
state to a routed decision, with no credits spent on the free route.

The only valid AnyRouter domain is `https://anyrouter.dev` (short link
`https://anyr.dev` for social posts). Any other domain using the AnyRouter name
is not affiliated with this project, and the client refuses one.

## Run

```bash
cp .env.example .env     # or export ANYROUTER_API_KEY directly
npm start
```

Open <http://localhost:3000>, paste the state you want evaluated, and press
**Ask AnyRouter**.

The page sends `state` plus one `noul` question to `POST /api/v1/decisions` with
`model: anyrouter/decision`. The server holds the key, so the browser never sees
it.

## Use your own questions

The request body takes a non-empty `questions` object. Each value is
`{ type, instructions, criteria? }`, and `type` is one of:

| Type | Answer |
|---|---|
| `noul` | yes or no, as a probability in `[0, 1]` |
| `choice` | one option, with probabilities and confidence |
| `score` | an ordered level, with legend and probabilities |

Edit `public/index.html` to send your own map. See the
[Decisions API reference](https://anyrouter.dev/docs/api-reference/systemone) for
the full request and response.

## Test

```bash
npm test
```

The tests stub `fetch`, then assert the request goes to
`https://anyrouter.dev/api/v1/decisions`, that the body carries `state` and a
non-empty `questions` object, and that a look-alike URL is refused.

## Notes

- `anyrouter/decision` is free on Go and every higher plan, with no credits and
  no plan quota. The Free plan gets a 5-request trial shared with free models.
- To pin one model instead of the routed decision model, send its catalog id such
  as `typesafe/jev`.
- Do not send decision requests to `/chat/completions`. Decision models are
  rejected on chat-shaped endpoints.
