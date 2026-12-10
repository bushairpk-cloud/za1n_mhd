// Zain AI backend. Uses only Node.js built-in modules (Node 18+).
// Set OPENAI_API_KEY in your hosting provider's environment variables.
// Never put your API key in index.html or app.js.

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const MODEL = process.env.OPENAI_MODEL || "gpt-6.2-sol";
const SYSTEM_PROMPT = `You are Zain AI, a capable, friendly, thoughtful general-purpose AI assistant.
Help with learning, writing, coding, reasoning, planning, and creative tasks.
Be clear, accurate, and honest about uncertainty. Follow applicable safety rules.
Do not claim to have abilities or access you do not have.`;

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 100_000) {
        reject(new Error("Request is too large."));
        req.destroy();
      }
    });
    req.on("end", () => {
      try { resolve(JSON.parse(body || "{}")); }
      catch { reject(new Error("Invalid JSON request.")); }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "POST" && url.pathname === "/api/chat") {
    if (!process.env.OPENAI_API_KEY) {
      return sendJson(res, 500, { error: "Server setup needed: add OPENAI_API_KEY to your hosting environment variables." });
    }

    try {
      const body = await readBody(req);
      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return sendJson(res, 400, { error: "Please enter a message." });
      }

      const messages = body.messages.slice(-16).map(item => {
        if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
          throw new Error("Invalid message format.");
        }
        return { role: item.role, content: item.content.slice(0, 8000) };
      });

      const apiResponse = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: MODEL,
          instructions: SYSTEM_PROMPT,
          input: messages,
          tools: [{ type: "web_search" }]
        })
      });

      const result = await apiResponse.json();
      if (!apiResponse.ok) {
        const message = result?.error?.message || `OpenAI API returned ${apiResponse.status}.`;
        return sendJson(res, apiResponse.status, { error: message });
      }

      const reply = result.output_text ||
        (result.output || []).flatMap(item => item.content || [])
          .filter(part => part.type === "output_text")
          .map(part => part.text).join("\n");

      return sendJson(res, 200, { reply: reply || "I couldn't generate a text response. Please try again." });
    } catch (error) {
      return sendJson(res, 400, { error: error.message || "Request failed." });
    }
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = path.resolve(ROOT, "." + requested);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== path.join(ROOT, "index.html")) {
    return sendJson(res, 403, { error: "Forbidden." });
  }

  fs.readFile(filePath, (error, content) => {
    if (error) return sendJson(res, 404, { error: "File not found." });
    res.writeHead(200, {
      "Content-Type": mime[path.extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    if (req.method === "HEAD") return res.end();
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Zain AI is running on port ${PORT}`);
});
