# Ngày 18 — Xóa project

Ngày 16 và 17 sửa nội dung. `PATCH` vẫn chỉ đổi status. Hôm nay admin xóa một dòng `projects`. Không xóa user, session, hay `page_views`.

Bạn tự viết code. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- `DELETE /admin/projects/:slug` xóa đúng một project.
- Khách 401. User thường 403. Slug không có thì 404.
- Sau khi xóa, URL public của slug đó là 404. Dòng `page_views` của path cũ vẫn còn.

## 2. Thời lượng

6 giờ: 1 giờ đọc confirm của Ngày 14, 3 giờ route và nút, 2 giờ đếm bảng trước và sau.

## 3. Kiến thức cần có

CSRF chặn `DELETE` vì không phải GET, HEAD, OPTIONS. Thiếu header là 403 trước `requireUser`. Confirm hai bước của reset analytics: bấm một lần chỉ mở câu hỏi, bấm lần hai mới gửi request.

## 4. Bài này giải quyết gì

Xóa là mất URL. Ẩn (`status = draft`) vẫn còn dòng, admin còn thấy. Hai việc không dùng chung một nút.

`page_views` không có khóa ngoại tới `projects`. Path lưu dạng chữ, ví dụ `/projects/next-notes`. Xóa project không xóa lịch sử đếm. Dashboard có thể còn số của path đã mất. Đó là cố ý. Không `DELETE FROM page_views` trong handler này.

Không `DELETE` không có `WHERE`. Không nhận slug từ body JSON. Slug nằm trên URL, admin đã được `requireAdmin`.

UI hỏi bằng đúng câu: «Dự án biến khỏi trang public. Dòng page_views của path cũ vẫn còn trong database.» Nút thứ hai là «Xác nhận xóa». «Hủy» không gửi request.

## 5. SQL

```sql
DELETE FROM projects
WHERE slug = $1
RETURNING slug
```

`RETURNING` không có dòng thì 404. Có dòng thì 204, body rỗng.

Đếm trước và sau, cùng một slug thử:

```sql
SELECT count(*) FROM projects WHERE slug = $1;
SELECT count(*) FROM page_views WHERE path = $2;
```

`$2` là `/projects/` cộng slug. Count project từ 1 thành 0. Count page view không giảm. Nếu slug chưa từng được mở, count page view có thể là 0 cả trước và sau. Ghi cả hai số.

## Hướng dẫn làm

### Bước 1. `DELETE /admin/projects/:slug`

`requireUser`, `requireAdmin`. Không Zod body. `DELETE` SQL ở `projects.ts`. 204 hoặc 404 như mục 5.

Không thêm route xóa user.

### Bước 2. Nút trên `/admin/projects`

«Xóa» chỉ mở câu xác nhận. «Xác nhận xóa» gọi:

```ts
apiFetch(`/admin/projects/${slug}`, { method: "DELETE" });
```

204 thì bỏ dòng khỏi danh sách. 404 hiện không tìm thấy. Khác 204 thì không hiện đã xóa.

### Bước 3. Đếm và ba danh tính

Dùng một slug draft tạo ở Ngày 11 hoặc 12, không xóa `next-notes` nếu đó vẫn là bài mẫu đang public, trừ khi bạn chấp nhận mất URL đó và ghi vào mục 14.

1. Ghi hai count trước.
2. Không cookie: **401**. Hai count không đổi.
3. User thường, có CSRF: **403**. Hai count không đổi.
4. Admin, «Hủy»: hai count không đổi.
5. Admin, «Xác nhận xóa»: **204**. Count project của slug là 0. Count page view không giảm.
6. Ẩn danh mở `/projects/<slug>`: 404. List admin không còn slug.
7. `DELETE` lại cùng slug: 404.

Typecheck `apps/api` thoát 0.

## Cách đọc mục 6–9

Quy ước: [README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** xóa một dòng project. Không đụng bảng đếm.

### Task checklist — mục 6

- [x] Nói được ẩn và xóa khác nhau ở chỗ nào trong bảng `projects`.

---

## 7. Frontend (Next.js)

Hai bước. Câu xác nhận đủ ý public mất slug và page view còn.

### Task checklist — Frontend

- [x] «Hủy» không gọi API.
- [x] 204 thì dòng biến khỏi list admin.
- [x] Response không phải 204 thì không hiện đã xóa.

---

## 8. Backend (Express API)

`DELETE` có `WHERE slug`. Quyền giống route admin khác.

### Task checklist — Backend

- [x] Khách 401, user 403, slug lạ 404.
- [x] Không có câu `DELETE` nhắm `users` hay `page_views`.
- [x] Typecheck pass.

---

## 9. PostgreSQL

Không migration. Không `DROP TABLE`.

### Task checklist — PostgreSQL

- [x] Count project của slug từ 1 thành 0.
- [x] Count `page_views` của path đó không giảm.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Bảy bước mục 3 đạt.
- [x] Mục 14 ghi slug, hai count trước, hai count sau.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Vì sao xóa project không xóa `page_views`?
2. `DELETE` không có cookie dừng ở middleware nào, và status là gì?
3. Bấm «Hủy» thì count project đổi không?

## 13. Lỗi hay gặp

- `DELETE` thiếu `WHERE` nên bảng `projects` trống.
- Một nút «Xóa» gửi request ngay, không có câu xác nhận.
- Coi 403 CSRF là 403 role. Không cookie trên `DELETE` thường là 403 CSRF, vì middleware CSRF đứng trước `requireUser`.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: `apps/api/src/projects.ts` (`deleteProject`), `apps/api/src/routes/admin.ts` (`DELETE /admin/projects/:slug`), `app/admin/projects/page.tsx` (nút «Xóa»).
- Lệnh đã chạy và kết quả: `npm run typecheck` trong `apps/api` thoát 0. Lần 4 slug `zztestzz`, path `/projects/zztestzz`, draft. Trước: project 1, page view 0. «Hủy»: không có `DELETE`, slug còn. «Xác nhận xóa»: hộp đóng, list không còn slug, trang không hiện «Dự án đã được xóa». Sau: project 0, page view 0. API và trang Next **404**. `DELETE` lại **404**.
- Đã fix:
  - «Xóa» mở câu xác nhận. «Hủy» không gọi `DELETE`, slug còn. «Xác nhận xóa» mới xóa.
  - Sau 204, hộp đóng và dòng biến khỏi list.
  - Ôn 1–3 chốt. `DELETE` không cookie dừng ở middleware CSRF, status **403**.
  - Mục 6 chốt. Ẩn còn dòng, `status = draft`, admin vẫn thấy. Xóa mất dòng khỏi `projects`.
- Chưa xong:

## 15. Ngày kế

Ngày 19: cột thứ tự. Danh sách public xếp theo cột đó, rồi tới `id`.
