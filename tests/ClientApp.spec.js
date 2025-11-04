const { test, expect } = require("@playwright/test");

test("Web client app login", async ({ page }) => {
  // Variables
  const usernameCred = "ckctesting@yopmail.com";
  const passwordCred = "Testing@123";
  const productName = "ZARA COAT 3";
  const shippingLocation = "Palestine";

  // Navigate and login
  await page.goto("https://rahulshettyacademy.com/client/#/auth/login");
  await page.locator("#userEmail").fill(usernameCred);
  await page.locator("[formcontrolname='userPassword']").fill(passwordCred);
  await page.locator("input[type='submit']").click();

  // Wait until all the API calls are loaded and idle
  // await page.waitForLoadState("networkidle");

  /*
   * The above networkIdle is flaky and it's discouraged to use.
   * Since the above option is not reliable,
   * go for the below wait method.
   */

  await page.waitForLoadState("networkidle");
  const titles = await page.locator("h5 > b").allTextContents();
  console.log(titles);

  // Select and add ZARA COAT 3
  const products = page.locator(".card-body");
  const count = await products.count();
  for (let i = 0; i < count; i++) {
    if (
      (await products.nth(i).locator("h5 > b").textContent()) === productName
    ) {
      // await products.nth(i).locator("button").last().click();
      await products.nth(i).locator("text=Add To Cart").click();
      break;
    }
  }
  // Click on add to cart and checkout
  await page.locator("[routerlink*='cart']").click();
  await page.locator("div.cart > ul > li").first().waitFor();
  const bool = await page.locator("h3:has-text('ZARA COAT 3')").isVisible();
  expect(bool).toBeTruthy();
  await page.locator("button:has-text('Checkout')").click();

  // Enter card details
  await page.locator(".form__cc > div:nth-of-type(1) > div > input").clear();
  await page
    .locator(".form__cc > div:nth-of-type(1) > div > input")
    .fill("5105105105105100");
  await page
    .locator(".form__cc > div:nth-of-type(2) > div > select:nth-child(2)")
    .selectOption("07");
  await page
    .locator(".form__cc > div:nth-of-type(2) > div > select:nth-child(3)")
    .selectOption("26");
  await page
    .locator(".form__cc > div:nth-of-type(3) > div > input")
    .fill("666");
  await page
    .locator(".form__cc > div:nth-of-type(3) > div > input")
    .fill("Joseph Stalin");

  // Enter the shipping details
  await page.locator("[placeholder='Select Country']").pressSequentially("Pal");
  const dropdown = page.locator(".ta-results");
  await dropdown.waitFor();
  const optionsCount = await dropdown.locator("button").count();
  for (let i = 0; i < optionsCount; i++) {
    let option = await dropdown.locator("button > span").nth(i).textContent();
    if (option.trim() === shippingLocation) {
      await dropdown.locator("button").nth(i).click();
      break;
    }
  }
  await expect(page.locator(".user__name > label")).toHaveText(usernameCred);
  await page.locator("a.action__submit").click();

  // Validate the purchase page
  await expect(page.locator(".hero-primary")).toHaveText(
    " Thankyou for the order. "
  );
  let orderId = await page.locator("tr > td label").last().textContent();
  orderId = orderId.replaceAll("|", "").trim();

  // View your order
  await page.locator("tr > td > label").first().click();
  const allOrders = page.locator("tbody");
  await allOrders.waitFor();
  const orders = page.locator("tbody > tr");
  const orderCount = await orders.count();

  for (let i = 0; i < orderCount; i++) {
    let extractedOrderId = await orders.locator("th").nth(i).textContent();
    if (extractedOrderId === orderId) {
      await orders.nth(i).locator("button").first().click();
      break;
    }
  }

  const orderIdDetails = await page.locator(".col-text").textContent();
  expect(orderIdDetails.includes(orderId)).toBeTruthy();
});
