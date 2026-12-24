import { chromium } from "playwright-core";
export async function check(password) {
  await (await import("./replay.mjs")).replay(password);
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    page.on("pageerror", console.error);
    page.setDefaultTimeout(12000);
    const shot = (name) =>
      page.screenshot({
        path: "documentation/screenshots/" + name + ".png",
        fullPage: true,
      });
    for (const port of [5173, 4200]) {
      const react = port === 5173;
      const offset = Number(process.env.CAMPUS_PORT_OFFSET || 0);
      await page.goto("http://127.0.0.1:" + (port + offset));
      await page.waitForSelector("form");
      if (react) {
        await page.evaluate(async()=>{const img=new Image();img.src='/campus.svg';await img.decode()})
        await shot("home");
        await page.setViewportSize({width:390,height:844})
        await shot("mobile")
        await page.setViewportSize({width:1440,height:900})
      }
      await page.getByText("Sign up", { exact: true }).click();
      const email = "test" + port + "@example.org";
      if (react) await shot("signup");
      for (const [index, value] of [
        "New Member",
        email,
        "test-password",
        "test-password",
      ].entries())
        await page.locator("form input").nth(index).fill(value);
      await page.getByText("Create account", { exact: true }).last().click();
      await page.getByText("Web Development", { exact: true }).waitFor();
      if (react) {
        await page.getByLabel("Bookmark course").first().click();
        await page.getByText("Saved (1)").click();
        if ((await page.locator("tbody tr").count()) !== 1)
          throw Error("Bookmark filtering");
        const session = await page.request.post(
          "http://127.0.0.1:" + (port + offset) + "/api/auth/login",
          { data: { username: email, password: "test-password" } },
        );
        const result = await session.json();
        const denied = await page.request.get(
          "http://127.0.0.1:" + (port + offset) + "/api/students",
          { headers: { Authorization: "Bearer " + result.token } },
        );
        if (denied.status() !== 403) throw Error("Member saw records");
        await page.getByLabel("Sign out").click();
      } else await page.getByText("Sign out").click();
      await page.locator("input").first().fill("admin");
      await page.locator("input[type=password]").fill(password);
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      await page.waitForSelector("td");
      await shot(react ? "react" : "angular");
      if (react) {
        await page
          .getByLabel("Department", { exact: true })
          .selectOption("Design");
        const download = page.waitForEvent("download");
        await page.getByText("Export CSV").click();
        await download;
        await page.getByLabel("Department", { exact: true }).selectOption("");
        await page.getByText("Add student").click();
        const form = page.locator("form");
        if (await form.evaluate((f) => f.checkValidity()))
          throw Error("Empty form accepted");
        for (const [i, v] of [
          "Test Person",
          "LAB001",
          "lab@example.org",
          "IT",
          "Undisclosed",
          "88",
        ].entries())
          await form.locator("input").nth(i).fill(v);
        await form.getByText("Save").click();
        const row = page.locator("tr").filter({ hasText: "LAB001" });
        await row.getByLabel("Edit").click();
        await form.locator("input").last().fill("95");
        await form.getByText("Save").click();
        await row.getByText("95").waitFor();

        await row.getByLabel("Delete").click();
        await page.getByText("Confirm deletion").click();
        await row.waitFor({ state: "detached" });
      } else {
        await page.getByText("Register", { exact: true }).click();
        await page.waitForSelector("form button");
        if (!(await page.locator("form button").isDisabled()))
          throw Error("Angular empty form accepted");
      }
      console.log("Passed browser checks", port);
    }
  } finally {
    await browser.close();
  }
}
