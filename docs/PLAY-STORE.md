# Hướng dẫn đưa CHẠM VIỆT lên Google Play (CH Play)

App là PWA (Next.js). Cách chuẩn để lên CH Play là **TWA (Trusted Web Activity)**:
đóng gói website thành app Android (.aab) bằng **Bubblewrap**. App chạy trong
WebView nhưng hiển thị như app gốc, không có thanh địa chỉ.

## Điều kiện bắt buộc (bạn phải tự có)

1. **Tài khoản Google Play Console** (phí 1 lần ~25 USD).
2. **App đã deploy lên HTTPS công khai** (Vercel/Netlify/Cloudflare...). TWA không
   chạy trên localhost.
3. **Tên miền** (nếu dùng tên riêng) để cấu hình Digital Asset Links.
4. **Khóa ký (signing key)** — Bubblewrap sẽ tạo giúp, phải giữ bí mật.

> Tôi (trợ lý) không thể tự đăng ký tài khoản, deploy hay ký thay bạn. Phần dưới
> là các bước bạn chạy trên máy.

## Bước 1 — Chuẩn bị PWA (đã làm trong repo)

- `public/manifest.webmanifest`: đã có `id`, `name`, `icons` PNG 192/512 + maskable.
- `public/icons/`: icon-192.png, icon-512.png, icon-maskable-512.png.
- `public/sw.js`: service worker đã được đăng ký trong `components/AppShell.tsx`.
- Kiểm tra nhanh bằng Lighthouse (Chrome DevTools) mục PWA phải đạt.

## Bước 2 — Deploy lên HTTPS

Ví dụ Vercel:

```powershell
npm run build
# đẩy code lên GitHub rồi import vào vercel.com, hoặc:
npx vercel --prod
```

Ghi lại domain production, ví dụ `https://cham-viet.vercel.app`.

## Bước 3 — Cài Bubblewrap và khởi tạo dự án Android

```powershell
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://YOUR-DOMAIN/manifest.webmanifest
```

- `packageId`: đặt duy nhất, ví dụ `com.chamviet.app`.
- Khi hỏi ký: Bubblewrap tạo `android.keystore` — **giữ kín, backup**.
- Sinh ra `twa-manifest.json` (có thể tham chiếu file mẫu trong repo) và thư mục
  `android/`.

## Bước 4 — Build bản AAB để đăng lên Play

```powershell
bubblewrap build
```

Kết quả: `android/app/release/app-release.aab`. Đây là file nạp lên Play Console.

## Bước 5 — Digital Asset Links (để TWA không hiện thanh URL)

1. Lấy SHA-256 của chứng chỉ ký app:

   ```powershell
   bubblewrap fingerprint list
   ```

2. Tạo file `/.well-known/assetlinks.json` trên domain production với nội dung
   theo mẫu `docs/assetlinks.example.json` (thay `sha256_cert_fingerprints`).
3. Kiểm tra: `https://YOUR-DOMAIN/.well-known/assetlinks.json` phải trả JSON.

## Bước 6 — Đăng lên Play Console

1. Tạo app mới → chọn loại **App**.
2. Điền **Privacy Policy** (bắt buộc) — mô tả thu thập dữ liệu (email, đơn hàng).
3. Hoàn thành **Data safety** (khai báo dữ liệu thu thập).
4. **Content rating** (trả lời khảo sát phân loại nội dung).
5. Tạo bản phát hành **Production** → upload `app-release.aab`.
6. Điền mô tả, ảnh chụp màn hình, icon 512.
7. Gửi duyệt (thường vài giờ đến vài ngày).

## Bước 7 — Cập nhật sau này

- Deploy code mới lên domain.
- Tăng `appVersionCode` trong `twa-manifest.json`, chạy lại `bubblewrap build`,
  upload AAB mới.

## Lưu ý quan trọng

- **Không** dùng localhost để làm TWA.
- Giữ `android.keystore` và mật khẩu an toàn; mất là không cập nhật được app.
- Nếu app cần đăng nhập Google/Facebook, cấu hình thêm; email/đơn hàng đã có
  Supabase Auth.
- Cân nhắc **Capacitor** nếu sau này cần API native (camera, thông báo đẩy...) mà
  WebView không hỗ trợ tốt.

## Lệnh kiểm tra nhanh trong repo

```powershell
npm run typecheck   # không lỗi type
npm run build       # build production OK
npm run lint        # còn 1 lỗi có sẵn ở components/AppShell.tsx
```