import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
export async function replay(password) {
  const collection = JSON.parse(
    readFileSync("documentation/Campus.postman_collection.json", "utf8"),
  );
  const values = {
    base:
      "http://127.0.0.1:" +
      (8090 + Number(process.env.CAMPUS_PORT_OFFSET || 0)),
    password,
  };
  const expand = (s) => s?.replace(/{{(\w+)}}/g, (_, name) => values[name]);
  for (const item of collection.item) {
    const { url, method, header, body } = item.request;
    const response = await fetch(expand(url), {
      method,
      headers: Object.fromEntries(header.map((h) => [h.key, expand(h.value)])),
      body: expand(body?.raw),
    });
    const expected = Number(
      item.event[0].script.exec[0].match(/status\((\d+)\)/)[1],
    );
    assert.equal(response.status, expected, item.name);
    if (method === "POST" && response.ok) {
      const data = await response.json();
      if (data.token) values.token = data.token;
      else values[url.split("/").pop() + "Id"] = data.id ?? data.studentId;
    }
  }
  console.log(collection.item.length, "Postman request checks passed");
}
