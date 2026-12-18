import { test, expect } from "@playwright/test";

/** Requires .env.local with DATABASE_URL, API_BIBLE_KEY (and OPENAI_API_KEY for the summary test). */

test("home shows an animated verse and the cross draws a new one", async ({ page }) => {
  await page.goto("/");
  const quote = page.locator("blockquote .sr-only");
  await expect(quote).not.toBeEmpty({ timeout: 20_000 });
  await expect(page.getByText("Verse of the Day")).toBeVisible();
  const first = await quote.textContent();

  await page.getByRole("button", { name: "Receive a new verse" }).click();
  await expect(quote).not.toHaveText(first ?? "", { timeout: 20_000 });
});

test("menu shows About and Log In / Sign Up for guests", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("link", { name: "About" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Log In / Sign Up" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Profile" })).toHaveCount(0);
});

test("guest heart → sign up → verse appears on profile, reflect saves", async ({ page }) => {
  await page.goto("/");
  const ref = page.locator("cite");
  await expect(ref).not.toBeEmpty({ timeout: 20_000 });
  const reference = (await ref.textContent())!.trim();
  await page.getByRole("button", { name: "Save this verse" }).click();
  await expect(page.getByRole("button", { name: "Remove from saved verses" })).toBeVisible();

  const email = `e2e+${Date.now()}@example.com`;
  await page.goto("/login?mode=signup");
  await page.getByPlaceholder("Your name").fill("E2E Tester");
  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder(/Password/).fill("correct horse battery");
  await page.getByRole("button", { name: "Create account" }).click();

  await page.waitForURL("**/profile");
  await expect(page.getByText(reference).first()).toBeVisible({ timeout: 20_000 });

  // Menu reflects signed-in state
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("button", { name: "Sign Out" })).toBeVisible();
  await page.keyboard.press("Escape");

  // Reflect on the saved verse
  await page.getByText(reference).first().click();
  await page.getByPlaceholder(/Write freely/).fill("Grateful for this today.");
  await page.getByRole("button", { name: "Save reflection" }).click();
  await expect(page.getByText("Grateful for this today.")).toBeVisible();
});

test("protected routes and endpoints reject anonymous access", async ({ request, page }) => {
  expect((await request.post("/api/summary")).status()).toBe(401);
  expect((await request.get("/api/cron/daily-verse")).status()).toBe(401);
  expect((await request.get("/api/tts?verseId=XXX.1.1&bibleId=abcd")).status()).toBe(400);
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/login\?next=%2Fprofile/);
});
