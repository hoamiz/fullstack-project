# Ngày 24 — Đối chiếu Phase 3

Ngày 21 đến 23 đã có mục 14, hoặc còn «Chưa xong». Hôm nay không thêm trang hay bảng, trừ khi một tiêu chí dưới đây đang fail vì thiếu đúng index của Ngày 22.

Bạn chỉ sửa code khi một tiêu chí fail. Cursor không điền tính năng hộ.

## 1. Mục tiêu

- Chạy lint, typecheck API, và build Next.js. Ghi exit code thật.
- Mỗi tiêu chí Phase 3 là đạt hoặc chưa.
- Không thêm phân trang cho page view. Không thêm index ngoài quyết định Ngày 22.

## 2. Thời lượng

6 giờ: 30 phút đọc ba báo cáo, 4 giờ sửa lệch, 1,5 giờ viết báo cáo.

## 3. Kiến thức cần có

Mục 14 của Ngày 21, 22, 23. Dòng «Điền khi review» nghĩa là ngày đó chưa xong.

## 4. Bài này giải quyết gì

Ba lệnh từ root:

```bash
npm run lint
npm --prefix apps/api run typecheck
npm run build
```

Exit khác 0 thì dán câu lỗi vào «Chưa xong». Không đổi thành dấu đạt.

Không `db:setup`. Không `DROP`. `apps/api/.env` và `cookies.txt` không staged.

## 5. Bảng tiêu chí

| Tiêu chí | Đạt khi |
| --- | --- |
| Trang public | `limit` và `offset` hợp lệ thì 200. Hết trang là `projects: []` |
| Query sai | `limit=0`, `limit=51`, hoặc `offset` âm thì 400 |
| Draft | Public không trả draft dù `limit` lớn |
| Total | `total` khớp count cùng `WHERE` |
| Plan | Mục 14 Ngày 22 có nút plan và count bảng |
| Index | Thêm `created_at` chỉ khi đủ điều kiện Ngày 22. Không thì ghi lý do |
| Transaction | Xóa 204 thì có `project.delete`. Rollback thì project còn |
| Page view | Xóa project không giảm `page_views` |
| Quyền | User thường không phân trang admin và không xóa |

## Hướng dẫn làm

### Bước 1. Đọc mục 14 của Ngày 21–23

Ngày trống ghi vào «Chưa xong» của hôm nay.

### Bước 2. Ba lệnh

Ghi exit code.

### Bước 3. Sửa chỉ lệch tiêu chí

Một ý tưởng mới thì dừng.

### Bước 4. Ba câu, ghi vào mục 14

1. `total` đếm mọi dòng cùng lọc, không phải độ dài một trang.
2. Index mới chỉ có nếu plan và số dòng đủ điều kiện Ngày 22.
3. `DELETE` project và `INSERT` audit dùng một client, `COMMIT` sau cả hai. `ROLLBACK` khi lỗi.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** đối chiếu số đã ghi, không chạy lại mọi request nếu mục 14 đã có số.

### Task checklist — mục 6

- [x] Đã rà mục 14 của Ngày 21–23.
- [x] Đã trả lời ba câu.

---

## 7. Frontend (Next.js)

### Task checklist — Frontend

- [x] `npm run build` exit 0, hoặc mục 14 ghi lỗi.
- [x] Trang `/projects` đọc `projects` trong object.

---

## 8. Backend (Express API)

### Task checklist — Backend

- [x] Typecheck exit 0, hoặc mục 14 ghi lỗi.
- [x] List admin vẫn `requireAdmin`.

---

## 9. PostgreSQL

### Task checklist — PostgreSQL

- [x] Không `db:setup` và không `DROP`.
- [x] Migration Ngày 22, nếu có, đã ghi tên file.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Ba exit code nằm trong mục 14.
- [x] Mỗi dòng bảng mục 5 là đạt hoặc chưa.

## 11. Checklist tổng

- [x] Mục 6–10 đạt, hoặc «Chưa xong» liệt kê đúng blocker.
- [x] Không ghi Phase 3 xong khi còn một tiêu chí quan trọng chưa đạt.

## 12. Câu hỏi ôn

1. `offset` lớn hơn `total` thì HTTP status là gì?
2. Khi nào được thêm index `created_at`?
3. Audit ghi rồi, `COMMIT` chưa chạy, process chết. Project còn không?

## 13. Lỗi hay gặp

- Coi Ngày 21 có file rồi đánh dấu cả Phase 3 xong.
- `EXPLAIN` trên máy khác với database đang chạy API.
- Quên trang Next vẫn expect mảng, build hoặc trang trắng mới lộ.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: không sửa code.
- Lệnh đã chạy và kết quả: `npm run lint` thoát 0. `npm --prefix apps/api run typecheck` thoát 0. `npm run build` thoát 0. Không `db:setup`, không `DROP`. `cookies.txt` untracked, không staged. `apps/api/.env` không có trong `git status`. Không có file migration `007`. Ngày 22 dừng ở `006`.
- Tiêu chí mục 5:
  - Trang public: đạt. Ngày 21, `limit=1` và `offset=999` đều 200. Hết trang là `projects: []`.
  - Query sai: đạt. `limit=0`, `limit=51`, `offset=-1` đều 400.
  - Draft: đạt. `listProjects` và `getProjectsCount` còn `WHERE status = 'published'`.
  - Total: đạt. Ngày 21, `total` 6 khi trang có 1 slug.
  - Plan: đạt. Ngày 22, dashboard `Seq Scan` trên `page_views` 31 dòng. Danh sách `Seq Scan` trên `projects` 6 dòng.
  - Index: đạt. Chưa thêm `created_at`. Plan là `Seq Scan` nhưng `page_views` là 31, nhỏ hơn 1000.
  - Transaction: đạt. Ngày 23, `day23-l6a` 204, audit 4→5. Header `1` để `day23-l6c` còn, audit không tăng.
  - Page view: đạt. Xóa thử không giảm page view. `ui-lab` còn 1.
  - Quyền: đạt. User thường list admin 403, xóa 403.
- Đã fix:
  - `/projects` lấy `projects` từ object. `GET /admin/projects` còn `requireAdmin`.
  - `total` đếm mọi dòng cùng lọc, không phải độ dài một trang.
  - Index mới chỉ có nếu plan và số dòng đủ điều kiện Ngày 22. Lần này không thêm.
  - `DELETE` project và `INSERT` audit dùng một client. `COMMIT` sau cả hai. `ROLLBACK` khi lỗi.
  - Ôn 1 chốt. `offset` lớn hơn `total` thì HTTP 200.
  - Ôn 2 chốt. Thêm index khi plan dashboard là `Seq Scan` và `count(*)` của `page_views` lớn hơn 1000.
  - Ôn 3 chốt. `COMMIT` chưa chạy thì project còn.
- Chưa xong:

## 15. Ngày kế

Phase 4, Ngày 25: tách ô nhập và câu lỗi dùng chung. Chỉ bắt đầu khi tiêu chí mục 5 đã đạt và bạn yêu cầu.
