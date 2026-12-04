# Hướng dẫn cấu trúc & debug — CHẠM VIỆT

Tài liệu này mô tả toàn bộ cấu trúc thư mục, luồng dữ liệu và cách debug từng
phần. Đọc file này trước khi sửa code để biết một thay đổi sẽ ảnh hưởng tới đâu.

> Nguyên tắc: Next.js App Router dùng **file-based routing**. Di chuyển/đổi tên
> file trong `app/` sẽ làm thay đổi URL và có thể làm hỏng route. Hạn chế tối đa
> việc di chuyển file trong `app/`.

## 1. Sơ đồ thư mục

```
cham viet/
├─ app/                      # App Router: route + trang + API
│  ├─ layout.tsx             # Root layout (html/body, metadata, viewport)
│  ├─ page.tsx               # Trang chủ -> render <AppShell/>
│  ├─ globals.css            # Toàn bộ CSS (Tailwind v4)
│  ├─ reset-password/page.tsx
│  ├─ auth/callback/route.ts # OAuth/email callback
│  └─ api/                   # API routes (server)
│     ├─ auth/               # Đăng nhập/đăng ký
│     ├─ roles/              # Phân quyền (chỉ server)
│     ├─ cart/               # Giỏ hàng
│     ├─ checkout/           # Tạo đơn
│     ├─ orders/             # Đơn của khách
│     ├─ marketplace/catalog/# Danh mục sản phẩm công khai
│     ├─ merchant/           # Khu người bán (stores/products/orders)
│     ├─ admin/marketplace/  # Khu quản trị duyệt
│     └─ payments/vnpay/     # ipn (HMAC) + return
├─ components/               # Component React
│  ├─ AppShell.tsx           # Khung app chính, state, điều hướng (lớn nhất)
│  └─ MapPanel.tsx           # Bản đồ Leaflet
├─ lib/                      # Logic dùng chung
│  ├─ data.ts                # Dữ liệu tĩnh (places/products/events/categories)
│  ├─ i18n.ts                # Đa ngôn ngữ (vi, ...)
│  ├─ geo.ts                 # Tính khoảng cách/geo
│  ├─ security.ts            # Tiện ích bảo mật
│  ├─ payments/              # Tích hợp VNPay (index/types/vnpay)
│  ├─ supabase/server.ts     # Client Supabase (user + service role)
│  └─ *.test.ts              # Unit test (Vitest + PGlite)
├─ e2e/                      # Test end-to-end (Playwright)
│  └─ journeys.spec.ts
├─ supabase/                 # Schema & seed
│  ├─ migrations/            # 0001..0005 (chạy theo thứ tự)
│  └─ seed.sql
├─ public/                   # Asset tĩnh (PWA: sw.js, manifest, icon, images)
├─ docs/                     # Tài liệu (AUDIT, DEPLOYMENT, file này)
└─ (root)                    # Config: next.config.ts, tsconfig.json, package.json...
```

## 2. Luồng dữ liệu

- **Giao diện**: `app/page.tsx` → `components/AppShell.tsx` (state + điều hướng)
  → `components/MapPanel.tsx` (bản đồ). Dữ liệu tĩnh từ `lib/data.ts`.
- **Đa ngôn ngữ**: `lib/i18n.ts`.
- **Client → Server**: các hàm trong `AppShell` gọi tới `app/api/**/route.ts`.
- **Server → DB**: route dùng `lib/supabase/server.ts`:
  - `userSupabase()`: client theo phiên người dùng (cookie) — tôn trọng RLS.
  - `serviceSupabase()`: client service-role — **chỉ dùng server**, bỏ qua RLS.
- **Thanh toán**: `app/api/checkout` tạo đơn (giữ tồn kho ~20 phút) →
  `lib/payments/vnpay.ts` tạo URL → VNPay gọi `app/api/payments/vnpay/ipn`
  (xác minh HMAC-SHA512, số tiền, hạn, chống trùng) → cập nhật trạng thái.
  `.../return` chỉ hiển thị kết quả tạm, **không** xác nhận thanh toán.
- **DB**: `supabase/migrations` (chạy đúng thứ tự) + `supabase/seed.sql`.

## 3. Quy ước & alias

- Import dùng alias `@/*` trỏ về thư mục gốc (xem `tsconfig.json`).
- CSS: Tailwind v4 qua PostCSS (`postcss.config.mjs`), viết trong `app/globals.css`.
- Định dạng code: Prettier (đã format toàn bộ). Xem `.prettierignore`.

## 4. Lệnh hữu ích

| Mục đích         | Lệnh                       |
| ---------------- | -------------------------- |
| Chạy dev         | `npm run dev` (cổng 3002)  |
| Kiểm tra type    | `npm run typecheck`        |
| Lint             | `npm run lint`             |
| Unit test        | `npm test`                 |
| E2E test         | `npm run test:e2e`         |
| Build production | `npm run build`            |
| Format lại code  | `npx prettier@3 --write .` |

## 5. Quy trình debug gợi ý

1. **Xác định lớp lỗi**: UI (`components/`, `app/globals.css`) → logic
   (`lib/`) → API (`app/api/`) → DB (`supabase/`).
2. **Chạy type + lint trước** để bắt lỗi biên dịch:
   `npm run typecheck; npm run lint`.
3. **Unit test** cho logic thuần (`lib/*.test.ts`): `npm test`.
   Test DB/RLS chạy bằng PGlite, không cần Supabase thật.
4. **E2E** cho luồng người dùng: `npm run test:e2e` (cần `npm run dev`).
5. **API lỗi**: kiểm tra biến môi trường `.env.local` (xem `.env.example`).
   Không có key → app "fail closed", không tạo đơn.
6. **VNPay**: IPN cần host HTTPS công khai; localhost không nhận được IPN.
7. **Log**: thêm log tạm trong route rồi `npm run dev` để xem ở terminal server.

## 6. Lưu ý an toàn

- Không để lộ `SUPABASE_SERVICE_ROLE_KEY`, secret VNPay ra client.
- Chỉ gán quyền admin qua quy trình tin cậy phía server, không qua client.
- Không xác nhận đơn chỉ dựa vào URL `return` của trình duyệt.

## 7. Tài liệu liên quan

- `docs/DEPLOYMENT.md` — hướng dẫn triển khai.
- `docs/AUDIT-2026-11-30.md` — biên bản rà soát.
- `README.md` — cài đặt & cấu hình Supabase/VNPay.
