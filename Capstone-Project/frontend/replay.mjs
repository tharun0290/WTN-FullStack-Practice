import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const collection = JSON.parse(
  readFileSync(
    new URL(
      "../documentation/Tibista.postman_collection.json",
      import.meta.url,
    ),
  ),
);
const vars = {
  base: process.env.TIBISTA_URL || "http://127.0.0.1:8186",
  password: process.env.SAMPLE_PASSWORD,
};
assert(vars.password, "Set SAMPLE_PASSWORD to the current demo password");
const expand = (s) => s?.replace(/{{(\w+)}}/g, (_, name) => vars[name]);
for (const item of collection.item) {
  const { url, method, header, body } = item.request;
  const res = await fetch(expand(url), {
    method,
    headers: Object.fromEntries(header.map((h) => [h.key, expand(h.value)])),
    body: expand(body?.raw),
  });
  const expected = Number(
    item.event[0].script.exec[0].match(/status\((\d+)\)/)[1],
  );
  assert.equal(res.status, expected, item.name);
  if (res.ok) {
    const data = await res.json();
    if (data.token) vars.token = data.token;
    if (item.name === "Menu") vars.dish = data[0].id;
    if (item.name === "Order") {
      vars.id = data.id;
      vars.total = data.total;
    }
  }
}
console.log(collection.item.length, "collection requests passed");
