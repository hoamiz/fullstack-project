# Ngày 31 — Đối chiếu Phase 5

Ngày 29 và 30 đã có mục 14. Hôm nay không thêm cửa `throw` mới và không nới CSRF.

## 1. Mục tiêu

- Lint, typecheck, build có exit code.
- Bảng CSRF, cookie, hash, và body 503 là đạt hoặc chưa.
- Mục 14 không có secret.

## 2. Thời lượng

6 giờ: 30 phút đọc hai báo cáo, 4 giờ sửa lệch, 1,5 giờ viết báo cáo.

## 3. Kiến thức cần có

Mục 14 Ngày 29 và 30. Thiếu status thì ngày đó chưa xong.

## 4. Bài này giải quyết gì

```bash
npm run lint
npm --prefix apps/api run typecheck
npm run build
```

Không `db:setup`. Không commit `.env` hay `cookies.txt`.

## 5. Bảng tiêu chí

| Tiêu chí | Đạt khi |
| --- | --- |
| CSRF | POST login không cookie là 403 câu CSRF |
| 401 | Sai mật khẩu là một câu, không có hash trong JSON |
| Cookie | `sid` HttpOnly. `csrf` không HttpOnly |
| Quyền | User thường gọi route admin ghi dữ liệu là 403 câu quyền |
| 429 | Login sai vượt ngưỡng thì 429 |
| 503 | Body không có stack và không có `postgres://` |
| Log | Terminal API không in `DATABASE_URL` |
| Cửa thử | `throw=1` không chạy khi production |

## Hướng dẫn làm

Đọc hai mục 14. Chạy ba lệnh. Sửa chỉ dòng nào sai. Viết ba câu:

1. CSRF đứng trước `requireUser`.
2. Hash nằm trong PostgreSQL, không nằm trong JSON `/auth/me`.
3. Stack có thể ở log. JSON 503 chỉ một câu tiếng Việt.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

### Task checklist — mục 6

- [x] Đã rà mục 14 Ngày 29 và 30.
- [x] Đã trả lời ba câu.
- [x] Báo cáo không có cookie, hash, hay URL database.

---

## 7. Frontend (Next.js)

### Task checklist — Frontend

- [x] Build exit 0, hoặc mục 14 ghi lỗi.
- [x] Trang không vẽ stack API.

---

## 8. Backend (Express API)

### Task checklist — Backend

- [x] Typecheck exit 0, hoặc mục 14 ghi lỗi.
- [x] Error handler vẫn bốn tham số.

---

## 9. PostgreSQL

### Task checklist — PostgreSQL

- [x] Không `SELECT` hash để dán vào báo cáo.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Ba exit code nằm trong mục 14.
- [x] Mỗi dòng bảng mục 5 là đạt hoặc chưa.

## 11. Checklist tổng

- [x] Mục 6–10 đạt, hoặc «Chưa xong» liệt kê đúng blocker.
- [x] Không ghi Phase 5 xong khi còn một tiêu chí quan trọng chưa đạt.

## 12. Câu hỏi ôn

1. POST không cookie dừng trước hay sau `requireUser`?
2. Body 503 được phép có những gì?
3. `cookies.txt` có được commit không?

## 13. Lỗi hay gặp

- Chép nguyên `Set-Cookie` vào mục 14.
- Tắt cửa `throw=1` rồi không còn cách nào chứng minh 503, và cũng không giữ body đã ghi ở Ngày 30.
- Đánh dấu 429 đạt dù chưa thấy status đó.

## 14. Báo cáo hoàn thành

Lần 1, 2026-12-10. Đạt.

- Đã sửa file: không sửa code trong lần đối chiếu này.
- Lệnh đã chạy và kết quả: `npm run lint` thoát 0, một warning `_next` không dùng. `npm --prefix apps/api run typecheck` thoát 0. `npm run build` thoát 0. Không `db:setup`. `cookies.txt` untracked, không staged. `apps/api/.env` không có trong `git status`.
- Bảng mục 5, lấy từ mục 14 Ngày 29 và 30. Code hiện vẫn khớp:
  - CSRF: đạt. POST login không cookie là 403 «CSRF token không hợp lệ».
  - 401: đạt. Sai mật khẩu là «Email hoặc mật khẩu không đúng». JSON không có hash.
  - Cookie: đạt. `sid` HttpOnly. `csrf` không HttpOnly.
  - Quyền: đạt. User thường DELETE admin là 403 «Không đủ quyền».
  - 429: đạt. Lần sai thứ 6 là 429.
  - 503: đạt. Body `{"error":"Không đọc được database"}`. Không có stack, không có `postgres://`.
  - Log: đạt. Log có `Error: day30`, không có `DATABASE_URL`.
  - Cửa thử: đạt theo code. `throw=1` chỉ khi `NODE_ENV !== "production"`. Chưa bật production.
- Ba câu:
  1. CSRF đứng trước `requireUser`.
  2. Hash nằm trong PostgreSQL, không nằm trong JSON `/auth/me`.
  3. Stack có thể ở log. JSON 503 chỉ một câu tiếng Việt.
- Đã chốt:
  - Ôn 1: POST không cookie dừng trước `requireUser`.
  - Ôn 2: body 503 chỉ có câu lỗi.
  - Ôn 3: `cookies.txt` không được commit.
- Chưa xong:

## 15. Ngày kế

Phase 6, Ngày 32: workflow CI chạy lint, typecheck, và build. Chỉ bắt đầu khi tiêu chí mục 5 đã đạt và bạn yêu cầu. Ngày 33 không tạo host mới cho đến khi bạn chỉ đích danh hạ tầng.
