const http = require("node:http");
const port = Number(process.env.PORT || 4199),
  peers = new Map();
function update() {
  const codes = [...new Set(peers.values())];
  for (const [res, self] of peers) {
    const others = codes.filter((x) => x !== self);
    res.write(
      "data: " + JSON.stringify({ count: codes.length, others }) + "\n\n",
    );
  }
}
setInterval(() => {
  for (const res of peers.keys()) res.write(": keepalive\n\n");
}, 15000);
http
  .createServer((req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const allowed = process.env.SITE_ORIGIN || "http://127.0.0.1:1313";
    if (req.headers.origin !== allowed) {
      res.writeHead(403);
      return res.end();
    }
    res.setHeader("Access-Control-Allow-Origin", allowed);
    const m = req.url.match(/^[/]eyes[/]([a-f0-9]{8})$/);
    if (m && req.method === "GET") {
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        Connection: "keep-alive",
      });
      peers.set(res, m[1]);
      res.on("close", () => {
        peers.delete(res);
        update();
      });
      update();
      return;
    }
    res.writeHead(404);
    res.end();
  })
  .listen(port, process.env.HOST || "127.0.0.1");
