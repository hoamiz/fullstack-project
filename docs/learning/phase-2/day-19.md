# Ngày 19 — Thứ tự project

Danh sách public đang `ORDER BY id`. Project tạo sau luôn đứng cuối. Hôm nay admin đặt thứ tự mà không đổi slug và không đổi `id`.

Bạn tự viết code. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- Cột `sort_order` trên `projects`. Dòng cũ giữ đúng thứ tự đang có, vì `sort_order` được gán bằng `id`.
- Admin đổi chỗ hai project. Public và list admin xếp giống nhau: `sort_order`, rồi `id`.
- Khách không gọi được route đổi chỗ.

## 2. Thời lượng

6 giờ: 1 giờ migration, 3 giờ đổi chỗ trong một transaction, 2 giờ nhìn thứ tự trên trang public.

## 3. Kiến thức cần có

`listProjects` trong `apps/api/src/projects.ts` đang `ORDER BY id`. Reset analytics Ngày 14 đã dùng `pool.connect()`, `BEGIN`, `COMMIT`, `ROLLBACK`, `release()`. Không nhét hai lệnh `UPDATE` vào một `pool.query`.

Migration chạy bằng `npm run db:migrate`. Không `db:setup`. Không `DROP`.

## 4. Bài này giải quyết gì

`id` tăng khi tạo và không nên bị sửa để xếp bài. Một cột số riêng thì hai dòng có thể đổi chỗ bằng cách đổi hai số.

Số không cần unique. Hai dòng cùng `sort_order` thì `id` nhỏ hơn đứng trước. Vì vậy không cần khóa unique cho cột mới.

Đổi chỗ là hai lần ghi. Một lần thành và một lần lỗi thì thứ tự dở dang. Hai `UPDATE` nằm trong một transaction. Lỗi thì `ROLLBACK`.

Project tạo mới sau migration phải có `sort_order` bằng `id` vừa sinh, không để 0. Để 0 thì bài mới nhảy lên đầu.

Không làm kéo thả. Một nút «Lên» là đủ. Project đang đứng đầu thì nút không gửi, hoặc API trả 200 và bảng không đổi.

## 5. SQL

Migration `apps/api/db/migrations/006_add_project_sort_order.sql`:

```sql
ALTER TABLE projects
  ADD COLUMN sort_order integer;

UPDATE projects
SET sort_order = id;

ALTER TABLE projects
  ALTER COLUMN sort_order SET NOT NULL;
```

Đổi chỗ, trong một transaction, `a` và `b` là hai id:

```sql
UPDATE projects SET sort_order = $2 WHERE id = $1;
UPDATE projects SET sort_order = $4 WHERE id = $3;
```

`$2` là `sort_order` cũ của `b`. `$4` là `sort_order` cũ của `a`.

Đọc danh sách:

```sql
ORDER BY sort_order, id
```

Public vẫn `WHERE status = 'published'`. Admin không lọc published.

## Hướng dẫn làm

### Bước 1. Migration

Viết file SQL mục 5. Chạy `npm run db:migrate` trên database bạn đang dùng. Mục 14 ghi tên file đã chạy.

`SELECT slug, sort_order, id FROM projects ORDER BY sort_order, id` phải ra cùng thứ tự với `ORDER BY id` lúc trước.

### Bước 2. API

`POST /admin/projects/:slug/move` với body `{ "direction": "up" }`, `.strict()`.

Handler: `requireUser`, `requireAdmin`. Tìm project theo slug. Không có thì 404. Tìm người đứng ngay trước: `sort_order` nhỏ hơn, hoặc bằng và `id` nhỏ hơn, lấy một dòng `ORDER BY sort_order DESC, id DESC`. Không có người trước thì 200 và không ghi. Có thì đổi hai `sort_order` trong một transaction.

`listProjects` và list admin dùng `ORDER BY sort_order, id`.

`createProject`: sau khi có `id`, gán `sort_order = id` nếu cột vừa insert còn để trống. Một project mới không được `sort_order` 0 trong khi các bài cũ mang số `id` lớn.

### Bước 3. Nút «Lên»

Trên list admin, nút «Lên» gọi `POST /admin/projects/${slug}/move` với `{ "direction": "up" }`. 200 thì tải lại list. Dòng đầu không cần nút, hoặc bấm rồi thứ tự không đổi.

### Bước 4. Nhìn thứ tự

Chọn hai project published đang đứng kế nhau. Ghi slug trên và slug dưới. Bấm «Lên» ở slug dưới.

1. List admin: hai slug đổi chỗ.
2. Ẩn danh tải lại `/projects`: cùng thứ tự đó, chỉ gồm published. Draft không chen vào public.
3. Khách gọi `POST .../move` không cookie: 401 hoặc 403 CSRF. Ghi đúng câu bạn nhận. `sort_order` không đổi.
4. User thường, CSRF đúng: 403 «Không đủ quyền». `sort_order` không đổi.
5. Tạo một project mới. `sort_order` của nó bằng `id`, không phải 0.

