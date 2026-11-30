# Đóng gói CHẠM VIỆT cho Android + iOS (Capacitor)

Dùng **Capacitor** để đưa app lên **cả CH Play và App Store** từ 1 codebase web.
Đã scaffold sẵn 2 project native: `android/` và `ios/`.

## Cấu hình

File `capacitor.config.ts`:

- `appId`: `com.chamviet.app` (giữ duy nhất, không đổi sau khi publish).
- `appName`: `Chạm Việt`.
- `server.url`: **bắt buộc thay** `https://YOUR-DEPLOYED-DOMAIN` bằng domain HTTPS
  thật đã deploy (vd `https://cham-viet.vercel.app`). App sẽ tải nội dung từ đây.

> Vì app có API routes + Supabase, Capacitor tải website đã deploy (không nhúng
> tĩnh). Do đó vẫn cần 1 URL HTTPS công khai.

## Quy trình build

```powershell
# 1. Deploy web lên HTTPS trước (Vercel/Netlify...), lấy domain
# 2. Sửa server.url trong capacitor.config.ts
# 3. Đồng bộ web vào native
npx cap sync
```

### Android (CH Play)

1. `npx cap open android` (mở Android Studio).
2. Build → **Generate Signed Bundle/APK** → tạo keystore (giữ kín).
3. Lấy file `.aab` → upload lên Google Play Console.
4. Điền Privacy Policy, Data safety, Content rating.

### iOS (App Store)

> Cần **máy Mac** + **Xcode** + **tài khoản Apple Developer (~99 USD/năm)**.

1. `npx cap open ios` (mở Xcode).
2. Chọn team, đặt Bundle Identifier `com.chamviet.app`.
3. Product → Archive → Distribute App → App Store Connect.
4. Tạo listing trong App Store Connect, điền thông tin, gửi duyệt.

## Sau khi sửa code

- Deploy web mới lên domain.
- `npx cap sync` rồi build lại native nếu đổi icon/cấu hình.
- Chỉ cần deploy web, nội dung app tự cập nhật (không cần upload lại kho).

## Lưu ý

- `server.url` cố định 1 domain; app mở đúng domain đó.
- Giữ keystore (Android) và chứng chỉ (iOS) an toàn để cập nhật về sau.
- Muốn dùng API native (camera, push...) → cài plugin Capacitor tương ứng.
- Icon: dùng `public/icons/icon-512.png` + maskable cho cả 2 nền tảng.

## Kiểm tra

```powershell
npm run typecheck
npm run build
npx cap sync
```