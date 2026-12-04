import { test, expect, type Page } from "@playwright/test";

async function openApp(page: Page) {
  await page.goto("/");
  await expect(page.locator(".app-frame")).toHaveAttribute(
    "data-ready",
    "true",
  );
}

test("visitor can search a verified place and open its public QR", async ({
  page,
}) => {
  await openApp(page);
  await expect(
    page.getByRole("heading", { name: "Khám phá Việt Nam" }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Khám phá", exact: true })
    .click();
  await page
    .getByPlaceholder("Tìm di sản, món ăn, sản phẩm...")
    .fill("Đại Nội");
  await expect(
    page.getByRole("heading", { name: "Đại Nội Huế" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Đại Nội Huế" }).click();
  await page.getByRole("button", { name: "QR du lịch" }).click();
  await expect(page.getByRole("dialog").last()).toBeVisible();
  await expect(
    page.getByText("Mã QR này mở trang thông tin công khai của địa điểm."),
  ).toBeVisible();
});

test("marketplace stays empty and checkout disabled without Supabase", async ({
  page,
}) => {
  await openApp(page);
  await page.locator(".category-card").nth(4).click();
  await expect(
    page.getByText(
      "Marketplace requires Supabase; demo products are disabled.",
    ),
  ).toBeVisible();
  await expect(page.locator(".product-card")).toHaveCount(0);
  await page.locator(".app-header .icon-button").click();
  await expect(
    page.getByRole("dialog").last().locator("button.btn-primary"),
  ).toBeDisabled();
});

test("saved cart API fails closed until Supabase is configured", async ({
  page,
  baseURL,
}) => {
  await openApp(page);
  const read = await page.request.get("/api/cart");
  await expect(read.json()).resolves.toMatchObject({
    configured: false,
    items: [],
  });
  const write = await page.request.post("/api/cart", {
    headers: { Origin: baseURL! },
    data: { items: [] },
  });
  expect(write.status()).toBe(503);
});

test("sign-in does not create a demo session when Supabase is absent", async ({
  page,
}) => {
  await openApp(page);
  await page.getByRole("button", { name: "Tài khoản", exact: true }).click();
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await page.getByLabel("Email").fill("visitor@example.com");
  await page.getByLabel("Mật khẩu").fill("not-a-real-password");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Cần cấu hình Supabase" }),
  ).toBeVisible();
});

test("location is requested only after a user action and then resolves from the device", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 16.47, longitude: 107.58 });
  await openApp(page);
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Bản đồ" })
    .click();
  await page.getByRole("button", { name: "Dùng vị trí của tôi" }).click();
  await expect(
    page.getByText("Vị trí đã xác định trên thiết bị của bạn.").first(),
  ).toBeVisible();
});

test("location denial is explained and nearby browsing remains available", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition: (
          _success: unknown,
          error: (value: { code: number }) => void,
        ) => error({ code: 1 }),
      },
    }),
  );
  await openApp(page);
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Bản đồ" })
    .click();
  await page.getByRole("button", { name: "Dùng vị trí của tôi" }).click();
  await expect(page.getByText("Bạn đã từ chối quyền vị trí.")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Đại Nội Huế" }),
  ).toBeVisible();
});

test("QR place links open the matching public place detail", async ({
  page,
}) => {
  await page.goto("/?place=thien-mu");
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: "Chùa Thiên Mụ" }),
  ).toBeVisible();
});

test("small-screen layout supports a translated interface", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openApp(page);
  await page.getByRole("button", { name: "Ngôn ngữ" }).click();
  await page.getByRole("menuitem", { name: /English/ }).click();
  await expect(
    page.getByRole("heading", { name: "Discover Vietnam" }),
  ).toBeVisible();
  const frame = await page
    .locator(".app-frame")
    .evaluate((el) => getComputedStyle(el).borderRadius);
  expect(frame).toContain("40px");
});

test("checkout endpoint rejects cross-origin writes and fails closed when unconfigured", async ({
  page,
  baseURL,
}) => {
  await openApp(page);
  const crossOrigin = await page.request.post("/api/checkout", {
    data: { items: [] },
  });
  expect(crossOrigin.status()).toBe(403);
  const sameOrigin = await page.request.post("/api/checkout", {
    headers: { Origin: baseURL! },
    data: { items: [] },
  });
  expect(sameOrigin.status()).toBe(503);
  await expect(sameOrigin.json()).resolves.toMatchObject({
    error: expect.any(String),
  });
});

