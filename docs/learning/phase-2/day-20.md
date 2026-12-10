# Ngày 20 — Đối chiếu Phase 2

Ngày 16 đến 19 đã có mục 14, hoặc còn «Chưa xong». Hôm nay không thêm trang, route, hay bảng mới. Việc là chạy lệnh và đối chiếu từng tiêu chí với thứ đã xảy ra trên máy.

Bạn tự viết code chỉ khi một tiêu chí dưới đây đang fail. Cursor không điền tính năng hộ.

## 1. Mục tiêu

- Chạy lint, typecheck API, và build Next.js. Ghi exit code thật.
- Mỗi tiêu chí Phase 2 được ghi đạt hoặc chưa đạt.
- Không thêm ảnh, tag, hay rich text.

## 2. Thời lượng

6 giờ: 30 phút đọc bảng, 4 giờ sửa lệch tiêu chí, 1,5 giờ viết báo cáo.

## 3. Kiến thức cần có

Mục 14 của Ngày 16 đến Ngày 19. Mục 14 còn «Điền khi review» nghĩa là ngày đó chưa tính là xong.

## 4. Bài này giải quyết gì

«Có file» không phải là «xong». Sửa nội dung xong nghĩa là `PUT` đã 200 và trang public đã thấy câu mới. Xóa xong nghĩa là count project giảm và count `page_views` không giảm.

Ba lệnh từ root repo:

```bash
npm run lint
npm --prefix apps/api run typecheck
npm run build
```

Ghi exit code vào mục 14. Exit khác 0 thì dán câu lỗi ngắn vào «Chưa xong». Không đổi thành dấu đạt.

Không migration mới hôm nay. Không `DROP`. Không `db:setup`.

`git status` không được staged `apps/api/.env` hay `cookies.txt`.

## 5. Bảng tiêu chí

| Tiêu chí | Đạt khi |
| --- | --- |
| Sửa nội dung | `PUT` admin 200. Slug và status không đổi. Body có `slug` thì 400 |
| Nội dung dài | Description hơn 5000 ký tự, không quá 20000, được lưu |
| Draft vẫn kín | Sửa draft không làm `GET /projects` trả slug đó |
| Form | Public tải lại thấy title và summary mới. 400 không báo đã lưu |
| Xóa | 204. URL public 404. `page_views` của path không giảm. «Hủy» không gửi |
| Quyền | Khách không sửa và không xóa. User thường 403 |
| Thứ tự | «Lên» đổi chỗ trên `/projects`. Dòng cũ không bị `sort_order` 0 |
| Project mới | `sort_order` bằng `id`, không phải 0 |

## Hướng dẫn làm

### Bước 1. Đọc mục 14 của Ngày 16–19

Ngày nào còn trống thì ghi vào mục 14 của Ngày 20 là nợ. Không sửa lịch sử cho đẹp nếu việc chưa xảy ra.

### Bước 2. Chạy ba lệnh

Chạy từ root. Ghi exit code.

### Bước 3. Sửa chỉ lỗi làm fail tiêu chí

Một lỗi typecheck hoặc một quyền trả sai status thì sửa, chạy lại, ghi exit code mới. Ý tưởng ảnh hoặc rich text thì dừng, không nhét vào bài.

### Bước 4. Trả lời ba câu

Viết vào mục 14, dựa trên code hiện tại:

1. `PUT` nội dung không có `slug` trong `SET`. URL public giữ nguyên khi sửa title.
2. `DELETE` có `WHERE slug = $1`. Không có câu xóa `page_views` trong route đó.
3. Hai `UPDATE` đổi chỗ nằm trong một transaction. `ORDER BY sort_order, id`.

## Cách đọc mục 6–9

