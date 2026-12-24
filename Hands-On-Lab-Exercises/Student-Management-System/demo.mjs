import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServer, request } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, sep, extname } from "node:path";
const local = "jdk21.0.13_1/bin/java.exe";
const secret = () => randomBytes(32).toString("hex");
const env = {
  ...process.env,
  JWT_SECRET: secret(),
  ADMIN_PASSWORD: secret().slice(0, 12),
  STUDENT_PASSWORD: secret(),
  FACULTY_PASSWORD: secret(),
};
const offset = Number(process.env.CAMPUS_PORT_OFFSET || 0);
const apiPort = 8090 + offset;
const proc = spawn(
  existsSync(local) ? resolve(local) : "java",
  [
    "-jar",
    "backend/monolith/target/westbridge.jar",
    "--spring.profiles.active=local",
    "--server.port=" + apiPort,
    "--server.address=127.0.0.1",
  ],
  { env, stdio: "inherit" },
);
proc.on("exit", (code) => process.exit(code ?? 1));
process.on("exit", () => proc.kill());
process.on("SIGINT", () => process.exit());
async function start() {
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    try {
      const res = await fetch(`http://127.0.0.1:${apiPort}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "admin",
          password: env.ADMIN_PASSWORD,
        }),
      });
      if (!res.ok) throw Error("Login failed");
      const { token } = await res.json();
      for (const [i, studentName] of [
        "Aarav Shah",
        "Diya Rao",
        "Kabir Singh",
        "Maya Das",
        "Vikram Patel",
      ].entries()) {
        const created = await fetch(`http://127.0.0.1:${apiPort}/students`, {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            studentName,
            rollNumber: "ST00" + (i + 1),
            email: "student" + i + "@example.org",
            department: ["Computing", "Design", "Business"][i % 3],
            gender: "Undisclosed",
            marks: 92 - i * 4,
          }),
        });
        if (!created.ok) throw Error("Seed failed " + created.status);
      }
      for (const name of [
        "Data Structures",
        "Visual Communication",
        "Financial Accounting",
        "Web Development",
        "Business Analytics",
        "Interaction Design",
      ]) {
        await fetch(`http://127.0.0.1:${apiPort}/courses`, {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name }),
        });
      }
      break;
    } catch (e) {
      if (i === 119 || e.name !== "TypeError") throw e;
    }
  }
  for (const [port, dir] of [
    [5173, "frontend/react/dist/portal"],
    [4200, "frontend/angular/dist/portal/browser"],
  ]) {
    const root = resolve(dir);
    createServer(async (req, res) => {
      if (req.url.startsWith("/api/")) {
        const upstream = request(
          {
            hostname: "127.0.0.1",
            port: apiPort,
            path: req.url.slice(4),
            method: req.method,
            headers: req.headers,
          },
          (response) => {
            res.writeHead(response.statusCode, response.headers);
            response.pipe(res);
          },
        );
        upstream.on("error", () => res.writeHead(502).end());
        req.pipe(upstream);
        return;
      }
      const path = new URL(req.url, "http://localhost").pathname;
      const file = resolve(root, "." + (extname(path) ? path : "/index.html"));
      if (!file.startsWith(root + sep)) return res.writeHead(403).end();
      try {
        const data = await readFile(file);
        res.setHeader(
          "Content-Type",
          {
            ".js": "text/javascript",
            ".css": "text/css",
            ".svg": "image/svg+xml",
            ".html": "text/html",
          }[extname(file)] || "application/octet-stream",
        );
        res.end(data);
      } catch {
        res.writeHead(404).end();
      }
    }).listen(port + offset, "127.0.0.1");
  }
  console.log(
    `React http://127.0.0.1:${5173 + offset}   Angular http://127.0.0.1:${4200 + offset}`,
  );
  if (process.argv.includes("--test")) {
    await (
      await import("./frontend/react/check.mjs")
    ).check(env.ADMIN_PASSWORD);
    process.exit(0);
  } else console.log("Temporary login: admin / " + env.ADMIN_PASSWORD);
}
start().catch((e) => {
  console.error(e);
  process.exit(1);
});
