const http = require("http");

const PORT = 3000;

const items = [
  { id: 1, name: "Sample Item 1" },
  { id: 2, name: "Sample Item 2" }
];

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  if (req.url === "/items" && req.method === "GET") {
    sendJson(res, 200, items);
    return;
  }

  if (req.url === "/items" && req.method === "POST") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      let parsedBody;

      try {
        parsedBody = JSON.parse(body || "{}");
      } catch (error) {
        sendJson(res, 400, { error: "Invalid JSON body." });
        return;
      }

      const name = typeof parsedBody.name === "string" ? parsedBody.name.trim() : "";
      if (!name) {
        sendJson(res, 400, { error: "Name is required." });
        return;
      }

      const nextId = items.length > 0 ? items[items.length - 1].id + 1 : 1;
      const newItem = { id: nextId, name };
      items.push(newItem);
      sendJson(res, 201, newItem);
    });

    return;
  }

  sendJson(res, 404, { error: "Route not found." });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
