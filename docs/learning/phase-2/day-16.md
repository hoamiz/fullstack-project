# Ngày 16 — API sửa nội dung project

Phase 1 đã có `POST /admin/projects` và `PATCH /admin/projects/:slug` chỉ đổi `status`. `description` đang tối đa 5000 ký tự. `summary`, `stack`, `year` do API tự điền lúc tạo, form không sửa được. Hôm nay admin sửa năm field đó. Chưa có form. Form là Ngày 17. Chưa xóa. Chưa đổi thứ tự.

Bạn tự viết code. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- Admin sửa `title`, `summary`, `description`, `stack`, `year` của một slug đã có.
- `description` dài tới 20000 ký tự. Slug và `status` không đổi bởi route này.
- Khách 401. User thường 403. Slug không có thì 404. Body lạ thì 400.

## 2. Thời lượng

6 giờ: 1 giờ đọc route đang có, 3 giờ Zod và `UPDATE`, 2 giờ curl với cookie admin.

## 3. Kiến thức cần có

`updateProject` trong `apps/api/src/projects.ts` chỉ `SET status`. `statusSchema` trong `apps/api/src/routes/admin.ts` là `.strict()` và chỉ nhận `status`. Nút «Xuất bản» / «Ẩn» của Ngày 12 gửi đúng body đó. Route mới không được làm nút đó thành 400.

CSRF Ngày 4 chạy trước router. `requireUser` rồi `requireAdmin` Ngày 7. Unique slug Ngày 11.

## 4. Bài này giải quyết gì

Một `PATCH` vừa đổi status vừa đổi title thì nút publish và form sửa dễ đè lên nhau. Giữ `PATCH /admin/projects/:slug` chỉ cho status. Thêm `PUT /admin/projects/:slug` chỉ cho nội dung.

Slug là danh tính của URL public và của path trong `page_views`. Đổi slug làm URL cũ thành 404 và làm số đếm của path cũ không đi theo project. Hôm nay không nhận `slug` trong body. `.strict()` để field `slug` hoặc `status` bị 400, không im lặng bỏ qua.

`RETURNING` không có dòng thì slug không có trong bảng. Admin nhận 404 `{ "error": "Không tìm thấy project" }`. Public vẫn 404 cho draft. Sửa nội dung draft không làm draft xuất hiện trên `GET /projects`.

`summary` không còn bị cắt 160 ký tự ở route sửa. Người viết đặt summary. Route tạo của Ngày 11 giữ cách cắt cũ cho đến Ngày 17.

## 5. SQL sửa nội dung

```sql
UPDATE projects
SET title = $2,
    summary = $3,
    description = $4,
    stack = $5,
    year = $6
WHERE slug = $1
RETURNING slug, title, summary, description, stack, year, status
```

Không có `status` trong `SET`. Không có `slug` trong `SET`.

## Hướng dẫn làm

### Bước 1. Zod

Schema mới, `.strict()`:

- `title`: trim, 1 đến 120 ký tự.
- `summary`: trim, 1 đến 300 ký tự.
- `description`: trim, 1 đến 20000 ký tự.
- `stack`: mảng chuỗi, tối đa 12 phần tử, mỗi phần tử trim, 1 đến 40 ký tự.
- `year`: số nguyên từ 1990 đến 2100.

Thiếu một field thì 400. `projectSchema` của `POST` tạo mới vẫn max description 5000. Đừng nâng giới hạn tạo mới hôm nay.

### Bước 2. Hàm trong `projects.ts`

Viết hàm riêng, ví dụ `updateProjectContent`. Đừng sửa chữ ký `updateProject(slug, status)`. `PUT` gọi hàm mới. `PATCH` status gọi hàm cũ.

### Bước 3. `PUT /admin/projects/:slug`

`requireUser`, `requireAdmin`, rồi `safeParse`. Thất bại thì 400. Thành công thì `UPDATE`. Không có dòng trả về thì 404. Có dòng thì 200 và JSON `RETURNING`.

### Bước 4. Curl

Mỗi `PUT` cần cookie và header `X-CSRF-Token`.

