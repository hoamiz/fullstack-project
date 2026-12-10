# Ngày 23 — Xóa project và ghi audit trong một transaction

Ngày 18 xóa một dòng `projects` và không đụng `page_views`. Bảng `audit_logs` đã có từ Ngày 14, action `analytics.reset`. Hôm nay xóa project và thêm một dòng audit cùng sống hoặc cùng hủy.

Bạn tự viết code. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- `DELETE` project và `INSERT` audit nằm trong một transaction.
- Thành công: project hết, một dòng `project.delete`, `page_views` không giảm.
- Audit không ghi được thì project vẫn còn.

## 2. Thời lượng

6 giờ: 1 giờ đọc transaction của reset analytics, 3 giờ nối vào route xóa, 2 giờ đếm ba bảng.

## 3. Kiến thức cần có

`resetAnalyticsPeriod` dùng `pool.connect()`, `BEGIN`, `COMMIT`, `ROLLBACK`, `client.release()` trong `finally`. Hai lệnh trong một `pool.query` bị Postgres từ chối.

`audit_logs.actor_user_id` là uuid, khóa ngoại tới `users`. Action lần này là chữ `project.delete`.

## 4. Bài này giải quyết gì

Xóa mà không ghi audit thì sau này không biết ai xóa. Ghi audit rồi xóa lỗi thì nhật ký nói dối. Một transaction giữ hai việc khớp nhau.

`page_views` vẫn không nằm trong transaction này. Path cũ còn số đếm, đúng như Ngày 18.

Nhánh lỗi cần thấy rollback. `actor_user_id` không có trong `users` thì `INSERT` audit vi phạm khóa ngoại. Route thật lấy id từ session nên không đi nhánh đó. Cách thử: trong hàm, chỉ khi `NODE_ENV` không phải production và header `X-Test-Rollback: 1` của admin, dùng một uuid không tồn tại cho audit. Header này không có thì hành vi bình thường. Quên gỡ header khỏi tài liệu public. Không nhận uuid từ body.

## 5. SQL

Trong một transaction:

```sql
DELETE FROM projects
WHERE slug = $1
RETURNING slug
```

Không có dòng thì `ROLLBACK` và 404. Không insert audit.

Có dòng thì:

```sql
INSERT INTO audit_logs (action, actor_user_id)
VALUES ('project.delete', $2)
```

Rồi `COMMIT`. 204.

## Hướng dẫn làm

### Bước 1. Hàm xóa

Sửa hàm xóa của Ngày 18. Giữ `requireUser` và `requireAdmin`. Dùng một client từ `pool.connect()`.

### Bước 2. Đếm đường thành công

Chọn slug không phải bài mẫu nếu bạn còn cần `next-notes`. Ghi count project, count audit `project.delete`, count page view của path.

Admin xác nhận xóa. 204. Project 0. Audit tăng 1. Page view không giảm.

### Bước 3. Rollback

Admin gửi thêm header `X-Test-Rollback: 1` và CSRF, xóa một slug khác đang còn. Kỳ vọng không 204. Slug đó vẫn `SELECT` được. Audit không tăng. Sau đó xóa header khỏi client thường trực.

User thường: 403, không thiếu dòng. Khách: 401 hoặc 403 CSRF, ghi đúng status.

Typecheck `apps/api` thoát 0.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** hai lần ghi, một transaction. Không xóa `page_views`.

### Task checklist — mục 6

- [x] Nói được vì sao 404 không được insert audit.

---

## 7. Frontend (Next.js)

Nút xóa Ngày 18 giữ nguyên. Không thêm nút rollback ra UI.

### Task checklist — Frontend

- [x] Xóa thành công vẫn bỏ dòng khỏi list admin.
- [x] UI không gửi `X-Test-Rollback`.

---

## 8. Backend (Express API)

`release()` trong `finally`. Lỗi thì `ROLLBACK`.

### Task checklist — Backend

- [x] Header thử làm project còn nguyên và audit không tăng.
- [x] Không có `DELETE` nhắm `page_views` hay `users`.
- [x] Typecheck pass.

---

## 9. PostgreSQL

Không migration mới.

### Task checklist — PostgreSQL

- [x] Sau 204: project 0, audit `project.delete` tăng 1, page view không giảm.
- [x] Sau rollback: project còn, audit không tăng.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Đường 204 và đường rollback đều có số đếm.
- [x] Mục 14 ghi slug và ba count trước / sau.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. `COMMIT` đứng sau lệnh nào?
2. Khóa ngoại làm `INSERT` audit thất bại thì dòng project vừa `DELETE` còn không?
3. Vì sao không nhét `BEGIN` và hai lệnh vào một `pool.query`?

## 13. Lỗi hay gặp

- `pool.query` cho `BEGIN` và `pool.query` khác cho `DELETE`: hai client, transaction không bọc lệnh sau.
- Quên `release()` khi lỗi, pool cạn connection.
- 404 vẫn insert audit với slug không tồn tại.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: `apps/api/src/projects.ts` (`deleteProject`), `apps/api/src/routes/admin.ts` (`DELETE` đọc `X-Test-Rollback`).
- Lệnh đã chạy và kết quả: `npm run typecheck` trong `apps/api` thoát 0. Uuid `00000000-0000-0000-0000-000000000000` có 0 dòng trong `users`. `day23-l6a` **201**. Trước: project 1, audit `project.delete` 4, page view 0. `DELETE` không header **204**. Sau: project 0, audit 5, page view 0. Xóa lần hai **404**, audit 5. Header `no` trên `day23-l6b`: **204**, project 0, audit 6. Header `1` trên `day23-l6c`: **404**, project còn 1, audit 6. Slug không có **404**, audit 6. User thường **403** «Không đủ quyền». Khách **403** CSRF. `ui-lab` còn 1, page view 1. Đã xóa `day23-l6c` sau khi ghi số. UI không có chữ `X-Test-Rollback`.
- Đã fix:
  - `isTest` chỉ khi header đúng `1` và `NODE_ENV` khác production. Header `no` xóa thật, **204**.
  - Nhánh test `INSERT` uuid không có trong `users`. Project còn, audit không tăng.
  - Không có dòng thì `ROLLBACK` trước `return`.
  - Mục 6 chốt. Slug không có thì không xóa dòng nào, nên không ghi `project.delete`.
  - Ôn 1 chốt. `COMMIT` sau khi `DELETE` và `INSERT` đều thành công.
  - Ôn 2 chốt. Dòng project còn.
  - Ôn 3 chốt. Nhiều lệnh trong một `pool.query` thì Postgres báo lỗi.
- Chưa xong:

## 15. Ngày kế

Ngày 24: đối chiếu Phase 3. Không thêm route mới trong ngày đó.
