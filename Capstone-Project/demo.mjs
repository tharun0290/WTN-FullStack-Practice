import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "node:net";
for (const file of [
  "backend/kitchen/target/tibista.jar",
  "frontend/dist/index.html",
  "frontend/node_modules/vite/bin/vite.js",
]) {
  if (!existsSync(file))
    throw Error(
      "Missing " + file + ". Follow Build from source in README.md first.",
    );
}
for (const port of [8186, 5181]) {
  await new Promise((ready, fail) => {
    const probe = createServer();
    probe.once("error", () =>
      fail(
        Error(
          "Port " +
            port +
            " unavailable. Stop the existing demo before starting another.",
        ),
      ),
    );
    probe.listen(port, "127.0.0.1", () => probe.close(ready));
  });
}
const bundled =
  "../Hands-On-Lab-Exercises/Student-Management-System/jdk21.0.13_1/bin/java.exe";
const password = randomBytes(8).toString("hex");
const api = "http://127.0.0.1:8186";
const backend = spawn(
  existsSync(bundled) ? resolve(bundled) : "java",
  [
    "-jar",
    "backend/kitchen/target/tibista.jar",
    "--spring.profiles.active=demo",
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      JWT_SECRET: randomBytes(36).toString("hex"),
      SAMPLE_PASSWORD: password,
      PORT: "8186",
    },
  },
);
let web;
process.on("exit", () => {
  backend.kill();
  web?.kill();
});
backend.on("exit", (code) => process.exit(code || 1));
process.on("SIGINT", () => process.exit());
async function wait(url) {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw Error("Startup timed out " + url);
}
await wait(api + "/api/menu");
for (let i = 0; i < 60; i++) {
  const menu = await (await fetch(api + "/api/menu")).json();
  if (menu.length >= 18) break;
  if (i === 59) throw Error("Demo restaurants failed to initialize");
  await new Promise((r) => setTimeout(r, 500));
}
web = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"],
  { cwd: "frontend", env: { ...process.env, API_URL: api }, stdio: "inherit" },
);
web.on("exit", () => process.exit(1));
await wait("http://127.0.0.1:5181");
if (process.argv.includes("--test")) {
  await (await import("./frontend/check.mjs")).check(password);
}
if (process.argv.includes("--replay")) {
  process.env.SAMPLE_PASSWORD = password;
  await import("./frontend/replay.mjs");
}
if (process.argv.includes("--test")) {
  process.exit(0);
}
console.log(
  "Customer, owner, rider or admin @tibista.test · temporary password",
  password,
);
