# Ngày 30 — Lỗi không lộ stack

`handleError` trong `apps/api/src/server.ts` đang có ba tham số: `(error, _req, res)`. Express chỉ gọi error handler khi hàm có bốn tham số. Hàm ba tham số không nhận `next(error)`. Hôm nay thêm tham số thứ tư, rồi gây một lỗi đọc database và xem body trình duyệt nhận. Không ghi secret vào mục 14.

Việc đầu: thêm `_next` để chữ ký thành `(error, _req, res, _next)`. Sau đó mới thêm `throw=1`. Body chỉ sửa thêm nếu đang lộ stack hoặc chuỗi `postgres://`.

## 1. Mục tiêu

- Lỗi đọc database trên một route JSON là 503 và `{ "error": "Không đọc được database" }`.
- Body không có stack, không có `DATABASE_URL`, không có mật khẩu.
- Log server có thể có lỗi. Log không được in URL có mật khẩu.

## 2. Thời lượng

6 giờ: 1 giờ đọc error handler, 3 giờ gây lỗi có kiểm soát, 2 giờ đọc body và log.

## 3. Kiến thức cần có

Express chỉ coi middleware là error handler khi hàm có bốn tham số. `handleError` hiện có ba tham số nên chưa vào nhánh đó. `next(error)` từ route chỉ tới handler sau khi có `_next`. Lỗi ngoài `next` có thể thành HTML mặc định.

## 4. Bài này giải quyết gì

Tắt mạng tới database làm nhiều route chết cùng lúc. Cách hẹp hơn: trong một route đọc, chỉ khi `NODE_ENV` không phải production và query `throw=1` của admin hoặc của `GET /projects`, gọi `next(new Error("day30"))`. Query không có thì route chạy như cũ.

`GET /projects?throw=1` không cần cookie vì đó là route public. Chỉ bật khi không phải production. Production bỏ qua query này.

Body kỳ vọng đúng câu 503. Chuỗi `day30` được phép trong log server, không được phép trong JSON.

## 5. Việc phải thấy

1. `GET /projects` không query: 200, shape Ngày 21.
2. `GET /projects?throw=1`: 503, body chỉ câu tiếng Việt đã chốt. Không có `at `, không có `node_modules`, không có `postgres://`.
3. Log terminal của API có dòng lỗi, không có `DATABASE_URL`.
4. Bỏ query: 200 lại.
5. `NODE_ENV=production` không thử trên máy này nếu lệnh đó cần secret mới. Nếu không thử, ghi «chưa bật production». Đừng bịa.

Xong thì gỡ `throw=1` nếu bạn không muốn giữ cửa này. Giữ thì mục 14 nói nó chỉ chạy ngoài production.

## Hướng dẫn làm

### Bước 1. Bốn tham số, rồi nhánh throw

Trong `handleError`, thêm tham số thứ tư `_next`. Không dùng giá trị đó. Chữ ký còn lại giữ nguyên.

Rồi thêm đúng một chỗ trong `GET /projects`, sau Zod. Chỉ khi `NODE_ENV` không phải production và query `throw=1`, gọi `next(new Error("day30"))`.

### Bước 2. Đọc body

Gọi bằng curl. Copy body vào mục 14. Body đúng thì ngắn.

### Bước 3. Đọc log

Nhìn terminal API. Nếu thấy URL database, sửa `console.error` để không in `process.env.DATABASE_URL`. Không dán URL vào báo cáo.

Typecheck thoát 0.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** body và log là hai chỗ khác nhau.

### Task checklist — mục 6

- [x] Nói được stack được ở log hay ở JSON.

---

## 7. Frontend (Next.js)

Trang `/projects` khi API 503 đi vào `error.tsx` hoặc hiện lỗi. Không cần hiện stack.

### Task checklist — Frontend

- [x] UI không render nguyên body nếu body lỡ có stack. Nếu body đúng 503 thì trang lỗi chung là đủ.

---

## 8. Backend (Express API)

Error handler bốn tham số.

### Task checklist — Backend

- [x] 503 JSON đúng câu.
- [x] Production không còn cửa `throw=1`, hoặc cửa đó không đăng ký khi production.
- [x] Typecheck pass.

---

## 9. PostgreSQL

Không migration. Không tắt Neon thật để «cho giống».

### Task checklist — PostgreSQL

- [x] Không đổi dữ liệu cho bài này.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Body 503 đã dán và không chứa secret.
- [x] Log không chứa URL database.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Vì sao error handler cần bốn tham số?
2. `console.error(error)` có được in `DATABASE_URL` không?
3. `throw=1` có được bật khi `NODE_ENV` là production không?

## 13. Lỗi hay gặp

- `res.status(500).send(error.stack)` cho dễ debug.
- Tắt `DATABASE_URL` rồi quên bật, mọi route 503 và tưởng bài xong.
- Dán log có URL vào mục 14.

## 14. Báo cáo hoàn thành

Lần 4, 2026-12-10. Đạt.

- Đã sửa file: `apps/api/src/routes/projects.ts`. Điều kiện là `throw === "1"` và `NODE_ENV !== "production"`. `next(new Error("day30"))` rồi `return`.
- Lệnh đã chạy và kết quả: `npm --prefix apps/api run typecheck` thoát 0. `GET /projects` 200, `total` 6, dài 6. `?throw=2` 200, `total` 6. `?throw=1` 503, body `{"error":"Không đọc được database"}`. Body không có `at `, `node_modules`, `postgres://`, `day30`. Gọi lại không query: 200, `total` 6. Log sau restart có `Error: day30` và stack đường dẫn file, không có `DATABASE_URL`, không có `ERR_HTTP_HEADERS_SENT`. Chưa bật production. Không đổi dữ liệu. `app/projects/error.tsx` hiện câu chung và `error.digest`, không render stack.
- Đã fix:
  - Cửa tắt khi `NODE_ENV` là production.
  - Sau `next(error)` có `return`. Client nhận body 503.
- Đã chốt:
  - Ôn 1: Express chỉ coi middleware là error handler khi hàm có bốn tham số.
  - Ôn 2: `console.error(error)` không được in `DATABASE_URL`.
  - Ôn 3: `throw=1` không bật khi `NODE_ENV` là production.
  - Mục 6: stack nằm ở log. JSON chỉ có câu «Không đọc được database».
- Chưa xong:

## 15. Ngày kế

Ngày 31: đối chiếu Phase 5.
