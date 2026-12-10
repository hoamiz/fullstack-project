# Ngày 29 — Rà CSRF, cookie, và hash

Phase 4 phải đạt trước. Hôm nay không thêm tính năng. Việc là gọi lại các cửa đã có và ghi status thật.

Bạn chỉ sửa khi một dòng trong bảng trả sai. Cursor không điền tính năng hộ.

## 1. Mục tiêu

- POST thiếu CSRF là 403, câu CSRF.
- `sid` HttpOnly. `csrf` không HttpOnly.
- JSON login, `/auth/me`, và list project không có `password_hash`.

## 2. Thời lượng

6 giờ: 1 giờ đọc `server.ts`, 4 giờ gọi request, 1 giờ ghi báo cáo.

## 3. Kiến thức cần có

Middleware CSRF đứng trước router. Login sai là một câu 401. Rate limit login là 5 lần trong 15 phút, lần sau 429.

## 4. Bài này giải quyết gì

Code có chữ `httpOnly: true` chưa đủ. Cần thấy cookie trong phản hồi hoặc trong trình duyệt. Mục 14 không dán giá trị `sid`, không dán hash, không dán `DATABASE_URL`.

## 5. Bảng cần ghi

| Việc | Kỳ vọng |
| --- | --- |
| `POST /auth/login` không cookie | 403 câu CSRF |
| `POST /auth/login` sai mật khẩu, đủ CSRF | 401 một câu. Body không có `password_hash` |
| `GET /auth/me` khi đã login | 200, có `role`, không có hash |
| Cookie `sid` | HttpOnly |
| Cookie `csrf` | không HttpOnly |
| User thường `DELETE` hoặc `PUT` admin, đủ CSRF | 403 câu quyền |
| Sai mật khẩu đủ 6 lần | lần trong hạn là 429 |

Dừng rate limit khi đã thấy một 429. Không vòng lặp tiếp.

## Hướng dẫn làm

### Bước 1. CSRF và 401

Gọi hai login trong bảng. Ghi status và một câu trong body, không ghi mật khẩu đã gõ.

### Bước 2. Cookie

Sau một GET tới API, ghi cờ HttpOnly của `sid` và của `csrf`. Không ghi giá trị.

### Bước 3. Quyền và 429

User thường gọi một route admin đổi dữ liệu. Rồi login sai đến khi 429. Restart API nếu cần gỡ limit, và ghi là đã restart.

Typecheck thoát 0 nếu có sửa. Không sửa mà vẫn đúng thì ghi «không sửa code».

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** ghi status. Không sửa cho vui.

### Task checklist — mục 6

- [x] Bảng mục 5 có status thật.

---

## 7. Frontend (Next.js)

Không bắt buộc sửa. Form vẫn hiện 401 và 429 nếu Ngày 6 đã làm.

### Task checklist — Frontend

- [x] Không có trang mới.

---

## 8. Backend (Express API)

Sửa chỉ khi một dòng bảng sai.

### Task checklist — Backend

- [x] JSON đã xem không chứa `password_hash`.
- [x] 403 CSRF và 403 quyền là hai câu khác nhau.

---

## 9. PostgreSQL

Không migration. Không `SELECT` hash ra mục 14.

### Task checklist — PostgreSQL

- [x] Không in `password_hash`.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Bảy dòng bảng có kết quả.
- [x] Mục 14 không có secret.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Không cookie mà POST login thì dừng ở middleware nào?
2. `sid` HttpOnly chặn việc gì ở JavaScript trên trang?
3. Vì sao 403 CSRF và 403 role không được cùng một câu?

## 13. Lỗi hay gặp

- Dán cookie vào báo cáo.
- Gọi login sai hàng chục lần rồi không nói đã kẹt rate limit.
- Thấy cột `password_hash` trong schema và kết luận API đang trả hash.

## 14. Báo cáo hoàn thành

Lần 1, 2026-12-10. Đạt.

- Đã sửa file: không sửa code.
- Lệnh đã chạy và kết quả: API đang tắt, đã chạy `npm run dev:api`. Bảy request dưới đây. Không typecheck vì không sửa. Đã xóa script đo. `ui-lab` sau DELETE của user thường vẫn 200. Cửa sổ rate limit login còn đến hết 15 phút hoặc restart API.
- Bảng mục 5:
  - `POST /auth/login` không cookie: 403 «CSRF token không hợp lệ».
  - `POST /auth/login` sai mật khẩu, đủ CSRF: 401 «Email hoặc mật khẩu không đúng». Body không có `password_hash`.
  - `GET /auth/me` đã login: 200. Key `id`, `email`, `name`, `role`. Role admin. Không có hash. List project 200, key `projects`, `offset`, `limit`, `total`, không có hash.
  - Cookie `sid`: HttpOnly.
  - Cookie `csrf`: không HttpOnly.
  - User thường `DELETE /admin/projects/ui-lab`, đủ CSRF: 403 «Không đủ quyền».
  - Sai mật khẩu lần 1–5: 401. Lần 6: 429 «Bạn thử đăng nhập quá nhiều lần. Đợi một lát rồi thử lại.» Đã dừng. Không restart API.
- Đã chốt:
  - Ôn 1: chưa có cookie thì ghi `csrf` vào response. `POST` không phải safe method, header `X-CSRF-Token` không có, trả 403.
  - Ôn 2: `sid` HttpOnly chặn JavaScript của trang đọc cookie đó.
  - Ôn 3: 403 CSRF và 403 quyền là hai câu vì hai lần kiểm tra khác nhau. CSRF đứng trước router. Quyền chạy sau khi đã login.
- Chưa xong:

## 15. Ngày kế

Ngày 30: lỗi database trả JSON, không trả stack và không trả URL database.
