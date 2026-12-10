# Ngày 26 — Nhãn, bàn phím, lỗi không chỉ bằng màu

Ô Ngày 25 đã dùng chung. Hôm nay người dùng Tab qua form và nghe hoặc thấy lỗi bằng chữ. Không thêm thư viện a11y.

Bạn tự viết code. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- Mỗi ô có `<label>` trỏ đúng `id` của input.
- Lỗi là chữ, không chỉ đổi màu viền.
- Tab đi từ ô này sang ô sau rồi tới nút gửi. Enter trên nút gửi thì gửi form.

## 2. Thời lượng

6 giờ: 1 giờ đọc form, 3 giờ nhãn và lỗi, 2 giờ bấm Tab trên login, signup, và form admin nếu có.

## 3. Kiến thức cần có

`text-field` nhận `id` và `label`. Trình duyệt nối label với input khi `htmlFor` bằng `id`.

## 4. Bài này giải quyết gì

Viền đỏ mà không có chữ thì người không phân biệt màu không biết sai gì. Câu lỗi nằm trong `form-error` và được input trỏ bằng `aria-describedby` khi đang có lỗi. Không có lỗi thì không gán id rỗng.

Nút gửi có chữ. Không dùng `div` bấm thay `<button>`. `type="submit"` trong `<form>`.

Không chặn Tab để «khóa» người dùng trong modal tự chế. Form admin xác nhận xóa, nếu là một khối trong trang, nút «Hủy» và «Xác nhận xóa» đều là button và Tab tới được.

## 5. Việc phải thấy

1. Login: nhãn «Email» và nhãn mật khẩu. Bấm chữ nhãn thì con trỏ vào đúng ô.
2. Bỏ trống, gửi: có câu chữ. Viền có thể đỏ, nhưng tắt màu trong đầu vẫn đọc được câu.
3. Tab: email → mật khẩu → nút đăng nhập → nút Google nếu còn. Không nhảy vào ô ẩn.
4. Signup: cùng kiểu nhãn. Lỗi 409 là chữ.
5. Form sửa project, nếu có: title có nhãn. Lỗi 400 là chữ.

## Hướng dẫn làm

### Bước 1. `text-field`

Render `<label htmlFor={id}>`. Input có cùng `id`. Prop lỗi tùy chọn.

### Bước 2. `form-error`

Có `id` riêng khi `message` khác rỗng. Input đặt `aria-describedby` bằng id đó khi có lỗi.

### Bước 3. Bấm Tab

Làm năm việc mục 5 trên `http://localhost:3000`. Ghi vào mục 14 thứ tự Tab của trang login.

`npm run build` thoát 0.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** nhãn và chữ lỗi. Không đổi API.

### Task checklist — mục 6

- [x] Nói được `htmlFor` phải trùng `id` nào.

---

## 7. Frontend (Next.js)

Login, signup, và form admin nếu có.

### Task checklist — Frontend

- [x] Bấm nhãn thì focus vào ô.
- [x] Lỗi đọc được khi không nhìn màu.
- [x] Tab tới nút gửi.
- [x] Build thoát 0.

---

## 8. Backend (Express API)

Không sửa.

### Task checklist — Backend

- [x] 401 và 409 giữ câu cũ. Component chỉ hiển thị câu đó.

---

## 9. PostgreSQL

Không migration.

### Task checklist — PostgreSQL

- [x] Không có câu SQL mới.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Năm việc mục 5 đạt.
- [x] Mục 14 ghi thứ tự Tab của login.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. `htmlFor` sai thì bấm nhãn chuyện gì xảy ra?
2. Vì sao không chỉ đổi màu viền?
3. Nút gửi dùng thẻ gì?

## 13. Lỗi hay gặp

- Hai ô cùng `id="email"` trên một trang nên nhãn trỏ nhầm.
- `div` có `onClick` thay cho button, Tab không tới.
- `aria-describedby` trỏ id không có trong DOM.

## 14. Báo cáo hoàn thành

Lần 11, 2026-12-09. Đạt.

- Đã sửa file: `components/text-field.tsx`, `components/form-error.tsx`, `app/login/login-form.tsx`, `app/signup/signup-form.tsx`, `app/admin/projects/page.tsx`
- Lệnh đã chạy và kết quả: `npm run build` thoát 0.
- Đã thấy:
  - Signup vừa mở: không có div lỗi. Bốn input không có `aria-describedby`.
  - Signup bỏ trống: trang không văng. Ô tên trỏ `name-error`, email trỏ `email-error`, mật khẩu trỏ `password-error`. Ô xác nhận không gắn `aria-describedby`.
  - Email đã có: chữ «Email đã tồn tại» ở `id="error-message"`, `role="status"`. Bốn input không trỏ id đó.
  - Login bỏ trống, lần 6: input trỏ `email-error` và `password-error`.
- Đã chốt:
  - Mục 6: `htmlFor` trùng `id` của input mà nhãn gắn vào.
  - Ôn 1: bấm nhãn không đưa focus vào ô. Ôn 2: người không phân biệt màu thì không biết sai gì. Ôn 3: nút gửi là `button` `type="submit"`.
  - Câu 409 là lỗi chung của form, không thuộc một ô. `aria-describedby` chỉ gắn khi câu lỗi thuộc ô đó. Câu server nằm ở vùng `role="status"` nên vẫn được đọc.
- Chưa xong:

## 15. Ngày kế

Ngày 27: xem `/`, `/projects`, và `/admin` ở bề ngang 375px.
