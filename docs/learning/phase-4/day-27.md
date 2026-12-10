# Ngày 27 — Bề ngang hẹp

Trang đang đọc được trên cửa sổ rộng. Hôm nay `/`, `/projects`, và `/admin` không tràn ngang ở 375px. Không thêm thư viện layout.

Bạn tự viết code. Cursor giải thích và review. Cursor không điền file hộ, trừ khi bạn nói «hãy code» hoặc chỉ đúng một lỗi.

## 1. Mục tiêu

- Ba trang trên không có thanh cuộn ngang ở bề rộng 375px.
- Chữ và nút không chồng lên nhau.
- Bề rộng thường, khoảng 1200px, vẫn đọc được như trước.

## 2. Thời lượng

6 giờ: 1 giờ xem trang hẹp, 3,5 giờ sửa CSS, 1,5 giờ kiểm tra lại ba trang và một form.

## 3. Kiến thức cần có

Tailwind 4 đang dùng trong project. Ảnh và rich text không thuộc bài này.

## 4. Bài này giải quyết gì

Một hàng nút `flex` không `wrap` sẽ đẩy trang rộng hơn màn hình. `min-width` cố định trên ô nhập cũng vậy. Sửa bằng xuống dòng, `max-width: 100%`, và padding trong khung `body`.

Không giấu chức năng ở màn hẹp. Nút xóa, sửa, «Lên» vẫn tới được. Có thể xếp dọc.

Bảng page view trên `/admin`, nếu đã có, được cuộn trong khung của bảng. Cả trang không cuộn ngang.

## 5. Ba bề rộng

Đặt cửa sổ hoặc thiết bị 375px, rồi khoảng 768px, rồi khoảng 1200px.

Mỗi bề rộng mở `/`, `/projects`, `/admin` khi đã login admin. Form login mở thêm ở 375px.

Đạt khi không thanh cuộn ngang và nút chính bấm được. Mục 14 ghi ba URL và chữ «không tràn» hoặc chỗ còn tràn.

## Hướng dẫn làm

### Bước 1. Xem và sửa ở 375px

375px là bề ngang một màn điện thoại. Mở `/`, `/projects`, và `/admin` ở bề ngang đó.

Chỗ nào làm trang rộng hơn màn hình thì sửa class Tailwind của chỗ đó. Hàng nút cho xuống dòng khi không vừa một hàng. Ô `text-field` không được rộng hơn khung chứa nó.

Kết quả: ba trang không có thanh cuộn ngang. Nút xóa, sửa và «Lên» vẫn bấm được. Không đặt `overflow-x: hidden` lên `body` để giấu phần bị cắt.

### Bước 2. Mở lại cửa sổ rộng

Đặt bề ngang khoảng 1200px. Danh sách project vẫn đọc được. Mỗi card vẫn có title. Sửa cho màn hẹp không được làm card ở màn rộng thành một cột chữ quá hẹp.

### Bước 3. Form đăng nhập

Ở 375px, hai ô và nút «Đăng nhập» nằm trong màn hình. Bấm Tab vẫn đi đúng thứ tự đã ghi ở Ngày 26.

`npm run build` thoát 0.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

**Bạn:** hết tràn ngang. Không bỏ nút.

### Task checklist — mục 6

- [x] Nói được chỗ nào được cuộn: cả trang hay chỉ bảng.

---

## 7. Frontend (Next.js)

Ba trang và form login.

### Task checklist — Frontend

- [x] 375px không cuộn ngang ở `/`, `/projects`, `/admin`.
- [x] 1200px vẫn đọc được title project.
- [x] Build thoát 0.

---

## 8. Backend (Express API)

Không sửa.

### Task checklist — Backend

- [x] Không có route mới.

---

## 9. PostgreSQL

Không migration.

### Task checklist — PostgreSQL

- [x] Không có câu SQL mới.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Ba bề rộng đã xem.
- [x] Mục 14 ghi kết quả 375px của ba URL.

## 11. Checklist tổng

- [x] Mục 6–10 đạt.

## 12. Câu hỏi ôn

1. Cuộn ngang của cả trang khác cuộn trong bảng thế nào?
2. Vì sao không giấu nút xóa ở 375px?
3. `max-width: 100%` trên ô nhập chặn kiểu tràn nào?

## 13. Lỗi hay gặp

- `overflow-x: hidden` trên `body` để giấu phần bị cắt. Nội dung mất mà không biết.
- Sửa 375px rồi card ở 1200px thành một dòng dài không xuống hàng.
- Kiểm tra bằng thu nhỏ devtools nhưng quên đặt đúng 375.

## 14. Báo cáo hoàn thành

Lần 2, 2026-12-09. Đạt.

- Đã sửa file: `app/admin/page.tsx`, `app/admin/projects/page.tsx`. Hàng admin đổi từ `w-md` sang `max-w-md w-full`. Hàng nút thêm `flex-wrap`.
- Lệnh đã chạy và kết quả: `npm run build` thoát 0.
- Đã thấy:
  - 375px: `/` không tràn. `/projects` không tràn, card «UI Lab» rộng 327. `/admin` không tràn, hàng rộng 375, bảng rộng 375. `body` vẫn `overflow-x: visible`.
  - `/admin/projects` ở 375px không tràn. Hàng «UI Lab»: «Sửa» 223–251, «Lên» 268–295, «Ẩn» 311–331, «Xóa» 348–375. Hàng «Next Notesss» xuống dòng, «Lên» bắt đầu ở mép trái.
  - 1200px: `/projects` không tràn, title «UI Lab» còn, card rộng 720.
- Đã fix:
  - `/admin` và `/admin/projects` ở 375px hết tràn ngang. «Xóa» nằm trong 375px.
- Đã chốt:
  - Mục 6: chỉ khung bảng được cuộn ngang. Cả trang không cuộn ngang.
  - Ôn 1: cuộn cả trang thì cả trang chạy khi một phần tràn. Cuộn trong bảng chỉ chạy bảng, phía ngoài không đổi.
  - Ôn 2: giấu nút xóa ở 375px làm mất tính năng đó.
  - Ôn 3: `max-width: 100%` lấy bề ngang của phần tử đang bọc input. Ô không rộng hơn khung đó.
- Chưa xong:

## 15. Ngày kế

Ngày 28: đối chiếu Phase 4.
