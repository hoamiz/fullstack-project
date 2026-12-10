# Ngày 21 — Phân trang danh sách project

`GET /projects` đang trả mọi project `published` trong một mảng. `GET /admin/projects` trả mọi dòng, kể cả draft, và trả 404 khi không có dòng nào. Hôm nay cả hai danh sách nhận `limit` và `offset`. Trang rỗng là 200 và mảng rỗng.

Phase 2 phải đạt trước. `ORDER BY` lấy theo Ngày 19 nếu đã có `sort_order`. Chưa có thì `ORDER BY id`.

Bạn tự viết code. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- Public và admin cùng cách cắt trang. Public vẫn không có draft.
- `limit` mặc định 20, tối đa 50. `offset` mặc định 0, không âm.
- Hết trang là 200, `projects: []`. Không dùng 404 cho trang rỗng.

## 2. Thời lượng

6 giờ: 1 giờ đọc response hiện tại, 3 giờ SQL và Zod, 2 giờ sửa trang Next cho khớp JSON mới.

## 3. Kiến thức cần có

`listProjects` trong `apps/api/src/projects.ts`. Trang `/projects` đọc mảng từ API. Đổi thành object thì trang vỡ nếu quên sửa chỗ đọc.

## 4. Bài này giải quyết gì

Một mảng không nói còn trang sau hay không. Body mới:

```json
{ "projects": [], "limit": 20, "offset": 0, "total": 0 }
```

`total` là số dòng cùng điều kiện lọc, không phải số phần tử của trang này. `COUNT(*)` và `SELECT` danh sách dùng cùng `WHERE`.

`LIMIT` và `OFFSET` là số đã qua Zod, đưa bằng `$1`, `$2`. Không nối chuỗi từ query.

Offset lớn vẫn 200. Người gọi tính hết trang khi `offset >= total`.

## 5. SQL

Public:

```sql
SELECT slug, title, summary, description, stack, year
FROM projects
WHERE status = 'published'
ORDER BY id
LIMIT $1 OFFSET $2
```

Nếu Ngày 19 đã có `sort_order`, đổi thành `ORDER BY sort_order, id`. Admin bỏ `WHERE status`, và vẫn trả `status`.

```sql
SELECT count(*)::int AS total
FROM projects
WHERE status = 'published'
```

## Hướng dẫn làm

### Bước 1. Zod query

`limit`: coerce số, int, mặc định 20, từ 1 đến 50. `offset`: coerce số, int, mặc định 0, tối thiểu 0. Sai thì 400. Query lạ thì 400.

### Bước 2. Hai route

`GET /projects` và `GET /admin/projects` trả object mục 4. Admin vẫn `requireUser`, `requireAdmin`. Bỏ nhánh 404 khi danh sách admin rỗng.

### Bước 3. Trang Next

`/projects` và list admin đọc `data.projects`. Hết trang hiện câu danh sách trống, không trang lỗi.

### Bước 4. Kiểm tra

1. Không query: 200, tối đa 20 dòng, `total` bằng `count(*)` published.
2. `limit=1&offset=0` rồi `offset=1`: hai slug khác nhau nếu có ít nhất hai published. `total` giống nhau.
3. `offset` lớn hơn `total`: 200, `projects` là `[]`.
4. `limit=0` hoặc `limit=51` hoặc `offset=-1`: 400.
5. Draft không nằm trong public dù `limit` rất lớn.
6. User thường gọi admin: 403. Khách: 401.

Typecheck `apps/api` thoát 0.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** một shape JSON cho cả hai list. Public vẫn lọc published.

### Task checklist — mục 6

- [x] Nói được `total` khác `projects.length` khi nào.

---

## 7. Frontend (Next.js)

Đọc `projects` trong object. Trang rỗng không phải `error.tsx`.

### Task checklist — Frontend

- [x] `/projects` vẫn hiện card published.
- [x] List admin đọc cùng shape, vẫn thấy draft.

---

## 8. Backend (Express API)

Query sai là 400. Trang rỗng là 200.

### Task checklist — Backend

- [x] `limit` và `offset` đi qua `$1`, `$2`.
- [x] Khách và user không lấy list admin.
- [x] Typecheck pass.

---

## 9. PostgreSQL

Không migration.

### Task checklist — PostgreSQL

- [x] `total` khớp `count(*)` cùng `WHERE`.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Sáu bước mục 4 đạt.
- [x] Mục 14 ghi `total` và một cặp offset.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Vì sao trang rỗng không trả 404?
2. `COUNT(*)` có cần cùng `WHERE` với danh sách không?
3. `limit=100` bị chặn ở đâu, API hay chỉ ở form?

## 13. Lỗi hay gặp

- Đổi JSON thành object nhưng trang Next vẫn coi body là mảng.
- `OFFSET` nối từ chuỗi query.
- Admin `total` đếm cả draft còn public thì không, rồi so hai số và tưởng sai.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: `apps/api/src/projects.ts` (`listProjects`, `getProjectsCount`), `apps/api/src/require-admin.ts` (`getAdminProjects`, `getAdminProjectsCount`), `apps/api/src/routes/admin.ts` (`getProjectListSchema`, `GET /admin/projects`), `apps/api/src/routes/projects.ts` (`GET /projects`), `lib/projects.ts`, `app/projects/page.tsx`, `app/admin/projects/page.tsx`.
- Lệnh đã chạy và kết quả: `npm run typecheck` trong `apps/api` thoát 0. Sáu dòng đều published. Public không query: **200**, `limit` 20, `offset` 0, `total` 6, sáu slug. `limit=1&offset=0` là `ui-lab`. `offset=1` là `next-notes`. Cả hai `total` 6. `offset=999`: **200**, `projects` `[]`. `limit=0`, `limit=51`, `offset=-1`, `?foo=1` đều **400**. `limit=50` vẫn sáu slug. Khách admin **401**. User thường **403**. Trang `/projects` hiện card UI Lab, Next Notesss, aaaasdasd.
- Đã fix:
  - `getProjectListSchema` dùng `z.coerce.number().int()` và `.strict()`. Query số thành số. Key lạ là 400.
  - `limit=1&offset=0` và `offset=1` trả hai slug khác nhau, cùng `total` 6.
  - Mục 6 chốt. `total` là số dòng cùng bộ lọc. `projects.length` là số dòng của trang này, không vượt quá `limit`.
  - Ôn 1 chốt. Trang rỗng là 200 vì mảng rỗng không phải lỗi.
  - Ôn 2 chốt. `COUNT(*)` dùng cùng `WHERE` với danh sách.
  - Ôn 3 chốt. `limit=100` bị 400 ở `safeParse` của API.
- Chưa xong:

## 15. Ngày kế

Ngày 22: `EXPLAIN` câu danh sách và câu đếm page view. Thêm index chỉ khi plan cho thấy cần.
