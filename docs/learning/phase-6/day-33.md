# Ngày 33 — Danh sách deploy, chưa tạo host

Ngày 32 đã có CI, hoặc mục 14 nói rõ CI chưa xanh. Hôm nay viết checklist deploy bằng tên biến, không bằng giá trị. Không tạo server, không tạo Neon branch, không đổi DNS, cho đến khi bạn nói rõ đích.

Bạn viết `docs/deploy.md`. Cursor không tạo hộ tài khoản và không điền secret.

## 1. Mục tiêu

- Một file mô tả hai process: Next và Express, cộng PostgreSQL.
- Liệt kê tên biến env. Không có giá trị.
- Chưa có host mới trong tài khoản của bạn chỉ vì bài này.

## 2. Thời lượng

6 giờ: 2 giờ đọc cách chạy local, 3 giờ viết checklist, 1 giờ đọc lại để xóa secret.

## 3. Kiến thức cần có

Local: `npm run dev:fe` cổng 3000, `npm run dev:api` cổng 4000. `apps/api/.env` gitignored. `npm run db:migrate` áp migration chưa chạy. `db:setup` ghi đè title vì seed `ON CONFLICT DO UPDATE`.

CORS đang gắn `http://localhost:3000`. Production phải đổi origin khi có URL thật. Bài này chỉ ghi việc đó, chưa đổi code, trừ khi bạn đã có URL và yêu cầu sửa.

## 4. Bài này giải quyết gì

Deploy sai thường là đưa `DATABASE_URL` vào git hoặc chạy setup trên database đã có người dùng. Checklist nhắc việc và lệnh, không chứa bí mật.

Hai process vẫn tách. Next không nối database. Express nối database. Cookie `sid` `secure` chỉ khi HTTPS.

## 5. `docs/deploy.md` cần có

- Process nào listen cổng nào.
- Tên biến: `DATABASE_URL`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `PORT`, `NODE_ENV`. Không giá trị.
- Lệnh migrate. Câu cấm `db:setup` trên database đã có dữ liệu.
- CORS phải trùng URL trình duyệt khi có URL thật.
- CI Ngày 32 phải xanh trước khi tính chuyện host.
- Dòng cuối: «Chưa tạo host. Chờ chỉ đích danh hạ tầng.»

## Hướng dẫn làm

### Bước 1. Viết file

Đủ mục 5. Đọc lại bằng tìm `postgres://`, `secret`, và mật khẩu thử. Không được còn giá trị thật.

### Bước 2. Không tạo tài nguyên

Không bấm tạo project trên nhà cung cấp. Không `git push` secret. Nếu máy bạn đã có host từ trước, ghi tên loại host vào mục 14 và không đổi cấu hình hôm nay.

### Bước 3. Đọc chéo

Một người khác đọc `docs/deploy.md` biết cần những tên biến nào và biết chưa được tạo máy.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** checklist. Chưa hạ tầng.

### Task checklist — mục 6

- [ ] File không có giá trị secret.
- [ ] Có câu chưa tạo host.

---

## 7. Frontend (Next.js)

Ghi là một process. Chưa sửa CORS nếu chưa có URL.

### Task checklist — Frontend

- [ ] Checklist nói Next không giữ `DATABASE_URL`.

---

## 8. Backend (Express API)

Ghi migrate, không setup.

### Task checklist — Backend

- [ ] Checklist cấm `db:setup` khi đã có dữ liệu.
- [ ] CORS được ghi là việc phải làm khi có URL, chưa sửa nếu chưa có URL.

---

## 9. PostgreSQL

Không migration mới. Không branch mới.

### Task checklist — PostgreSQL

- [ ] Không tạo Neon branch cho bài này.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [ ] `docs/deploy.md` đủ mục 5.
- [ ] Tìm trong file không thấy `postgres://`.

## 11. Checklist tổng

- [ ] Mục 6–10 đạt.
- [ ] Không ghi đã deploy khi chưa có host.

## 12. Câu hỏi ôn

1. `db:setup` trên database đã có project thì title có thể đổi thế nào?
2. Cookie `sid` bật `secure` khi nào?
3. Vì sao bài này chưa sửa CORS?

## 13. Lỗi hay gặp

- Copy `.env` vào `docs/deploy.md`.
- Tạo database mới cho «thử deploy» rồi quên ghi.
- Sửa CORS thành một URL đoán, trình duyệt local hết đăng nhập được.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file:
- Lệnh đã chạy và kết quả:
- Chưa xong:

## 15. Ngày kế

Hết bộ bài Phase 6. Tạo host, đổi DNS, hoặc sửa CORS production chỉ khi bạn chỉ đích danh hạ tầng.
