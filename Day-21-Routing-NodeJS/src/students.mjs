import http from "node:http";
import { createReadStream } from "node:fs";
http
  .createServer((request, response) => {
    response.writeHead(200, { "Content-Type": "application/json" });
    const input = createReadStream(
      new URL("./public/students.json", import.meta.url),
    );
    input.on("data", (chunk) => response.write(Buffer.from(chunk)));
    input.on("end", () => response.end());
    input.on("error", () => response.destroy());
  })
  .listen(3030, "127.0.0.1");
