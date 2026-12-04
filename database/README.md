# Data Center (database/)

Đây là "data center" cục bộ — nơi lưu file dữ liệu của ứng dụng (không cần
Supabase). Dùng cho môi trường dev/mock hoặc khi chưa cấu hình DB thật.

## Nội dung

- `users.json` — danh sách người dùng. Mỗi bản ghi gồm:
  - `id` (uuid)
  - `email`
  - `display_name`
  - `role` (`admin` | `user`)
  - `created_at` (ISO 8601)

## Cách dùng

Code thao tác user nằm ở `lib/user/` (xem `lib/user/index.ts`). Ví dụ:

```ts
import { loadUsers, addUser, findUserByEmail } from "@/lib/user";

const users = await loadUsers();
const existing = await findUserByEmail("user@chamviet.local");
```

> Lưu ý: đây là store dạng file, chỉ nên dùng ở server (Node.js), không gọi trực
> tiếp từ client. Khi chuyển sang Supabase, dữ liệu user thật nằm ở bảng
> `public.profiles`.

## Bộ dữ liệu điểm đến toàn quốc

- `cham_viet_destination_profiles_102.json` — bộ dữ liệu khởi tạo gồm **34 đơn vị hành chính cấp tỉnh** hiện hành (`administrative_units`) và **102 hồ sơ điểm đến** (`destination_profiles`), kèm `legacy_names_for_search` để tìm kiếm theo tên tỉnh cũ sau sắp xếp.
- `imports/cham_viet_image_manifest_102_destinations.csv` and `imports/cham_viet_destination_profiles_102_with_image_references.json` — image search references keyed by `destination_id`. These are research leads only; candidate URLs are not licensed assets and are never published automatically. Check the exact work, author, source page, and license before upload and approval.
- `imports/cham_viet_image_manifest_102_progress.csv` — the reviewed image coverage report, with per-destination source, author, license, local asset, and missing-image note.

The runtime seed currently includes **77 locally stored, license-attributed cover images across the 102 national seed profiles**. The remaining profiles are intentionally left image-free until an exact, reusable source is found. Images do not change a destination's `data_status`; draft profiles remain hidden from public destination queries until their profile review is approved.

Individual uploaded images are managed in `public.destination_media` (migration `0007_destination_media.sql`). Public reads require both an approved image and an approved destination profile. Existing `image_urls` and `image_attributions` columns remain for backward compatibility.
- Migration & rollback: `supabase/migrations/0006_national_destinations.sql` và `supabase/migrations/0006_national_destinations.rollback.sql`.
- Logic merge & deduplicate an toàn (giữ nguyên dữ liệu Huế hiện có): `lib/data/destinations.ts` và `lib/data/import_national_102.ts`.
