# Ngày 22 — Đọc query plan và index

Bảng đã có unique trên `projects.slug`, unique `(path, viewer_key, view_date)`, và index `page_views_view_date_idx`. Unique cũng là index. Hôm nay chạy `EXPLAIN`, ghi loại nút plan, và chỉ thêm index khi câu đang chạy không dùng index mà bài cần.

Không thêm index cho có. Không `DROP` index cũ.

Bạn tự viết code. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- Có plan của câu danh sách published và câu dashboard `created_at >= $1`.
- Mục 14 ghi `Seq Scan` hoặc `Index Scan` đúng chữ trong plan.
- Index mới chỉ xuất hiện nếu plan của câu dashboard là `Seq Scan`.

## 2. Thời lượng

6 giờ: 2 giờ chạy `EXPLAIN`, 2 giờ quyết định có migration hay không, 2 giờ viết báo cáo.

## 3. Kiến thức cần có

`getPageViewsByDay` và `getTotalPageViews` lọc `created_at >= $1`. Index hiện có trên `page_views` là `view_date`, không phải `created_at`.

## 4. Bài này giải quyết gì

`EXPLAIN` không đổi dữ liệu. `EXPLAIN ANALYZE` chạy câu thật. Dashboard chỉ đọc, nên `ANALYZE` được. Không chạy `ANALYZE` trên `DELETE` hay `UPDATE`.

Plan phụ thuộc số dòng. Ghi `count(*)` của bảng cạnh plan. Database ít dòng thường vẫn `Seq Scan` dù có index. Nếu plan là `Seq Scan` vì bảng nhỏ, mục 14 nói rõ và không thêm index.

Chỉ một trường hợp được thêm index: câu dashboard lọc `created_at` mà plan là `Seq Scan` và `count(*)` của `page_views` lớn hơn 1000. Nhỏ hơn thì ghi «chưa thêm, bảng còn nhỏ».

## 5. Câu cần plan

Thay ngày bằng `started_at` thật của kỳ analytics hiện tại, hoặc `1970-01-01` nếu chưa có kỳ.

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT count(*)::int
FROM page_views
WHERE created_at >= $1;
```

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT slug
FROM projects
WHERE status = 'published'
ORDER BY id
LIMIT 20 OFFSET 0;
```

Nếu Ngày 19 đã đổi `ORDER BY`, dùng đúng câu list đang có trong code.

## Hướng dẫn làm

### Bước 1. Chạy hai EXPLAIN

Ghi vào mục 14: nút đầu (`Seq Scan`, `Index Scan`, hoặc `Index Only Scan`), tên bảng, và `count(*)`.

### Bước 2. Quyết định index

Đủ điều kiện mục 4 thì thêm `apps/api/db/migrations/007_add_page_views_created_at_idx.sql`:

```sql
CREATE INDEX IF NOT EXISTS page_views_created_at_idx
ON page_views (created_at);
```

Chạy `npm run db:migrate`. Chạy lại `EXPLAIN` câu dashboard. Ghi nút mới.

Không đủ điều kiện thì không tạo file migration. Đó vẫn là đạt.

### Bước 3. Không đụng index khác

Không `DROP INDEX`. Không thêm index cho `slug` nếu plan đã dùng unique.

Typecheck không bắt buộc nếu không sửa TypeScript. Có sửa thì typecheck thoát 0.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** plan là bằng chứng. Không chép plan của người khác.

### Task checklist — mục 6

- [x] Nói được vì sao unique slug đã là index.

---

## 7. Frontend (Next.js)

Không sửa UI.

### Task checklist — Frontend

- [x] Không đổi trang để «làm plan đẹp».

---

## 8. Backend (Express API)

Không đổi câu SQL chỉ để ép `Index Scan` khi bảng còn nhỏ.

### Task checklist — Backend

- [x] Câu trong `EXPLAIN` là câu code đang chạy, cùng `WHERE`.

---

## 9. PostgreSQL

Một index, hoặc không có migration. Ghi lý do.

### Task checklist — PostgreSQL

- [x] Mục 14 có nút plan và `count(*)`.
- [x] Không `DROP` index cũ.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Hai plan đã chạy trên database đang dùng.
- [x] Quyết định thêm hay không thêm index khớp mục 4.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. `EXPLAIN ANALYZE` có chạy câu SQL không?
2. Vì sao bảng ít dòng vẫn có thể `Seq Scan` dù đã có index?
3. Index trên `view_date` có thay cho lọc `created_at` không?

## 13. Lỗi hay gặp

- Thấy `Seq Scan` trên bảng 10 dòng rồi thêm ba index.
- `EXPLAIN` một câu tự nghĩ, không phải câu trong `analytics.ts`.
- Dán `DATABASE_URL` vào mục 14.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: không thêm migration. Không sửa SQL.
- Lệnh đã chạy và kết quả: `EXPLAIN (ANALYZE, BUFFERS)` trên database đang dùng. Kỳ analytics `started_at` là `2026-11-25T03:03:33.242Z`. `page_views` 31 dòng, `projects` 6 dòng, published 6. Dashboard `count(*)` với `created_at >= $1`: nút `Seq Scan` trên `page_views`, lọc đúng mốc đó, 10 dòng qua, 21 dòng bị lọc. Danh sách published `ORDER BY sort_order, id LIMIT 20 OFFSET 0`: nút `Seq Scan` trên `projects`, rồi `Sort` theo `sort_order, id`. `schema_migrations` dừng ở `006`. Không có `007`. Index cũ còn: `projects_slug_key`, `page_views_view_date_idx`, unique `(path, viewer_key, view_date)`.
- Đã fix:
  - Chưa thêm index. `Seq Scan` vì bảng còn nhỏ: `page_views` là 31, nhỏ hơn 1000.
  - Mục 6 chốt. `UNIQUE` trên `slug` đã tạo unique B-tree index `projects_slug_key`.
  - Ôn 1 chốt. `EXPLAIN ANALYZE` có chạy câu SQL.
  - Ôn 2 chốt. Planner chọn `Seq Scan` khi cách đó rẻ hơn dùng index.
  - Ôn 3 chốt. Index `view_date` không dùng cho lọc `created_at`.
- Chưa xong:

## 15. Ngày kế

Ngày 23: xóa project và ghi `audit_logs` trong một transaction.
