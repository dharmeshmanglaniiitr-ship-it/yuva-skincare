import { expect, test } from "@playwright/test";

test("CAT-003 CAT-004 landing page and SKU catalogue", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Mountain-born moisture for every day." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your ritual, your size." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to Cart" })).toHaveCount(3);
  await expect(page.getByAltText("Yuva moisturizer 250 ml bottle")).toBeVisible();
  await expect(page.getByAltText("Yuva moisturizer 500 ml bottle")).toBeVisible();
  await expect(page.getByAltText("Yuva moisturizer 750 ml bottle")).toBeVisible();
  await expect(page.getByAltText("Misty forested Himalayan mountains in Sikkim at sunrise")).toBeVisible();
  await expect(page.getByRole("heading", { name: "A quieter way to care." })).toBeVisible();
  await expect(page.getByText("The first chapter of Yuva should be written by the people who use it.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Considered answers." })).toBeVisible();
  await expect(page.getByText("₹200/100 ml")).toBeVisible();
  await expect(page.getByText("₹160/100 ml")).toBeVisible();
});

test("UX-001 add-to-cart gives immediate quantity and confirmation feedback", async ({ page }) => {
  await page.goto("/");
  const card = page.getByTestId("product-250");
  await card.getByRole("button", { name: "Add to Cart" }).click();
  await expect(card.getByText("In your cart")).toBeVisible();
  await expect(card.getByLabel("1 in cart")).toBeVisible();
  await expect(card.getByRole("button", { name: "Increase 250 ml quantity" })).toBeVisible();
  await expect(page.getByTestId("cart-toast")).toContainText("250 ml moisturizer");
  await expect(page.getByRole("link", { name: "Cart with 1 items", exact: true })).toBeVisible();
});

test("CAT-008 CAT-009 navigation and policy routes", async ({ page }) => {
  await page.goto("/");
  const trackLink = page.getByRole("link", { name: "Track order" });
  if (!(await trackLink.isVisible())) await page.getByRole("button", { name: "Menu" }).click();
  await trackLink.click();
  await expect(page).toHaveURL(/\/track$/);
  await page.getByRole("link", { name: "Shipping" }).click();
  await expect(page.getByRole("heading", { name: "Shipping policy" })).toBeVisible();
});

test("CART-001 CART-003 CART-007 CART-008 CART-011 CART-012 CART-014 CART-016", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.getByRole("link", { name: /Cart/ }).click();
  await expect(page.getByText("₹500").last()).toBeVisible();
  const increase = page.getByRole("button", { name: "Increase quantity" });
  await increase.click(); await increase.click(); await increase.click(); await increase.click();
  await expect(page.getByLabel("Quantity for 250 ml").getByText("5", { exact: true })).toBeVisible();
  await expect(increase).toBeDisabled();
  await expect(page.getByText("Free", { exact: true })).toBeVisible();
  await expect(page.getByText("Included", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Quantity for 250 ml").getByText("5", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
});

test("CART-002 CART-010 mixed basket totals", async ({ page }) => {
  await page.goto("/");
  for (const size of [250, 500, 750]) await page.getByTestId(`product-${size}`).getByRole("button", { name: "Add to Cart" }).click();
  await page.getByRole("link", { name: /Cart/ }).click();
  await expect(page.getByText("₹2,600").last()).toBeVisible();
});

test("CHK-002 CHK-004 CHK-006 CHK-008 checkout inline validation", async ({ page }) => {
  await page.goto("/"); await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.goto("/checkout"); await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await page.getByLabel("Full name").fill("Yuva Test Customer");
  await page.getByLabel("Mobile number").fill("123");
  await page.getByLabel("Email").fill("bad");
  await page.getByLabel("Address", { exact: true }).fill("1 Test Lane");
  await page.getByLabel("City").fill("Gangtok"); await page.getByLabel("State or union territory").fill("Sikkim"); await page.getByLabel("PIN code").fill("012345");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText(/valid 10-digit/)).toBeVisible(); await expect(page.getByText("Enter a valid email")).toBeVisible(); await expect(page.getByText(/valid six-digit/)).toBeVisible();
});

test("ADM-001 signed-out seller route reveals no orders", async ({ page }) => {
  await page.goto("/seller");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.getByText("Seller dashboard")).toHaveCount(0);
});

test("CHK-001 CHK-011 CHK-012 CHK-016 ORD-001 ORD-015 TRK-001 TRK-006 ADM-004 ADM-008 ADM-010 ORD-016 end-to-end COD lifecycle", async ({ page }) => {
  const sellerPassword = process.env.YUVA_TEST_ADMIN_PASSWORD;
  expect(sellerPassword, "local seller test password must be configured").toBeTruthy();
  await page.goto("/");
  await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.goto("/checkout");
  await page.getByLabel("Full name").fill("Yuva Test Customer");
  await page.getByLabel("Mobile number").fill("9999999999");
  await page.getByLabel("Email").fill("qa+yuva@example.com");
  await page.getByLabel("Address", { exact: true }).fill("Test Order — Do Not Fulfil, 1 Test Lane");
  await page.getByLabel("City").fill("Gangtok");
  await page.getByLabel("State or union territory").fill("Sikkim");
  await page.getByLabel("PIN code").fill("737101");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".notice").getByText("Cash on delivery", { exact: true })).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Place COD order" }).click();
  await expect(page.getByText("Order confirmed")).toBeVisible();
  const orderNumber = (await page.locator("h2").filter({ hasText: /^YV-/ }).textContent())?.trim();
  expect(orderNumber).toMatch(/^YV-[A-F0-9]{10}$/);

  await page.goto("/track");
  await page.getByLabel("Order number").fill(orderNumber!);
  await page.getByLabel("Email or phone").fill("qa+yuva@example.com");
  await page.getByRole("button", { name: "Track order" }).click();
  await expect(page.getByText(orderNumber!)).toBeVisible();
  await expect(page.getByText("******9999")).toBeVisible();

  await page.goto("/seller");
  await page.getByLabel("Email").fill("dharmesh.manglani.iitr@gmail.com");
  await page.getByLabel("Password").fill(sellerPassword!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Seller dashboard" })).toBeVisible();
  const order = page.locator("details").filter({ hasText: orderNumber! });
  await order.locator("summary").click();
  await order.getByRole("button", { name: "Packed" }).click();
  const refreshed = page.locator("details").filter({ hasText: orderNumber! });
  if (!(await refreshed.evaluate((element) => (element as HTMLDetailsElement).open))) await refreshed.locator("summary").click();
  await refreshed.getByRole("button", { name: "Cancelled" }).click();
  await expect(page.locator("details").filter({ hasText: orderNumber! }).getByText("Cancelled").first()).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("DEP-011 branded not found", async ({ page }) => {
  await page.goto("/definitely-not-a-route");
  await expect(page.getByRole("heading", { name: "This page wandered off." })).toBeVisible();
});
