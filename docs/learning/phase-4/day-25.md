# Ngày 25 — Ô nhập dùng chung

Trang đăng nhập, trang đăng ký và form sửa project đang viết ô nhập và câu lỗi riêng từng chỗ, dù cách làm giống nhau. Hôm nay tạo component dùng chung để các form cùng sử dụng. API không đổi. Không cài thư viện component.

Phase 3 đã đạt.

Bạn tự viết code. Cursor giải thích và review. Cursor không viết hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- Tạo một component ô chữ và một component câu lỗi. Trang đăng nhập và trang đăng ký dùng cả hai.
- Form sửa project đã có từ Ngày 17. Ô title và ô summary dùng component ô chữ đó.
- Đăng nhập và đăng ký vẫn trả đúng HTTP status và đúng câu lỗi như trước.

## 2. Thời lượng

6 giờ. Một giờ tìm chỗ đang viết lặp. Ba giờ rưỡi tách thành component. Một giờ rưỡi bấm lại đăng nhập và đăng ký.

## 3. Kiến thức cần có

Form đăng nhập lưu chữ đang gõ trong `state`. `state` là chỗ React giữ dữ liệu hiện tại của form. Mỗi lần gõ, `onChange` chạy. `onChange` là hàm được gọi khi nội dung ô thay đổi.

Khi bấm gửi, form cha gọi `apiFetch`. `apiFetch` tự gửi CSRF. CSRF là mã kèm request ghi dữ liệu, để API biết request đến từ trang của mình.

Component có `onChange` thì phải chạy trên trình duyệt, vì nó xử lý lúc người dùng gõ. File đó cần dòng `"use client"`.

## 4. Bài này giải quyết gì

Ba chỗ đang copy khối `<input>`. Sửa một chỗ dễ quên hai chỗ kia. Component dùng chung là một phần giao diện viết một lần, nhiều form dùng lại.

Ô chữ nhận `id`, `label`, `type`, `value` và `onChange`. Đây là props: dữ liệu hoặc hàm mà form cha truyền xuống. Hộp lỗi nhận `message`. `message` rỗng thì không hiện hộp lỗi.

Ô chỉ nhận chữ và hiện chữ. Ô không gọi `apiFetch` và không biết URL của API. Form cha mới gửi dữ liệu lên API.

Không đổi dạng JSON mà API đang trả. Không thêm prop cho việc chưa có chỗ dùng.

## 5. Chỗ dùng

- `app/login/login-form.tsx`: email và mật khẩu.
- `app/signup/signup-form.tsx`: các ô chữ đang có.
- Form sửa project: title và summary.

Nút gửi ở lại trong từng form. Ngày 26 mới làm nhãn, phím Tab, và câu lỗi đọc được khi không nhìn màu.

## Hướng dẫn làm

### Bước 1. Hai file

Tạo `components/text-field.tsx` và `components/form-error.tsx`. File nào xử lý lúc người dùng gõ thì có `"use client"`.

### Bước 2. Đổi form

Xóa các ô `<input>` đang viết riêng. Giữ `onSubmit`. Giữ `apiFetch`. Giữ cách xử lý 401, 409 và 429. Ba số đó là HTTP status: 401 là đăng nhập sai, 409 là email đã có, 429 là gửi quá nhiều lần. Không đổi câu thông báo đang hiện.

### Bước 3. Bấm lại

1. Đăng nhập sai mật khẩu: vẫn câu 401 như trước. Không vào `/account`.
2. Đăng nhập đúng: vào `/account`.
3. Đăng ký email mới: thành công như Ngày 3. Email đã có: 409, không thêm user. Đếm `users` trước và sau.
4. Để trống ô bắt buộc. Kiểm tra và ghi lại: form chặn trên trình duyệt, không gửi request, hay form vẫn gửi và API trả 400.

Root không có script typecheck riêng. `npm run build` thoát 0.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** component chỉ vẽ ô và câu lỗi. Form cha giữ việc gọi API.

### Task checklist — mục 6

- [x] Chỉ sửa file component và các form đã nối. Không sửa file API.

---

## 7. Frontend (Next.js)

Đăng nhập và đăng ký dùng chung ô.

### Task checklist — Frontend

- [x] Hai form không còn khối `<input>` copy riêng cho email.
- [x] Câu lỗi rỗng thì không hiện hộp lỗi.
- [x] `npm run build` thoát 0.

---

## 8. Backend (Express API)

Không sửa route.

### Task checklist — Backend

- [x] `POST /auth/login` và `POST /auth/register` giữ nguyên status đã có.

---

## 9. PostgreSQL

Không thêm migration.

### Task checklist — PostgreSQL

- [x] Đăng ký trùng email không tăng `users`.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Bốn lần bấm ở bước 3 đều đạt.
- [x] Mục 14 ghi tên file component và kết quả 401, 409.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Vì sao ô nhập không gọi `apiFetch`?
2. Sau khi tách ô, form cha còn làm việc gì?
3. Đổi component có được đổi câu 401 không?

## 13. Lỗi hay gặp

- Component tự `fetch` rồi quên CSRF. API từ chối request ghi dữ liệu.
- Nhét nút Google vào component ô chữ. Nút đó không phải ô nhập.
- Sửa giao diện rồi bỏ `onChange`. Form gửi chữ cũ trong `state`, không phải chữ vừa gõ.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: `components/text-field.tsx`, `components/form-error.tsx`, `app/login/login-form.tsx`, `app/signup/signup-form.tsx`, `app/admin/projects/page.tsx`.
- Lệnh đã chạy và kết quả: `npm run build` thoát 0. Ô trống trên `/login`: không gọi `/auth/login`, câu «Email hoặc mật khẩu không hợp lệ», vẫn ở `/login`. Sai mật khẩu: câu «Email hoặc mật khẩu không đúng», không vào `/account`. Đăng nhập đúng: vào `/account`. `users` trước đăng ký là 23. Email mới `day25.review.1@example.com` thành công, về `/login`, `users` 24. Đăng ký lại cùng email: câu «Email đã tồn tại», `users` vẫn 24. Ô trống trên `/signup` không gọi `/auth/register`.
- Đã fix:
  - Ô chữ và hộp lỗi dùng chung. Form cha giữ `apiFetch`.
  - Title và summary của form sửa project dùng `TextField`.
  - Ôn 1 chốt. Ô không gọi API. Form cha gọi `apiFetch` lúc submit. Mỗi form một URL khác.
  - Ôn 2 chốt. Form cha giữ kiểm tra và việc gọi API.
  - Ôn 3 chốt. Đổi component không đổi câu 401.
- Chưa xong:

## 15. Ngày kế

Ngày 26: mỗi ô có nhãn. Lỗi không chỉ bằng màu. Bấm Tab tới được nút gửi.