Typecheck `apps/api` thoát 0.

## Cách đọc mục 6–9

Quy ước: [README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** thứ tự là cột mới, không sửa `id`.

### Task checklist — mục 6

- [x] Nói được vì sao hai `UPDATE` cần một transaction.

---

## 7. Frontend (Next.js)

Nút «Lên» trên list admin. Public chỉ việc tải lại.

### Task checklist — Frontend

- [x] Bấm «Lên» một project published thì `/projects` đổi thứ tự sau khi tải lại.
- [x] Draft không xuất hiện trên `/projects` chỉ vì nó có `sort_order`.

---

## 8. Backend (Express API)

Đổi chỗ qua `requireAdmin`. List public và list admin cùng kiểu `ORDER BY`.

### Task checklist — Backend

- [x] Không có người đứng trước thì không ghi.
- [x] Khách không đổi được `sort_order`. User thường 403.
- [x] Typecheck pass.

---

## 9. PostgreSQL

Một migration. Dòng cũ `sort_order = id`.

### Task checklist — PostgreSQL

- [x] `npm run db:migrate` đã áp dụng `006_add_project_sort_order.sql`.
- [x] Sau «Lên», hai giá trị `sort_order` đã đổi cho nhau.
- [x] Project mới có `sort_order` bằng `id`.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Năm bước mục 4 đạt.
- [x] Mục 14 ghi hai slug và `sort_order` trước / sau.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Vì sao không `UPDATE` cột `id` để đưa project lên đầu?
2. Hai dòng cùng `sort_order` thì dòng nào đứng trước?
3. Transaction lỗi giữa hai `UPDATE` thì thứ tự còn dở không?

## 13. Lỗi hay gặp

- Quên `UPDATE projects SET sort_order = id` trong migration, rồi `SET NOT NULL` thất bại vì cột đang NULL.
- Project mới để `sort_order` 0 nên nhảy lên đầu danh sách.
- Hai `UPDATE` trong một `pool.query` và Postgres báo không nhét nhiều lệnh vào prepared statement.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: `apps/api/db/migrations/006_add_project_sort_order.sql`, `apps/api/src/projects.ts` (`listProjects`, `createProject`, `updateProjectSortOrder`), `apps/api/src/routes/admin.ts` (`POST /admin/projects/:slug/move`), `apps/api/src/require-admin.ts` (`getAdminProject`), `app/admin/projects/page.tsx` (nút «Lên»).
- Lệnh đã chạy và kết quả: `npm run typecheck` trong `apps/api` thoát 0. Trước: `ui-lab` 1, `next-notes` 2, `asdasdsad` 3, `api-sketch` 13, published; `azxx` 34 và `zxzxc` 35, draft. Public: `ui-lab`, `next-notes`, `asdasdsad`, `api-sketch`. Khách «Lên» **403** CSRF. User thường **403** «Không đủ quyền». «Lên» ở `ui-lab`: **200**, số không đổi. «Lên» ở `next-notes`: `next-notes` 2→1, `ui-lab` 1→2. Public thành `next-notes`, `ui-lab`, `asdasdsad`, `api-sketch`. Đã trả hai số về 1 và 2. Tạo `day19-rev`: **201**, `id` 36, `sort_order` 36, draft. Public không có slug đó. Đã xóa, count 0. Bảng còn lại đúng như trước.
- Đã fix:
  - `listProjects` và `getAdminProjects` xếp `ORDER BY sort_order, id` và `SELECT id`.
  - Hai `UPDATE` dùng `$1`, `$2` trên `pool.connect()`, có `BEGIN`, `COMMIT`, `ROLLBACK`, `release()`.
  - «Lên» ở project số nhỏ nhất không ghi. «Lên» ở project kế đổi số và `/projects` đổi thứ tự.
  - `createProject` ghi `sort_order` trong `INSERT`, rồi `UPDATE sort_order = id` trước `COMMIT`. `day19-rev` có `sort_order` bằng `id`.
  - Mục 6 chốt. Hai `UPDATE` nằm trong một transaction: lỗi thì `ROLLBACK` cả hai.
  - Ôn 1 chốt. `id` tăng khi thêm dòng, không sửa `id` để đổi chỗ.
  - Ôn 2 chốt. Cùng `sort_order` thì `id` nhỏ hơn đứng trước.
  - Ôn 3 chốt. `ROLLBACK` đưa hai số về như trước, 1 và 2.
- Chưa xong:

## 15. Ngày kế

Ngày 20: đối chiếu Phase 2. Không thêm route mới trong ngày đó.
