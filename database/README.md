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