# Tổng hợp Phase 5

Đọc file này khi cần nhớ lại Ngày 29–31. Mỗi mục đứng một mình. Ô nhập, nhãn và bề ngang 375px nằm ở [../phase-4/tong-hop.md](../phase-4/tong-hop.md). Ngày 32 trở đi không nằm ở đây.

Ngày cập nhật: 2026-12-10.

## CSRF đứng trước requireUser

Mọi request đi qua middleware CSRF trong `apps/api/src/server.ts` trước các router. `POST` không có cookie thì middleware ghi cookie `csrf` vào response, rồi thấy method không phải `GET`, `HEAD` hay `OPTIONS`. Header `X-CSRF-Token` không có nên trả 403 «CSRF token không hợp lệ» và `return`. `requireUser` chưa chạy.

Hai câu 403 khác nhau. CSRF là «CSRF token không hợp lệ». User thường, header CSRF đúng, gọi `DELETE` admin thì 403 «Không đủ quyền». `ui-lab` sau lệnh đó vẫn 200.

**Nếu gộp hai câu 403.** Không biết request chết vì thiếu token hay vì sai role.

**Câu hỏi.** POST login không cookie dừng trước hay sau `requireUser`?

**Đáp án.** Trước. Dừng ở middleware CSRF.

## Cookie và hash

Cookie `sid` là HttpOnly. JavaScript trên trang không đọc được cookie đó. Trình duyệt vẫn gửi `sid` kèm request. Cookie `csrf` không HttpOnly, để trang đọc và gửi lại trong header `X-CSRF-Token`.

`GET /auth/me` khi đã login trả 200 với key `id`, `email`, `name`, `role`. Không có `password_hash`. Sai mật khẩu, đủ CSRF, là 401 «Email hoặc mật khẩu không đúng». Body không có hash. Hash chỉ nằm trong PostgreSQL.

Login sai lần 1–5 là 401. Lần 6 là 429 «Bạn thử đăng nhập quá nhiều lần. Đợi một lát rồi thử lại.» Dừng ở 429 đó. Không vòng tiếp.

**Nếu dán `Set-Cookie` vào báo cáo.** Giá trị session lộ trong file bài.

**Câu hỏi.** `cookies.txt` có được commit không?

**Đáp án.** Không. File này untracked và không được staged.

## Lỗi 503

`handleError` có bốn tham số `(error, _req, res, _next)`. Express chỉ gọi error handler khi hàm có bốn tham số. Hàm ba tham số không nhận `next(error)`.

`GET /projects` sau Zod: chỉ khi `throw` là `"1"` và `NODE_ENV` không phải production thì `next(new Error("day30"))` rồi `return`. Không `return` thì hàm gửi thêm JSON 200 và log `ERR_HTTP_HEADERS_SENT`.

Ngày 30: `GET /projects` 200, `total` 6, danh sách dài 6. `?throw=2` 200, `total` 6. `?throw=1` 503, body `{"error":"Không đọc được database"}`. Body không có `at `, `node_modules`, `postgres://`, `day30`. Log có `Error: day30` và stack đường dẫn file, không có `DATABASE_URL`. Chưa bật production. `app/projects/error.tsx` hiện câu chung và `error.digest`, không render stack.

**Nếu `console.error` in `DATABASE_URL`.** URL có mật khẩu nằm trong log server.

**Câu hỏi.** Stack của lỗi này nằm ở đâu?

**Đáp án.** Ở log. JSON chỉ có câu «Không đọc được database».

## Ba lệnh đối chiếu

Ngày 31 không thêm cửa `throw` và không nới CSRF. Từ root repo, ngày 2026-12-10:

```bash
npm run lint
npm --prefix apps/api run typecheck
npm run build
```

Lint thoát 0, một warning `_next` không dùng. Tham số đó giữ lại để đủ bốn tham số. Typecheck thoát 0. Build thoát 0. Tám dòng trong bảng mục 5 của `day-31.md` đều đạt: CSRF, 401, cookie, quyền, 429, 503, log, cửa thử. `apps/api/.env` không nằm trong `git status`. `cookies.txt` untracked, không staged. Không `db:setup`.

**Nếu thấy build thoát 0 là Phase 5 xong.** Một body 503 còn stack, hoặc POST không cookie thành 401, vẫn là chưa đạt.

**Câu hỏi.** Ngày 31 có bật `NODE_ENV=production` không?

**Đáp án.** Không. Cửa `throw=1` tắt khi production là theo code, chưa chạy process production.

## Việc không làm trong Phase 5

Không thêm route. Không migration. Không `SELECT` hash để dán báo cáo. Không tắt Neon để giả lỗi database. Không commit `cookies.txt` hay `.env`. Workflow CI là Phase 6.
