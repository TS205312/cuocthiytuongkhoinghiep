# CHẠM VIỆT — Khám phá di sản & thương mại địa phương

Ứng dụng web (PWA) giúp du khách **khám phá điểm đến, lễ hội, ẩm thực** và **mua đặc sản**
của các địa phương Việt Nam. Mã nguồn mở, chạy được trên Android (TWA/Capacitor) và iOS.

- **Demo:** chạy `npm run dev` → http://localhost:3002
- **Tài liệu:** `docs/HUONG-DAN.md` (cấu trúc & debug), `docs/PLAY-STORE.md`, `docs/MOBILE-APPS.md`

## Đánh giá nhanh (dành cho ban giám khảo)

| Nội dung                                            | Vị trí                                                       |
| --------------------------------------------------- | ------------------------------------------------------------ |
| Giao diện & trải nghiệm                             | `app/page.tsx`, `components/AppShell.tsx`, `app/globals.css` |
| Dữ liệu điểm đến & lễ hội                           | `lib/data/index.ts` (+ `lib/data/destinations.ts`)           |
| Đa ngôn ngữ (5 thứ tiếng)                           | `lib/i18n/index.ts`                                          |
| API (đăng nhập, giỏ hàng, đơn, người bán, quản trị) | `app/api/**`                                                 |
| Thanh toán VNPay                                    | `lib/payments/`, `app/api/payments/vnpay/`                   |
| Schema & seed CSDL                                  | `supabase/migrations/`, `supabase/seed.sql`                  |
| Kiểm thử                                            | `lib/*.test.ts` (Vitest), `e2e/` (Playwright)                |
| Đóng gói di động                                    | `capacitor.config.ts`, `android/`, `ios/`                    |

**Điểm nổi bật:** PWA cài đặt được, đa ngôn ngữ, bản đồ OpenStreetMap, giỏ hàng & thanh toán
VNPay có xác minh HMAC, phân quyền người bán/quản trị, dữ liệu 14+ điểm đến toàn quốc.

## Công nghệ

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Auth/Postgres/RLS)
· VNPay · Leaflet/OpenStreetMap · Vitest + PGlite · Playwright · Capacitor.

## Cấu trúc thư mục

```
├─ app/            # Trang + API routes (Next.js App Router)
├─ components/     # Component React (AppShell, MapPanel, AdminDestinationsPanel)
├─ lib/            # Logic dùng chung (data, i18n, geo, security, payments, supabase, user)
├─ database/       # Data center dạng file (users.json) + README
├─ public/         # Asset tĩnh (PWA: manifest, sw.js, icons, images)
├─ assets/         # File thiết kế gốc (logo, ảnh nguồn)
├─ supabase/       # Migrations + seed
├─ docs/           # Tài liệu (PLAY-STORE, MOBILE-APPS, AUDIT, DEPLOYMENT)
├─ e2e/            # Test end-to-end
└─ (gốc)           # Cấu hình: package.json, next.config.ts, capacitor.config.ts...
```

## Chạy dự án

```bash
npm install
cp .env.example .env.local   # điền key Supabase/VNPay (tùy chọn)
npm run dev                  # http://localhost:3002
```

## Kiểm tra

```bash
npm run typecheck   # kiểm tra kiểu
npm run lint        # lint
npm test            # unit + migration/RLS (PGlite)
npm run build       # build production
```

## Lưu ý

- Không có `.env.local`: app chạy chế độ "fail closed", không tạo đơn/đăng nhập thật.
- Ảnh minh họa có thể chưa đúng từng địa điểm; có thể thay trong `public/images/`.
- Không commit `.env.local`, `node_modules/`, build output (đã có `.gitignore`).
