# Ngày 28 — Đối chiếu Phase 4

Ngày 25 đến 27 đã có mục 14, hoặc còn «Chưa xong». Hôm nay không thêm component mới và không sửa API, trừ khi một tiêu chí fail vì form chưa nối ô chung.

## 1. Mục tiêu

- Build Next.js thoát 0, hoặc mục 14 ghi lỗi.
- Login, signup, nhãn, và 375px được ghi đạt hoặc chưa.
- Không thêm thư viện UI.

## 2. Thời lượng

6 giờ: 30 phút đọc ba báo cáo, 4 giờ sửa lệch, 1,5 giờ viết báo cáo.

## 3. Kiến thức cần có

Mục 14 của Ngày 25, 26, 27.

## 4. Bài này giải quyết gì

```bash
npm run lint
npm run build
```

API không đổi thì typecheck Ngày 24 vẫn là exit đã ghi. Có sửa file trong `apps/api` thì chạy lại typecheck và ghi exit mới.

## 5. Bảng tiêu chí

| Tiêu chí | Đạt khi |
| --- | --- |
| Ô chung | Login và signup dùng `text-field` |
| API | 401 login và 409 signup giữ câu và không tăng user khi trùng |
| Nhãn | Bấm nhãn thì focus vào ô |
| Lỗi | Có câu chữ, không chỉ màu |
| Bàn phím | Tab tới nút gửi |
| Hẹp | 375px không cuộn ngang ở `/`, `/projects`, `/admin` |
| Rộng | 1200px vẫn thấy title project |

## Hướng dẫn làm

Đọc mục 14 của ba ngày. Chạy lint và build. Sửa chỉ lệch tiêu chí. Viết ba câu vào mục 14:

1. Ô chung không gọi API.
2. `htmlFor` trùng `id`. Lỗi có chữ.
3. Trang hẹp xuống dòng hoặc cuộn trong bảng, không `overflow-x: hidden` trên `body` để che.

## Cách đọc mục 6–9

Quy ước: [../README.md](../README.md#cách-đọc-mục-69).

---

## 6. Việc cần làm (phân công học)

### Task checklist — mục 6

- [x] Đã rà mục 14 của Ngày 25–27.
- [x] Đã trả lời ba câu.

---

## 7. Frontend (Next.js)

### Task checklist — Frontend

- [x] Build exit 0, hoặc mục 14 ghi lỗi.
- [x] Ba tiêu chí nhãn, bàn phím, 375px là đạt hoặc chưa.

---

## 8. Backend (Express API)

### Task checklist — Backend

- [x] Không có route mới trong diff của Phase 4.

---

## 9. PostgreSQL

### Task checklist — PostgreSQL

- [x] Không migration.

---

## 10. Kiểm tra

### Task checklist — Kiểm tra tổng

- [x] Lint và build có exit code.
- [x] Mỗi dòng bảng mục 5 là đạt hoặc chưa.

## 11. Checklist tổng

- [x] Mục 6–10 đạt, hoặc «Chưa xong» liệt kê đúng blocker.
- [x] Không ghi Phase 4 xong khi còn một tiêu chí quan trọng chưa đạt.

## 12. Câu hỏi ôn

1. Component ô có được gọi `apiFetch` không?
2. Lỗi chỉ đổi màu viền có đạt không?
3. `overflow-x: hidden` trên `body` có được dùng để qua bài 375px không?

## 13. Lỗi hay gặp

- Build thoát 0 nhưng chưa bấm Tab.
- Đo 375px trên trang chủ rồi bỏ qua `/admin`.
- Tách component làm mất CSRF nên login thành 403 và tưởng sai mật khẩu.

## 14. Báo cáo hoàn thành

Lần 1, 2026-12-09. Đạt.

- Đã sửa file: không sửa code trong lần đối chiếu này.
- Lệnh đã chạy và kết quả: `npm run lint` thoát 0. `npm run build` thoát 0. Không chạy lại typecheck: Ngày 25–27 không sửa file trong `apps/api`. Typecheck Ngày 24 đã thoát 0. Không `db:setup`, không `DROP`. `cookies.txt` untracked, không staged. `apps/api/.env` không có trong `git status`. Không có migration `007`. Schema dừng ở `006`.
- Bảng mục 5:
  - Ô chung: đạt. Login và signup dùng `TextField`. `text-field.tsx` không gọi `apiFetch`.
  - API: đạt. Ngày 25: sai mật khẩu hiện «Email hoặc mật khẩu không đúng». Email mới `users` 23→24. Trùng email «Email đã tồn tại», `users` vẫn 24.
  - Nhãn: đạt. Ngày 26: `htmlFor` trùng `id`. Bấm nhãn thì focus vào ô.
  - Lỗi: đạt. Ngày 26: 409 là chữ «Email đã tồn tại».
  - Bàn phím: đạt. Ngày 26: Tab tới nút gửi. Nút login là `button` `type="submit"`.
  - Hẹp: đạt. Ngày 27: `/`, `/projects`, `/admin` ở 375px không tràn. `body` là `overflow-x: visible`.
  - Rộng: đạt. Ngày 27: 1200px title «UI Lab» còn, card rộng 720.
- Ba câu:
  1. Ô chung không gọi API.
  2. `htmlFor` trùng `id`. Lỗi có chữ.
  3. Trang hẹp xuống dòng hoặc cuộn trong bảng, không `overflow-x: hidden` trên `body` để che.
- Đã chốt:
  - Ôn 1: component ô không gọi `apiFetch`.
  - Ôn 2: lỗi chỉ đổi màu viền thì không đạt.
  - Ôn 3: không dùng `overflow-x: hidden` trên `body` để qua bài 375px.
- Chưa xong:

## 15. Ngày kế

Phase 5, Ngày 29: rà CSRF, cookie, và chỗ trả hash. Chỉ bắt đầu khi tiêu chí mục 5 đã đạt và bạn yêu cầu.
