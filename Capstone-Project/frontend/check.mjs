import { chromium } from "playwright-core";
import assert from "node:assert/strict";
export async function check(password) {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const base = "http://127.0.0.1:5181";
  const errors = [];
  async function page() {
    const p = await browser.newPage({ viewport: { width: 1400, height: 950 } });
    p.setDefaultTimeout(18000);
    p.on("pageerror", (error) => errors.push(error.message));
    p.on("response", (r) => {
      if (r.status() >= 400) console.log(r.status(), r.url());
    });
    await p.goto(base);
    await p.waitForSelector("article");
    return p;
  }
  const button = (p, name) =>
    p.getByRole("button", { name, exact: true }).click();
  const shot = (p, n) =>
    p.screenshot({
      path: "screenshots/" + n + ".jpg",
      type: "jpeg",
      quality: 86,
      fullPage: true,
    });
  async function signin(p, role) {
    await p.getByRole("link", { name: "Sign in" }).click();
    await p.getByLabel("Email").fill(role + "@tibista.test");
    await p.getByLabel("Password", { exact: true }).fill(password);
    await button(p, "Sign in");
    await p.waitForSelector(".profile");
  }
  try {
    const c = await page();
    await c.evaluate(() => document.fonts.ready);
    assert.equal(await c.locator("article").count(), 18);
    await c.screenshot({
      path: "screenshots/homepage.jpg",
      type: "jpeg",
      quality: 89,
    });
    await shot(c, "explore");
    for (const [category, name] of [
      ["Tiffins", "Idli & sambar"],
      ["Biryani", "Vegetable dum biryani"],
      ["Snacks", "Punjabi samosas"],
      ["Starters", "Paneer tikka"],
    ]) {
      await button(c, category);
      await c.getByText(name, { exact: true }).waitFor();
    }
    await button(c, "All dishes");
    await c.locator(".heart").first().click();
    await button(c, "Saved");
    assert.equal(await c.locator("article").count(), 1);
    await button(c, "Saved");
    const signup = await page();
    await signup.getByRole("link", { name: "Sign up" }).click();
    await signup.waitForURL("**/signup");
    await shot(signup, "signup");
    await signup.setViewportSize({ width: 390, height: 844 });
    await shot(signup, "signup-mobile");
    assert(
      await signup.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await signup.getByLabel("Full name").fill("Sample Customer");
    await signup.getByLabel("Email").fill("new@tibista.test");
    await signup.getByLabel("Password", { exact: true }).fill(password);
    await signup.getByLabel("Confirm password").fill("different-password");
    await button(signup, "Create account");
    await signup.getByRole("alert").waitFor();
    await signup.getByLabel("Confirm password").fill(password);
    await button(signup, "Create account");
    await signup.waitForSelector(".profile");
    await button(signup, "Sign out");
    await signup.close();
    await c.setViewportSize({ width: 390, height: 844 });
    await c.reload();
    await c.waitForSelector("article");
    await c.evaluate(() => document.fonts.ready);
    assert(
      await c.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await c.screenshot({
      path: "screenshots/mobile-home.jpg",
      type: "jpeg",
      quality: 89,
    });
    await shot(c, "mobile");
    await c.setViewportSize({ width: 1400, height: 950 });
    await signin(c, "customer");
    await c.locator("article .add").first().click();
    await c.getByText("Bag · 1").click();
    await c.getByLabel("Delivery address").fill("12 Lake Road, Hyderabad");
    await shot(c, "checkout");
    await button(c, "Place order");
    await c
      .getByRole("button", { name: /Simulate payment/ })
      .first()
      .click();
    await c
      .locator(".status")
      .filter({ hasText: /^paid$/ })
      .first()
      .waitFor();
    const id = (await c.locator(".panel h3").first().innerText()).match(
      /#(\d+)/,
    )[1];
    const order = (p) =>
      p.locator("section.panel").filter({ hasText: "#" + id + " ·" });
    const owner = await page();
    await signin(owner, "owner");
    await owner.getByText("My kitchens").waitFor();
    await shot(owner, "owner");
    await owner.getByRole("link", { name: "Orders" }).click();
    await button(order(owner), "Start preparing");
    await button(order(owner), "Ready for pickup");
    await order(owner)
      .locator(".status")
      .filter({ hasText: "ready" })
      .waitFor();
    const rider = await page();
    await signin(rider, "rider");
    await button(order(rider), "Accept delivery");
    await button(order(rider), "Pick up");
    await order(rider)
      .locator(".status")
      .filter({ hasText: "on the way" })
      .waitFor();
    await button(c, "Refresh");
    await order(c)
      .locator(".status")
      .filter({ hasText: "on the way" })
      .waitFor();
    await shot(c, "tracking");
    await button(order(rider), "Mark delivered");
    await order(rider)
      .locator(".status")
      .filter({ hasText: "delivered" })
      .waitFor();
    await button(c, "Refresh");
    await order(c)
      .getByPlaceholder("How was your meal?")
      .fill("Fresh and delicious");
    await button(order(c), "Post review");
    await order(c).getByText("5/5 · Fresh and delicious").waitFor();
    await shot(c, "review");
    const admin = await page();
    await signin(admin, "admin");
    await admin.getByText(/simulated revenue/).waitFor();
    await order(admin)
      .getByText("delivered", { exact: true })
      .first()
      .waitFor();
    await shot(admin, "admin");
    const req = c.request;
    const auth = await req.post(base + "/api/auth/login", {
      data: { email: "customer@tibista.test", password },
    });
    const { token } = await auth.json();
    const headers = { Authorization: "Bearer " + token };
    const completed = (
      await (await req.get(base + "/api/orders", { headers })).json()
    ).find((p) => String(p.id) === id);
    assert.ok(completed.paymentRef);
    const retry = await req.post(base + "/api/payments/" + id, {
      headers,
      data: { amount: completed.total },
    });
    assert.equal(retry.status(), 200);
    const repeated = await retry.json();
    assert.equal(repeated.paymentRef, completed.paymentRef);
    assert.equal(repeated.stage, "DELIVERED");
    const other = await req.post(base + "/api/auth/login", {
      data: { email: "new@tibista.test", password },
    });
    const otherHeaders = {
      Authorization: "Bearer " + (await other.json()).token,
    };
    assert.deepEqual(
      await (
        await req.get(base + "/api/orders", { headers: otherHeaders })
      ).json(),
      [],
    );
    assert.equal(
      (
        await req.post(base + "/api/payments/" + id, {
          headers: otherHeaders,
          data: { amount: completed.total },
        })
      ).status(),
      403,
    );
    assert.equal(
      (
        await req.post(base + "/api/delivery/" + id + "/claim", { headers })
      ).status(),
      403,
    );
    assert.equal((await req.get(base + "/api/orders")).status(), 401);
    assert.equal(
      (
        await req.post(base + "/api/orders", {
          headers,
          data: { quantities: { 1: -2 }, address: "12 Street" },
        })
      ).status(),
      400,
    );
    assert.equal(
      (
        await req.post(base + "/api/auth/signup", {
          data: {
            name: "Test",
            email: "admin2@example.org",
            kind: "ADMIN",
            password,
          },
        })
      ).status(),
      400,
    );
    const ownerLogin = await req.post(base + "/api/auth/signup", {
      data: {
        name: "New kitchen",
        email: "kitchen@example.org",
        password,
        kind: "OWNER",
      },
    });
    assert.equal(ownerLogin.status(), 201);
    const staff = {
      Authorization: "Bearer " + (await ownerLogin.json()).token,
    };
    const shop = await req.post(base + "/api/restaurants", {
      headers: staff,
      data: { name: "Test cafe", cuisine: "Indian" },
    });
    assert.equal(shop.status(), 200);
    const restaurantId = (await shop.json()).id;
    const dish = {
      restaurantId,
      name: "Dosa",
      price: 100,
      photo: 6,
      veg: true,
    };
    const added = await req.post(base + "/api/menu", {
      headers: staff,
      data: dish,
    });
    assert.equal(added.status(), 200);
    const item = (await added.json()).id;
    assert.equal(
      (
        await req.put(base + "/api/menu/" + item, {
          headers: staff,
          data: { ...dish, price: 125 },
        })
      ).status(),
      200,
    );
    assert.equal(
      (
        await req.delete(base + "/api/menu/" + item, { headers: staff })
      ).status(),
      200,
    );
    assert.equal(
      (
        await req.delete(base + "/api/restaurants/" + restaurantId, {
          headers: staff,
        })
      ).status(),
      200,
    );
    assert.equal(
      (await req.get(base + "/api/notifications", { headers })).ok(),
      true,
    );
    assert.ok(
      (await (await req.get(base + "/api/notifications", { headers })).json())
        .length >= 6,
    );
    assert.ok(
      (await (await req.get("http://127.0.0.1:8186/v3/api-docs")).json()).paths[
        "/api/orders"
      ],
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS checkout, payment, kitchen, delivery, tracking, rating, authorization, registration, CRUD, notifications and OpenAPI",
    );
  } finally {
    await browser.close();
  }
}
