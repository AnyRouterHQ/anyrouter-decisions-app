import { createReadStream, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { decide } from "./src/decisions.mjs"

const PUBLIC_DIR = join(dirname(fileURLToPath(import.meta.url)), "public")
const PORT = Number(process.env.PORT ?? 3000)

function sendJson(response, status, body) {
  const text = JSON.stringify(body)
  response.writeHead(status, { "content-type": "application/json" })
  response.end(text)
}

async function readJson(request) {
  const chunks = []
  for await (const chunk of request) chunks.push(chunk)
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`)
  if (request.method === "GET" && url.pathname === "/") {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" })
    createReadStream(join(PUBLIC_DIR, "index.html")).pipe(response)
    return
  }
  if (request.method === "POST" && url.pathname === "/decide") {
    try {
      const body = await readJson(request)
      const result = await decide({
        state: body.state,
        questions: body.questions,
        model: body.model,
      })
      sendJson(response, 200, result)
    } catch (error) {
      sendJson(response, 400, { error: error.message })
    }
    return
  }
  sendJson(response, 404, { error: "not found" })
})

server.listen(PORT, () => {
  console.log(`Decisions app on http://localhost:${PORT}`)
  console.log(`key loaded: ${process.env.ANYROUTER_API_KEY ? "yes" : "no"}`)
})

export { server }
