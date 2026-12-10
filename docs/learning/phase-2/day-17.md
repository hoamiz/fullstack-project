# Ngày 17 — Form sửa nội dung

Ngày 16 đã có `PUT /admin/projects/:slug`. `PATCH` status giữ nguyên. `GET /admin/projects` đang map ra slug, title, status dù câu `SELECT` đã lấy thêm summary, description, stack, year. Hôm nay là form. Chưa xóa. Chưa đổi thứ tự.

Bạn tự viết code. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- Admin sửa title, summary, description, stack, year trên `/admin/projects`.
- Trang public, sau khi tải lại, hiện nội dung mới nếu project đang published.
- Response không phải 200 thì không hiện câu đã lưu.

## 2. Thời lượng

6 giờ: 1 giờ đọc list admin, 3,5 giờ form, 1,5 giờ kiểm tra trên trình duyệt.

## 3. Kiến thức cần có

`apiFetch` gửi cookie và `X-CSRF-Token`. Trang admin là Client Component. 401 về `/login`. 403 hiện «Không đủ quyền». `getProjects` public đã `cache: "no-store"`.

## 4. Bài này giải quyết gì

Form cần giá trị hiện tại. List admin phải trả summary, description, stack, year. Đừng gọi `GET /projects` để lấy draft, và đừng thêm `?include=draft` lên route public.

Ô description cho phép tới 20000 ký tự, khớp Zod Ngày 16. Ô summary là field riêng. Không còn giả định summary luôn là 160 ký tự đầu của description.

Stack là vài chuỗi ngắn, cách nhau bởi dấu phẩy khi gõ. Lúc gửi thì `split`, `trim`, bỏ chuỗi rỗng, thành mảng. Year là số.

Nút «Xuất bản» và «Ẩn» không gửi năm field nội dung. Hai việc ở hai request.

Tắt API thì form hiện lỗi. Không ghi đè state «đã lưu» khi `apiFetch` ném lỗi mạng.

## 5. Bốn bước trên trình duyệt

1. Admin mở một project published, đổi title và summary, bấm lưu. Response 200.
2. Cửa sổ ẩn danh tải lại `/projects`: card hiện summary mới. Mở `/projects/<slug>`: title và description mới.
3. Admin sửa một draft. Ẩn danh tải lại `/projects` và URL chi tiết: vẫn không thấy, chi tiết 404.
4. Gõ description quá 20000 ký tự, hoặc bỏ trống title: 400, bảng không đổi, form không báo đã lưu.

User thường mở `/admin/projects`: «Không đủ quyền», không có form đang dùng được.

## Hướng dẫn làm

### Bước 1. JSON của `GET /admin/projects`

Mỗi project trong JSON có slug, title, summary, description, stack, year, status. Câu `SELECT` đã có các cột. Chỗ `.map` đang bỏ bớt. Không đổi filter public.

### Bước 2. Form

Trên mỗi dòng, hoặc một form hiện khi bấm «Sửa», có title, summary, description, stack, year. Submit:

```ts
apiFetch(`/admin/projects/${slug}`, {
  method: "PUT",
  body: JSON.stringify({ title, summary, description, stack, year }),
});
```

200 thì cập nhật dòng trong danh sách. 400 hiện lỗi. 404 hiện không tìm thấy. Không gửi `slug` hay `status` trong body.

### Bước 3. Bốn bước và user thường

Chạy fe và api. Làm đủ bốn bước mục 5. User thường mở `/admin/projects`. Ghi slug vào mục 14.

Typecheck `apps/api` thoát 0.

## Cách đọc mục 6–9

Quy ước: [README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** form chỉ gọi `PUT` nội dung. Nút status vẫn gọi `PATCH`.

### Task checklist — mục 6

- [x] Tự nói body `PUT` có những field nào và không có field nào.

---

## 7. Frontend (Next.js)

`app/admin/projects`. 401 về `/login`. 403 không hiện form dùng được.

### Task checklist — Frontend

- [x] Published sửa xong, ẩn danh tải lại thấy title và summary mới.
- [x] Draft sửa xong vẫn 404 ở public.
- [x] 400 hoặc lỗi mạng không hiện đã lưu.
- [x] User thường không sửa được.

---

## 8. Backend (Express API)

Chỉ nới JSON của list admin nếu Ngày 16 chưa trả đủ field.

### Task checklist — Backend

- [x] `GET /admin/projects` có summary, description, stack, year, status.
- [x] `GET /projects` public vẫn không có draft.
- [x] Typecheck pass.

---

## 9. PostgreSQL

Không migration.

### Task checklist — PostgreSQL

- [x] Sau khi lưu, `SELECT` title và summary khớp ô đã gõ.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Bốn bước mục 5 đạt.
- [x] Mục 14 ghi slug và câu summary mới.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Vì sao form không lấy dữ liệu từ `GET /projects`?
2. Nút «Ẩn» gửi method nào, và body có description không?
3. Lưu description của draft rồi mở URL public thì status HTTP là gì?

## 13. Lỗi hay gặp

- `.map` vẫn bỏ description nên ô sửa mở ra trống và `PUT` ghi đè description thành chuỗi rỗng.
- Form tự `fetch` và quên CSRF. Dùng `apiFetch`.
- Gửi `stack` là một chuỗi thay vì mảng, Zod trả 400.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: `app/admin/projects/page.tsx` (form Sửa, `PUT` năm field). `apps/api/src/routes/admin.ts` (`.map` trả summary, description, stack, year, status). `PATCH` status vẫn chỉ gửi `{ "status" }`.
- Lệnh đã chạy và kết quả: `npm run typecheck` trong `apps/api` thoát 0. Trình duyệt admin, slug `ui-lab` (published): title «UI Lab d17», summary «Summary ngay 17 da luu», 200. `/projects` hiện card đó. `/projects/ui-lab` hiện title mới, description và stack cũ. Title trống và description 20001 ký tự: **400** «Bad Request», form không đóng, không có câu đã lưu, `description` vẫn dài 127. Draft `api-sketch` summary «Summary draft ngay 17»: lưu xong, `GET /projects` không có slug, `GET /projects/api-sketch` **404**, trang Next **404**. User thường `GET /admin/projects` **403** «Không đủ quyền». Sau review đã trả `ui-lab` và `api-sketch` về nội dung trước khi sửa.
- Đã fix:
  - Lỗi mạng: `catch` gán «Lỗi khi sửa dự án» trong khung trắng. Nút vẫn «Lưu». Không có «Dự án đã được lưu». Danh sách không nhận title chưa gửi.
  - Stack: dấu phẩy cuối không gửi chuỗi rỗng. Lần 2 body là `["Alpha","Beta"]`.
  - Ôn 2: nút «Ẩn» là `PATCH`, body có `status`, không có description.
  - Ôn 3: URL public của draft sau khi lưu description là 404.
  - Ôn 1: form không lấy `GET /projects` vì route đó không trả draft.
  - 400 lần 4: title trống hiện «Bad Request» trong khung, nút vẫn «Lưu», không có «Dự án đã được lưu». Danh sách vẫn «UI Lab». Mở lại form không còn câu lỗi.
- Chưa xong:

## 15. Ngày kế

Ngày 18: xóa project. Trang public mất slug. `page_views` của path cũ vẫn còn.
