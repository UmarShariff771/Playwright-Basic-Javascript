const base = require("@playwright/test");

exports.customTest = base.test.extend({
  testDataForOrder: {
    username: "ckctesting@yopmail.com",
    password: "Testing@123",
    productName: "ZARA COAT 3",
    shippingLocation: "Palestine",
  },
});