1. Không cookie: **401**. Một cột, ví dụ `title`, không đổi.
2. User thường, header CSRF đúng: **403** «Không đủ quyền». Cột không đổi.
3. User thường, không header: **403** câu CSRF, không phải câu role.
4. Admin, slug có thật, body đủ năm field: **200**. `SELECT` năm cột khớp body. `status` và `slug` giữ nguyên.
5. Admin, description dài hơn 5000 và không quá 20000: **200**.
6. Admin, body có thêm `status` hoặc `slug`: **400**. Bảng không đổi.
7. Admin, slug không có: **404**.
8. Slug đang draft vừa sửa: `GET /projects` public vẫn không có slug đó.

Typecheck `apps/api` thoát 0. Mục 14 ghi slug đã sửa và một câu title trước / sau.

## Cách đọc mục 6–9

Quy ước: [README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** giữ route đổi status. Thêm route nội dung.

### Task checklist — mục 6

- [x] Nói được vì sao slug không nằm trong body sửa.

---

## 7. Frontend (Next.js)

Chưa sửa form. Nút publish vẫn gửi `{ "status" }` tới `PATCH`.

### Task checklist — Frontend

- [x] Không thêm form sửa hôm nay.
- [x] Nút «Xuất bản» và «Ẩn» vẫn 200.

---

## 8. Backend (Express API)

`PUT` qua `requireAdmin`. Hàm status không bị đổi chữ ký.

### Task checklist — Backend

- [x] Khách 401, user 403, slug lạ 404, body có `slug` thì 400.
- [x] Admin sửa draft không làm public thấy slug đó.
- [x] Typecheck pass.

---

## 9. PostgreSQL

Không migration. Không `DROP`.

### Task checklist — PostgreSQL

- [x] Sau 200, năm cột khớp body. `status` và `slug` không đổi.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Tám bước mục «Curl» đạt.
- [x] Mục 14 ghi slug và title trước / sau.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Vì sao không nhét title vào `PATCH` đang dùng cho status?
2. Sửa description của draft có làm `GET /projects` trả slug đó không?
3. Body có `slug` mới thì status HTTP là gì, và bảng có đổi không?

## 13. Lỗi hay gặp

- Sửa `statusSchema` thành nhận title, rồi nút «Ẩn» gửi mỗi status bị 400 vì thiếu field.
- `UPDATE` không có `WHERE slug = $1` nên mọi dòng đổi theo.
- Quên `.strict()`, body nhét `status: "published"` và draft lọt ra public.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: `apps/api/src/routes/admin.ts` (`updateProjectSchema`, `PUT /admin/projects/:slug`), `apps/api/src/projects.ts` (`updateProjectContent`). `updateProject(slug, status)` và `statusSchema` giữ nguyên. `POST` tạo mới vẫn description tối đa 5000. Form admin không thêm ô sửa.
- Lệnh đã chạy và kết quả: `npm run typecheck` trong `apps/api` thoát 0. HTTP trên `api-sketch` (draft), rồi `PUT` lại đúng nội dung cũ.
  - Không cookie: **403** «CSRF token không hợp lệ». Không tới `requireUser`, nên không phải 401. Đúng thứ tự middleware Ngày 4. Không sửa CSRF.
  - User thường, không header: **403** câu CSRF. Có header: **403** «Không đủ quyền».
  - Body thêm `slug` hoặc `status`: **400** «Invalid request body». Bảng không đổi. `.strict()` trả về trước đoạn `if (status !== undefined)`.
  - Slug `khong-co-slug-day16`: **404**.
  - Description 5001 ký tự: **200**. `slug` vẫn `api-sketch`, `status` vẫn `draft`. Title lúc 200 là title cũ thêm ` [d16]`. Summary «Tom tat ngay 16», stack `node`, year 1991. `GET /projects` không có slug này.
  - `PATCH` body `{ "status": "draft" }`: **200**.
  - `year` 2101 và description 20001: **400**.
- Lần 2, 2026-11-27: **Đạt.** `npm run typecheck` trong `apps/api` thoát 0. Trên `api-sketch` (draft, year đang 2026): `year` 1989, 2000.5 và 2101 đều **400**, cột year vẫn 2026. `year` 1990 **200**, cột thành 1990, `status` vẫn draft, `slug` vẫn `api-sketch`. `PUT` lại year 2026, đối chiếu title và status khớp bản trước.
- Chưa xong:

## 15. Ngày kế

Ngày 17: form admin sửa năm field. Public tải lại thì thấy nội dung mới.
