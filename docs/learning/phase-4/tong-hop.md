# Tổng hợp Phase 4

Đọc file này khi cần nhớ lại Ngày 25–28. Mỗi mục đứng một mình. Phân trang, transaction xóa và audit nằm ở [../phase-3/tong-hop.md](../phase-3/tong-hop.md). Ngày 29 trở đi không nằm ở đây.

Ngày cập nhật: 2026-12-09.

## Ô chung không gọi API

`TextField` trong `components/text-field.tsx` chỉ nhận chữ và hiện chữ. Login và signup import component này. File ô không có `apiFetch`.

Form cha giữ `onSubmit`. Khi bấm gửi, form cha gọi `apiFetch`. Login gọi `/auth/login`. Signup gọi `/auth/register`. `apiFetch` tự gửi CSRF.

Ngày 25, ô trống trên `/login` không gọi `/auth/login`, hiện «Email hoặc mật khẩu không hợp lệ», vẫn ở `/login`. Sai mật khẩu hiện «Email hoặc mật khẩu không đúng», không vào `/account`. Email mới làm `users` từ 23 lên 24. Đăng ký lại cùng email hiện «Email đã tồn tại», `users` vẫn 24.

**Nếu để ô tự gọi API.** Mỗi form một URL. Ô không biết form nào đang gửi, và dễ bỏ header CSRF. Login lúc đó thành 403 dù mật khẩu đúng.

**Câu hỏi.** Component ô có gọi `apiFetch` không?

**Đáp án.** Không. Form cha gọi lúc submit.

## Nhãn và chữ lỗi

Nhãn gắn ô khi `htmlFor` trùng `id` của input. Trong `TextField`, cả hai dùng `id ?? name`:

```tsx
<label htmlFor={id ?? name}>{label}</label>
<input id={id ?? name} />
```

Bấm nhãn thì focus vào ô đó. `htmlFor` trỏ id khác thì bấm nhãn không đưa focus vào ô.

Lỗi phải là chữ. Ngày 26, email đã có hiện «Email đã tồn tại» ở vùng `role="status"`. Câu đó là lỗi chung của form, không gắn `aria-describedby` vào một ô. Nút gửi là `button` `type="submit"`. Tab tới nút đó.

**Nếu chỉ tô viền đỏ.** Người không phân biệt màu không biết sai gì.

**Câu hỏi.** Lỗi chỉ đổi màu viền có đạt Ngày 26 không?

**Đáp án.** Không. Phải có câu chữ.

## Trang 375px

Ngày 27 đo ba URL ở bề ngang 375px. `/` không tràn. `/projects` không tràn, card «UI Lab» rộng 327. `/admin` không tràn, hàng rộng 375, bảng lượt truy cập rộng 375. `body` là `overflow-x: visible`.

Hàng nút trên `/admin/projects` dùng `max-w-md w-full` và `flex-wrap`. Hàng «UI Lab»: «Xóa» từ 348 đến 375, vẫn trong màn. Hàng «Next Notesss» xuống dòng.

Bảng được cuộn trong khung của bảng khi bảng rộng hơn khung. Cả trang không cuộn ngang. `overflow-x: hidden` trên `body` giấu phần bị cắt, không dùng để qua bài.

Ở 1200px, title «UI Lab» còn, card rộng 720.

`max-width: 100%` trên ô lấy bề ngang của phần tử đang bọc input. Ô không rộng hơn khung đó.

**Nếu giấu nút xóa ở 375px.** Màn hẹp mất tính năng xóa.

**Câu hỏi.** Chỗ nào được cuộn ngang?

**Đáp án.** Chỉ khung bảng. Cả trang không cuộn ngang.

## Hai lệnh đối chiếu

Ngày 28 không thêm component và không thêm route. Từ root repo, ngày 2026-12-09:

```bash
npm run lint
npm run build
```

Cả hai thoát 0. Không chạy lại typecheck: Ngày 25–27 không sửa file trong `apps/api`. Typecheck Ngày 24 đã thoát 0. Bảy dòng trong bảng mục 5 của `day-28.md` đều đạt: ô chung, API, nhãn, lỗi, bàn phím, hẹp, rộng. `apps/api/.env` không nằm trong `git status`. `cookies.txt` untracked, không staged. Không `db:setup`, không `DROP`. Không có migration `007`. Schema dừng ở `006`.

**Nếu thấy build thoát 0 là Phase 4 xong.** Một trang admin còn tràn ngang, hoặc lỗi chỉ còn màu, vẫn là chưa đạt.

**Câu hỏi.** Ngày 28 có file migration mới không?

**Đáp án.** Không. Schema vẫn dừng ở `006`.

## Việc không làm trong Phase 4

Không thư viện UI. Không thư viện a11y. Không route mới. Không migration. Không `overflow-x: hidden` trên `body`. Rà CSRF, cookie và chỗ trả hash là Phase 5, ghi ở [../phase-5/tong-hop.md](../phase-5/tong-hop.md).