test("home search keeps the query when opening discovery", async ({ page }) => {
  await openApp(page);
  const search = page.getByPlaceholder("Tìm di sản, món ăn, sản phẩm...");
  await search.fill("Đại Nội");
  await search.press("Enter");
  await expect(
    page.getByPlaceholder("Tìm di sản, món ăn, sản phẩm..."),
  ).toHaveValue("Đại Nội");
  await expect(
    page.getByRole("heading", { name: "Đại Nội Huế" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Chùa Thiên Mụ" }),
  ).toHaveCount(0);
});

test("marketplace does not offer demo products while database is unconfigured", async ({
  page,
}) => {
  await openApp(page);
  await page.locator(".category-card").nth(4).click();
  await expect(
    page.getByText(
      "Marketplace requires Supabase; demo products are disabled.",
    ),
  ).toBeVisible();
  await expect(page.locator(".product-card")).toHaveCount(0);
});

test("saved itinerary can be reviewed and items removed", async ({ page }) => {
  await openApp(page);
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Khám phá", exact: true })
    .click();
  await page.getByRole("button", { name: "Đại Nội Huế" }).click();
  await page.getByRole("button", { name: "Thêm vào lịch trình" }).click();
  await page.getByRole("button", { name: "Đóng" }).click();
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Tài khoản", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Lịch trình · 1" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Đại Nội Huế" })).toBeVisible();
  await page.getByRole("button", { name: "Bỏ khỏi lịch trình" }).click();
  await expect(
    page.getByText("Chưa có địa điểm nào trong lịch trình."),
  ).toBeVisible();
});

test("360px mobile viewport has no horizontal page overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await openApp(page);
  await page.locator(".category-card").filter({ hasText: "Cửa hàng" }).click();
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
});

test("unverified product stock from browser storage is discarded", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "cv-cart",
      JSON.stringify([
        { id: "ao-dai", quantity: 2 },
        { id: "unknown", quantity: 1 },
      ]),
    ),
  );
  await openApp(page);
  await page.getByRole("button", { name: "Giỏ hàng" }).click();
  await expect(page.getByText("Giỏ hàng của bạn đang trống.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Tiến hành đặt hàng" }),
  ).toBeDisabled();
});

test("password reset page follows the saved language", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("cv-locale", "en"));
  await page.goto("/reset-password");
  await expect(
    page.getByRole("heading", { name: "Set a new password" }),
  ).toBeVisible();
  await expect(page.getByLabel("New password")).toBeVisible();
});

test("verified map results respect the selected GPS radius", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 16.47, longitude: 107.58 });
  await openApp(page);
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Bản đồ", exact: true })
    .click();
  await page.getByRole("button", { name: "Dùng vị trí của tôi" }).click();
  await expect(page.locator(".list-card")).toHaveCount(3);
  await page.getByLabel("Bán kính").selectOption("1");
  await expect(page.locator(".list-card")).toHaveCount(2);
});

test("supports 34 provincial filters, legacy province name search, draft exclusion, and honest null fields", async ({
  page,
}) => {
  await openApp(page);
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Khám phá", exact: true })
    .click();

  // All 34 provincial units are present in the province selector
  const provinceSelect = page.getByLabel("Tỉnh/Thành phố");
  await expect(provinceSelect.locator("option")).toHaveCount(35); // 1 all + 34 units

  // Search by legacy province name "Quảng Nam" finds Phố cổ Hội An (now in Đà Nẵng)
  const searchInput = page.getByPlaceholder("Tìm di sản, món ăn, sản phẩm...");
  await searchInput.fill("Quảng Nam");
  await expect(
    page.getByRole("heading", { name: "Phố cổ Hội An" }),
  ).toBeVisible();

  // Search by legacy province name "Kiên Giang" finds Phú Quốc (now in An Giang)
  await searchInput.fill("Kiên Giang");
  await expect(
    page.getByRole("heading", { name: "Phú Quốc" }),
  ).toBeVisible();

  // Draft profiles are NOT displayed as verified public places
  await searchInput.fill("Thác Bản Giốc");
  await expect(
    page.getByRole("heading", { name: "Thác Bản Giốc" }),
  ).toHaveCount(0);

  // Open verified Hue detail and confirm unverified hours/price show "Chưa cập nhật"
  await searchInput.fill("Đại Nội");
  await page.getByRole("button", { name: "Đại Nội Huế" }).click();
  await expect(page.getByText(/Giờ hoạt động:\s*Chưa cập nhật/)).toBeVisible();
  await expect(page.getByText(/Giá vé:\s*Chưa cập nhật/)).toBeVisible();
  await page.getByRole("button", { name: "Đóng" }).click();

  // Open 34 Provinces directory and filter a province with 0 approved public profiles
  await searchInput.fill("");
  await page.getByRole("button", { name: "34 Tỉnh/Thành & 6 Vùng" }).click();
  await expect(page.locator(".province-card")).toHaveCount(34);
  await provinceSelect.selectOption("vn-10");
  await expect(
    page.getByText("Chưa có hồ sơ công khai đã duyệt tại địa phương này"),
  ).toBeVisible();
});

test("GPS denial opens manual province and location picker fallback", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition: (
          _success: unknown,
          error: (value: { code: number }) => void,
        ) => error({ code: 1 }),
      },
    }),
  );
  await openApp(page);
  await page
    .getByRole("navigation", { name: "Điều hướng chính" })
    .getByRole("button", { name: "Bản đồ", exact: true })
    .click();
  await page.getByRole("button", { name: "Dùng vị trí của tôi" }).click();
  await expect(
    page.getByRole("heading", { name: "Chọn tỉnh/thành & địa điểm thủ công" }),
  ).toBeVisible();
  await page
    .getByLabel("Chọn tỉnh/thành & địa điểm thủ công - Tỉnh/Thành phố")
    .selectOption("vn-04");
  await expect(
    page.getByRole("heading", { name: "Phố cổ Hội An" }),
  ).toBeVisible();
});

test("desktop layout loads styles cleanly with no horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openApp(page);
  const bg = await page
    .locator(".app-header")
    .evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(bg).toContain("gradient");
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
});
