# Ngày 32 — CI lint, typecheck, build

Phase 5 phải đạt trước. Hôm nay thêm workflow chạy ba lệnh đã dùng lúc đối chiếu. Không thêm host. Không đưa secret vào file workflow.

Bạn tự viết file. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- Push và pull request lên GitHub chạy lint, typecheck API, và `npm run build`.
- Workflow thoát khác 0 khi một lệnh thất bại.
- File workflow không có `DATABASE_URL`, mật khẩu, hay token.

## 2. Thời lượng

6 giờ: 1 giờ đọc script trong `package.json`, 3 giờ viết workflow, 2 giờ nhìn lần chạy trên GitHub.

## 3. Kiến thức cần có

Root có `npm run lint` và `npm run build`. API có `npm --prefix apps/api run typecheck`. `apps/api` có `package-lock.json` riêng nếu CI cài dependencies ở đó.

## 4. Bài này giải quyết gì

Máy local thoát 0 không giữ được lúc người khác clone. Workflow chạy cùng ba lệnh trên máy GitHub.

`npm run build` của Next không cần database nếu các trang tĩnh không fetch lúc build. `/projects` đang dynamic. Nếu build trên CI đòi biến env, ghi tên biến vào mục 14 và đưa giá trị giả không phải secret thật, đủ để build qua. Không copy `.env` lên repo.

CI không chạy `db:migrate`, không chạy `db:setup`, không chạy `admin:create`.

## 5. File

`.github/workflows/ci.yml`

Chạy khi `push` và `pull_request` vào `main`.

Các bước: checkout, setup Node, `npm ci` ở root, `npm ci` trong `apps/api` nếu typecheck cần package ở đó, rồi ba lệnh.

## Hướng dẫn làm

### Bước 1. Workflow

Viết file mục 5. Đọc lại không có chữ `postgres://` và không có mật khẩu.

### Bước 2. Đẩy nhánh hoặc đẩy main

Bạn quyết định đẩy thẳng `main` hay một nhánh. Ghi URL lần chạy Actions. Exit của job là số cần có trong mục 14.

### Bước 3. Thất bại có thật

Không cố tình phá `main` nếu bạn đang dùng nó. Trên một nhánh, làm lint sai một dòng rồi đẩy, thấy job đỏ, rồi sửa lại và thấy job xanh. Nếu bạn không muốn nhánh thử, ghi «chưa thử job đỏ» vào «Chưa xong». Đừng bịa exit.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** ba lệnh cũ, chạy trên GitHub.

### Task checklist — mục 6

- [ ] Đọc workflow và không thấy secret.

---

## 7. Frontend (Next.js)

`npm run build` là một bước CI.

### Task checklist — Frontend

- [ ] Job xanh có bước build, hoặc mục 14 ghi lỗi build và tên biến còn thiếu.

---

## 8. Backend (Express API)

Typecheck là một bước. CI không mở server và không nối Neon.

### Task checklist — Backend

- [ ] Bước typecheck có trong workflow.
- [ ] Không có `db:setup` trong workflow.

---

## 9. PostgreSQL

CI không đụng database.

### Task checklist — PostgreSQL

- [ ] Workflow không có `DATABASE_URL` thật.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [ ] Có URL lần chạy Actions.
- [ ] Job xanh, hoặc «Chưa xong» ghi lệnh đỏ.

## 11. Checklist tổng

- [ ] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Vì sao CI không chạy `db:setup`?
2. Build trên GitHub fail vì thiếu env thì ghi gì vào báo cáo, giá trị hay tên biến?
3. Job đỏ rồi sửa, lần sau xanh. Lần đỏ có được xóa khỏi lịch sử báo cáo không?

## 13. Lỗi hay gặp

- Dán `.env` vào `env:` của workflow.
- Chỉ cài npm ở root nên typecheck trong `apps/api` thiếu package.
- Coi workflow file có mặt là job đã xanh dù chưa đẩy.

## 14. Báo cáo hoàn thành

Lần 1, 2026-12-10. Chưa đạt.

- Đã sửa file: chưa có `.github/workflows/ci.yml`. Repo không có file `.yml`.
- Lệnh đã chạy và kết quả: GitHub Actions của `hoamiz/fullstack-project` trả `total_count` 0. Không có URL lần chạy. Không bịa exit. `apps/api/package-lock.json` có mặt, nên khi viết CI cần `npm ci` cả ở root và trong `apps/api`.
- Chưa xong:
  - Chưa có workflow cho `push` và `pull_request` vào `main`.
  - Chưa có bước checkout, setup Node, `npm ci`, typecheck, lint, build.
  - Chưa thử job đỏ.
  - Mục 6 chưa đọc được file.

## 15. Ngày kế

Ngày 33: danh sách việc deploy. Chưa tạo máy hay đổi DNS cho đến khi bạn chỉ đích danh hạ tầng.