Quy ước: [README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** đọc bốn báo cáo và trả lời ba câu.

### Task checklist — mục 6

- [x] Đã rà mục 14 của Ngày 16–19.
- [x] Đã trả lời ba câu ôn.

---

## 7. Frontend (Next.js)

Chỉ sửa nếu form, nút xóa, hoặc nút «Lên» fail tiêu chí.

### Task checklist — Frontend

- [x] `npm run build` exit 0, hoặc mục 14 ghi lỗi cụ thể.
- [x] Form, «Hủy» khi xóa, và «Lên» đã được đối chiếu với bảng.

---

## 8. Backend (Express API)

Chỉ sửa nếu quyền, Zod, hoặc typecheck fail.

### Task checklist — Backend

- [x] `npm run typecheck` trong `apps/api` exit 0, hoặc mục 14 ghi lỗi.
- [x] `PUT`, `DELETE`, và move đều có `requireAdmin`.

---

## 9. PostgreSQL

Không migration mới nếu bạn chưa đồng ý.

### Task checklist — PostgreSQL

- [x] Không chạy lệnh xóa dữ liệu cho «sạch database».
- [x] `006_add_project_sort_order.sql` đã được ghi trong mục 14 của Ngày 19.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Lint, typecheck, build có exit code trong mục 14.
- [x] Mỗi tiêu chí trong bảng mục 5 là đạt hoặc chưa.
- [x] `.env` và `cookies.txt` không staged.

## 11. Checklist tổng

- [x] Mục 6–10 đạt, hoặc «Chưa xong» liệt kê đúng blocker.
- [x] Không ghi Phase 2 xong khi còn một tiêu chí quan trọng chưa đạt.

## 12. Câu hỏi ôn

1. Sửa title có đổi URL public không?
2. Xóa project xóa những bảng nào?
3. Hai project cùng `sort_order` thì xếp bằng cột nào tiếp?

## 13. Lỗi hay gặp

- Thấy Ngày 16 có file route rồi đánh dấu cả Phase 2 xong.
- Xóa thử trên `next-notes` rồi không ghi là slug mẫu đã mất.
- `db:setup` ghi đè title vì seed dùng `ON CONFLICT DO UPDATE`.

## 14. Báo cáo hoàn thành

Điền khi review.

- Đã sửa file: `app/admin/projects/page.tsx` (`fetchMe` bọc `useCallback`, effect phụ thuộc `fetchMe`).
- Lệnh đã chạy và kết quả: từ root, `npm run lint` thoát 0, `npm --prefix apps/api run typecheck` thoát 0, `npm run build` thoát 0. Sáu dòng hiện tại không có `sort_order` 0: `ui-lab` 1, `next-notes` 2, `asdasdsad` 3, `api-sketch` 13, `azxx` 34 draft, `zxzxc` 35 draft. `git status`: `apps/api/.env` không có trong danh sách. `cookies.txt` chưa theo dõi, không staged.
- Đã fix:
  - Sửa nội dung: đạt. Ngày 16 `PUT` 200, slug và status giữ, body có `slug` thì 400. `SET` không có `slug`.
  - Nội dung dài: đạt. Description 5001 ký tự là 200. 20001 ký tự là 400.
  - Draft vẫn kín: đạt. Sửa draft không xuất hiện trên `GET /projects`.
  - Form: đạt. Public thấy title và summary mới. 400 không báo đã lưu.
  - Xóa: đạt. 204, URL public 404, `page_views` không giảm. «Hủy» không gửi `DELETE`.
  - Quyền: đạt. Khách 403 CSRF. User thường 403 «Không đủ quyền». `PUT`, `DELETE`, move đều có `requireAdmin`.
  - Thứ tự: đạt. «Lên» đổi chỗ trên `/projects`. Không dòng nào `sort_order` 0.
  - Project mới: đạt. `day19-rev` có `id` 36 và `sort_order` 36, rồi đã xóa.
  - Ôn 1 chốt. Sửa title không đổi URL vì URL theo slug.
  - Ôn 2 chốt. Xóa chỉ bảng `projects`. `DELETE` có `WHERE slug = $1`, không xóa `page_views`.
  - Ôn 3 chốt. Cùng `sort_order` thì xếp tiếp bằng cột `id`.
- Chưa xong:

## 15. Ngày kế

Phase 3 bắt đầu ở [../phase-3/day-21.md](../phase-3/day-21.md) khi tiêu chí mục 5 đã đạt và bạn yêu cầu.
