# Status & context

Cập nhật: 2026-12-10

## Tiếp tục chat mới — đọc trước

1. Kiến trúc: `docs/architecture.md`
2. Lịch Phase 1: `ROADMAP.md`
3. Bài học: `docs/learning/README.md` → ngày hiện tại
4. **Tiến độ:** Ngày 1–31 **đạt**. Phase 1 đóng. Phase 2 đối chiếu xong. Phase 3 đóng. Phase 4 đóng. Ngày 25 đạt: ô dùng chung. Ngày 26 đạt: nhãn và chữ lỗi. Ngày 27 đạt: ba trang ở 375px không tràn. Ngày 28 đạt: bảy tiêu chí. Ngày 29 đạt: bảy dòng bảng đúng. Ôn 1–3 chốt. Login từ máy này có thể 429 đến hết cửa sổ 15 phút. Ngày 30 đạt: `throw=1` là 503 đúng câu. Stack ở log. Ngày 31 đạt: tám tiêu chí. Phase 5 đóng. Ngày 32 lần 3 chưa đạt: job `ci` kết luận `SUCCESS`, run `48510274282`. Chưa thử job đỏ. Bài nằm trong `docs/learning/phase-1/` … `phase-6/`.
5. **Cách làm với mentor:** user tự code. «Bắt đầu Ngày N» = giảng theo `docs/learning/phase-P/day-N.md`, không viết code. Ngày 1–15 ở `phase-1`, 16–20 ở `phase-2`, 21–24 ở `phase-3`, 25–28 ở `phase-4`, 29–31 ở `phase-5`, 32–33 ở `phase-6`. Giải thích khi được hỏi. Cuối bài review (tick checklist, mục 14, «Chưa xong»). Chỉ viết code khi user nói rõ «hãy code» hoặc bảo sửa một lỗi cụ thể. Khi review, mỗi lần một câu ôn rồi chờ trả lời.
6. **Ngày 6 đạt đủ** (2026-11-04, lần 4). Cookie `sid` `maxAge` 7 ngày, `session.expire` khớp 7 ngày. `GET /auth/me` không session thì `return` 401. Form hiện câu 429. Câu ôn 1–3 đã chốt. Login đúng mật khẩu từ localhost đang bị limiter 5 lần / 15 phút cho đến khi hết cửa sổ hoặc restart `npm run dev:api`.

## Status

Portfolio + API đọc PostgreSQL (Neon). Public chỉ trả project `status = 'published'`.

- FE: Next.js 16.3.6 App Router, React 19, TS, Tailwind 4, UI tiếng Việt.
- BE: Express 5 trong `apps/api`, `pg`, cổng 4000.
- DB: Neon `fullstack-project` (Singapore, PG 18). `DATABASE_URL` trong `apps/api/.env` (gitignored). Host pooled, `sslmode=verify-full`.
- Auth: register, login, logout, `GET /auth/me` đã khép. Login đúng mật khẩu **200 body rỗng**, rồi `regenerate` và ghi `userId`. Cookie `sid` `maxAge` 7 ngày. `GET /auth/me` trả `id`, `email`, `name`, `role` (không hash), không session thì 401 và `return`. Email lạ và mật khẩu sai cùng **401** `Email hoặc mật khẩu không đúng`. Logout **204**, `destroy` rồi `clearCookie("sid")`. Rate limit login: 5 lần / 15 phút, `skipSuccessfulRequests: true`. CSRF: cookie `csrf` không HttpOnly, `sid` HttpOnly, `SameSite=Lax`, `Secure` chỉ production. Admin: `GET /admin/whoami` không cookie 401, user thường 403, admin 204. Script `admin:create` đã chạy trên Neon `fullstack-project`: không nâng user, tạo `day7.admin.1@example.com`, chạy lại thoát 0. Google: hủy và state sai đều 302 về `/login`. Lần Google thứ hai lúc 13:47 không thêm user. `users` 23, `oauth_accounts` 1. 2026-11-26 nhánh email đã có mật khẩu đạt theo đọc code, không signup mới. Analytics: Ngày 13 đạt. `POST /analytics/page-view` ghi một dòng mỗi path, mỗi khách, mỗi ngày UTC. Admin không ghi.
- Repo: [hoamiz/fullstack-project](https://github.com/hoamiz/fullstack-project) `main`. Working tree có thể có file docs chưa commit.

Route: `/`, `/projects`, `/projects/[slug]` (+ `not-found`, `error.tsx`), `/signup`, `/login` (có form), `/account` (client, chưa đăng nhập thì về `/login`). Slug mẫu: `next-notes`, `ui-lab`, `api-sketch`.

## Dữ liệu & API

- `projects`: có cột `status` (`draft`|`published`), migration `apps/api/db/migrations/001_add_project_status.sql`, bảng `schema_migrations`.
- Public SQL trong `apps/api/src/projects.ts`: `WHERE status = 'published'` (list + detail).
- FE: `lib/projects.ts` fetch API; 404 → `notFound()`. Không đổi contract JSON Ngày 1.
- Bảng `users` (migration `002_add_user.sql`). Review Ngày 3 có 10 dòng. Ngày 5 thêm `day5.*`. Review Ngày 6 thêm `day6.review.*`, `day6.ui.*`, `day6.signup.ui@example.com`. Review Ngày 7 thêm `day7.review.1@example.com` (`role = user`, whoami 403) và `day7.admin.1@example.com` (`role = admin`, whoami 204). Script không nâng email user. Không giả định count. Không chạy lại `db:setup`/seed (`ON CONFLICT DO UPDATE` ghi đè). Dùng `npm run db:migrate`. Không `SELECT` email kèm hash nếu chưa được user chấp nhận.
- CORS: `apps/api/src/server.ts`, origin `http://localhost:3000`, `credentials: true`. Package `cors` nằm trong `apps/api`.

## Phase 1 đã chốt, phần còn lại

- Session PostgreSQL, cookie và CSRF đã code ở Ngày 4–5. CORS credentials đã bật từ Ngày 3. UI login, admin, Google OIDC, analytics đã có ở Ngày 6–14.
- Argon2id và Zod FE+BE đã có ở đăng ký. Google OIDC đã có redirect, PKCE, `state`, callback đổi code. Ngày 9 đạt.
- Admin: tạo project tối thiểu + publish/hide; script local tạo admin; không API nâng quyền.
- Neon branch test: chỉ khi user xác nhận từng lần.

## Học tập

- Phase 1 đóng, Ngày 1–15, file trong `docs/learning/phase-1/`. Ngày 16 đạt. Ngày 17 đạt. Ngày 18 đạt. Ngày 19 đạt. Ngày 20 đạt. Phase 2 đối chiếu xong. Ngày 21 đạt. Ngày 22 đạt. Ngày 23 đạt. Ngày 24 đạt. Phase 3 đóng. Ngày 25 đạt. Ngày 26 đạt. Ngày 27 đạt. Ngày 28 đạt. Phase 4 đóng. Ngày 29 đạt. Ngày 30 đạt. Ngày 31 đạt. Phase 5 đóng. Ngày 32 lần 3 chưa đạt. Mỗi phase một thư mục `phase-2/` … `phase-6/`.
- Ngày 1 khép: migration status, API lọc published, HTTP draft `ui-lab` → 404 rồi restore → 200; câu hỏi ôn đạt; «Chưa xong» trống.
- Ngày 2 khép: `POST /auth/register`, Argon2id, bảng `users`. Câu hỏi ôn đạt. «Chưa xong» trống.
- Ngày 3 khép: trang `/signup`, CORS, 409 không tăng `users`. Câu hỏi ôn đạt. «Chưa xong» trống.
- Ngày 4 khép: session PostgreSQL, cookie `sid` HttpOnly, cookie `csrf` không HttpOnly, CSRF 403/204. Câu hỏi ôn đạt. «Chưa xong» trống.
- Ngày 5 khép: login 200 ghi `userId`, logout 204, 401 chung, rate limit 5 lần / 15 phút. Câu hỏi ôn đạt. «Chưa xong» trống.
- Ngày 6 khép: `/login`, `/account`, `GET /auth/me`, cookie `sid` 7 ngày, 429 trên form. Câu hỏi ôn đạt. «Chưa xong» trống.
- Ngày 7 khép: 401/403/204 trên `GET /admin/whoami`. Script admin trên Neon, không nâng user, chạy lại thoát 0. Câu hỏi ôn đạt. «Chưa xong» trống.
- Ngày 8 khép: redirect Google, PKCE, `state` 400/501, nút `/login`. Chưa đổi code. Câu hỏi ôn đạt. «Chưa xong» trống.

## Lệnh

```bash
npm run dev:fe      # :3000
npm run dev:api     # :4000
npm run db:migrate  # migration chưa áp dụng
npm run db:setup    # chỉ môi trường trống (tránh khi đã có data)
npm run lint
npm run build
cd apps/api && npm run typecheck
```

## Thay đổi gần đây

- 2026-12-10: Job `ci` kết luận `SUCCESS`, 1 phút 30 giây. Run [48510274282](https://github.com/hoamiz/fullstack-project/actions/runs/48510274282), commit `70d42a5`. Chưa thử job đỏ.
- 2026-12-10: Chuyển `ci.yml` từ `lib/.github/workflows/` ra `.github/workflows/ci.yml`. URL Actions chưa có.
- 2026-12-10: Review Ngày 32 lần 3, chưa đạt. `lib/.github/workflows/ci.yml` có đủ bước, commit `538fc64`. Actions workflows và runs `total_count` 0. `docs/learning/phase-6/day-32.md`, `CONTEXT.md`.
- 2026-12-10: Review Ngày 32 lần 2, chưa đạt. `lib/.github/workflows/ci.yml` trống. Actions `total_count` 0. `docs/learning/phase-6/day-32.md`, `CONTEXT.md`.
- 2026-12-10: Review Ngày 32 lần 1, chưa đạt. Chưa có `.github/workflows/ci.yml`. Actions `total_count` 0. Không bịa URL. `docs/learning/phase-6/day-32.md`, `CONTEXT.md`.
- 2026-12-10: Ngày 31 đạt. Ôn 1–3 chốt. «Chưa xong» trống. Thêm `docs/learning/phase-5/tong-hop.md`. Phase 5 đóng. Ngày 32 chưa làm.
- 2026-12-10: Review Ngày 31 lần 1, chưa đạt. Lint 0, typecheck 0, build 0. Tám tiêu chí đạt. Ôn chưa trả lời. `docs/learning/phase-5/day-31.md`, `CONTEXT.md`.
- 2026-12-10: Ngày 30 đạt. Mục 6 chốt: stack ở log. Ôn 1–3 đã chốt. «Chưa xong» trống. `docs/learning/phase-5/day-30.md`, `CONTEXT.md`.
- 2026-12-10: Ngày 30 ôn 1–3 chốt. Mục 6 chưa trả lời. `docs/learning/phase-5/day-30.md`, `CONTEXT.md`.
- 2026-12-10: Review Ngày 30 lần 4, chưa đạt. Typecheck 0. `throw=1` 503 «Không đọc được database». Log có `Error: day30`, không có URL database. Chưa bật production. Mục 6 chưa trả lời. `docs/learning/phase-5/day-30.md`, `CONTEXT.md`.
- 2026-12-10: Review Ngày 30 lần 3, chưa đạt. Typecheck 0. `throw=2` 200. `throw=1` log `Error: day30` rồi `ERR_HTTP_HEADERS_SENT`. Không `return` sau `next`. Điều kiện là khác development. Mục 6 chưa trả lời. `docs/learning/phase-5/day-30.md`, `CONTEXT.md`.
- 2026-12-10: Review Ngày 30 lần 2, chưa đạt. Typecheck 0. `throw` là `z.optional(z.boolean())`. `?throw=1` và `?throw=true` đều 400. Route chưa gọi `next`. Mục 6 chưa trả lời. `docs/learning/phase-5/day-30.md`, `CONTEXT.md`.
- 2026-12-10: Review Ngày 30 lần 1, chưa đạt. Typecheck 0. `GET /projects` 200, 6 project. `?throw=1` 400 vì Zod strict. Chưa có `next(error)`. Mục 6 chưa trả lời. `docs/learning/phase-5/day-30.md`, `CONTEXT.md`.
- 2026-12-10: Ngày 29 đạt. Ôn 1–3 chốt. «Chưa xong» trống. Không sửa code. Lần sai thứ 6 là 429, không restart API. `docs/learning/phase-5/day-29.md`, `CONTEXT.md`.
- 2026-12-10: Ngày 29 ôn 3 chốt. Ôn 1 chưa chốt: dòng 67–73 ghi cookie, POST dừng ở so header. Ôn 2 chưa chốt. `docs/learning/phase-5/day-29.md`, `CONTEXT.md`.
- 2026-12-10: Review Ngày 29 lần 1, chưa đạt. Không sửa code. Bảy dòng bảng đúng. Lần sai thứ 6 là 429, đã dừng, không restart API. Ôn chưa trả lời. `docs/learning/phase-5/day-29.md`, `CONTEXT.md`.
- 2026-12-09: Ngày 28 đạt. Ôn 1–3 chốt. «Chưa xong» trống. Thêm `docs/learning/phase-4/tong-hop.md`. Phase 4 đóng. Ngày 29 chưa làm.
- 2026-12-09: Review Ngày 28 lần 1, chưa đạt. Lint 0, build 0. Bảy tiêu chí mục 5 đạt. Không chạy lại typecheck. Ôn 1–3 chưa trả lời. `docs/learning/phase-4/day-28.md`, `CONTEXT.md`.
- 2026-12-09: Ngày 27 đạt. Ôn 3 chốt: `max-width: 100%` lấy bề ngang của phần tử bọc input. Mục 6 và ôn 1–3 đã chốt. «Chưa xong» trống. `docs/learning/phase-4/day-27.md`, `CONTEXT.md`.
- 2026-12-09: Ngày 27 ôn 3 vẫn chưa chốt. Câu «rộng hơn bề ngang của trang». `100%` lấy theo khung bọc ô. `docs/learning/phase-4/day-27.md`, `CONTEXT.md`.
- 2026-12-09: Ngày 27 ôn 1–2 chốt. Ôn 3 chưa chốt: `max-width: 100%` không chặn chữ gõ dài hơn ô. `docs/learning/phase-4/day-27.md`, `CONTEXT.md`.
- 2026-12-09: Ngày 27 mục 6 chốt. Chỉ khung bảng được cuộn ngang. Mục 13 là lỗi hay gặp, không phải câu hỏi. Ôn 1–3 chưa trả lời. `docs/learning/phase-4/day-27.md`, `CONTEXT.md`.
- 2026-12-09: Review Ngày 27 lần 2, chưa đạt. Build 0. Ba trang ở 375px không tràn. «Xóa» nằm trong 375. Mục 6 chưa trả lời. `docs/learning/phase-4/day-27.md`, `CONTEXT.md`.
- 2026-12-09: Review Ngày 27 lần 1, chưa đạt. Build 0. `/` và `/projects` ở 375px không tràn. `/admin` tràn 73px vì hàng `w-md` rộng 448. «Xóa» trên `/admin/projects` nằm ngoài 375. Mục 6 chưa trả lời. `docs/learning/phase-4/day-27.md`, `CONTEXT.md`.
- 2026-12-09: Ngày 26 đạt. Câu 409 là lỗi chung của form, nằm ở `role="status"`, không gắn `aria-describedby` vào một ô. Mục 6 và ôn 1–3 đã chốt. «Chưa xong» trống. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-09: Review Ngày 26 lần 10, chưa đạt. Build 0. Form trống không văng, từng ô trỏ đúng id lỗi. 409 hiện «Email đã tồn tại» nhưng không input nào trỏ `error-message`. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-09: Review Ngày 26 lần 9, chưa đạt. Build 0. Dòng `FormError` đã kiểm tra key. Dòng `hasError` vẫn đọc `.length` khi `confirmPassword` không có, trang văng. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-09: Review Ngày 26 lần 8, chưa đạt. Build 0. Signup vừa mở không còn div lỗi rỗng. Bỏ trống gửi thì trang văng vì `confirmPassword` không còn trong state. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-09: Review Ngày 26 lần 7, chưa đạt. Build 0. Signup vừa mở còn bốn div lỗi rỗng. Bỏ trống gửi thì trang văng vì `errorMessage.error` là `undefined`. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-09: Review Ngày 26 lần 6, chưa đạt. Build 0. Login trỏ đúng `email-error` và `password-error`. Signup vừa mở có div lỗi rỗng. Ô xác nhận trỏ id không có. 409 gọi `.join` trên chuỗi, trang văng. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-09: Review Ngày 26 lần 5, chưa đạt. Build 0. Login chưa gửi không gắn `aria-describedby`. Có lỗi thì input trỏ `error-message`, div lỗi dùng id khác. 409 không văng và không hiện câu. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-08: Review Ngày 26 lần 4, chưa đạt. Build 0. Mục 6 và ôn 1–3 chốt. Login div lỗi không có id. Signup id lỗi trùng id input. Email đã có làm trang văng, câu 409 không hiện. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-08: Review Ngày 26 lần 3, chưa đạt. Build 0. Chưa có lỗi thì input không gắn `aria-describedby`. Khi có lỗi, input trỏ `error-message`, phần tử có `id="error-message-0"`. Signup năm câu cùng id. Mục 6 chưa trả lời. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-08: Review Ngày 26 lần 2, chưa đạt. Build 0. `htmlFor` trùng `id`. Title có nhãn. Input luôn trỏ `error-message` kể cả khi id chưa có. Signup bỏ trống có năm phần tử cùng id. Mục 6 chưa trả lời. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-08: Review Ngày 26 lần 1, chưa đạt. Build 0. Nhãn login và signup focus đúng ô. 401 và 409 giữ câu cũ. Title form sửa không có nhãn. `aria-describedby` không nằm trên input. Mục 6 chưa trả lời. `docs/learning/phase-4/day-26.md`, `CONTEXT.md`.
- 2026-12-04: Ngày 25 đạt. Ôn 1–3 chốt. «Chưa xong» trống. `docs/learning/phase-4/day-25.md`, `CONTEXT.md`.
- 2026-12-04: Review Ngày 25 lần 1, chưa đạt. Build 0. Login 401 giữ câu cũ. Đăng ký mới `users` 23→24, trùng email vẫn 24. Ôn chưa trả lời. `docs/learning/phase-4/day-25.md`, `CONTEXT.md`.
- 2026-12-04: Viết lại lời Ngày 25 cho dễ đọc. Việc phải làm giữ nguyên. `docs/learning/phase-4/day-25.md`, `CONTEXT.md`.
- 2026-12-04: Sửa lời Ngày 30. `handleError` đang ba tham số. Việc đầu của ngày là thêm `_next`, rồi mới `throw=1`. Không sửa `server.ts`. `docs/learning/phase-5/day-30.md`, `CONTEXT.md`.
- 2026-12-03: Thêm `docs/learning/phase-3/tong-hop.md`. Quy tắc `.cursor/rules/phase-summary.mdc` viết bản ôn khi phase sau đóng. `docs/learning/README.md`, `docs/learning/phase-2/tong-hop.md`, `CONTEXT.md`.
- 2026-12-03: Ngày 24 đạt. Ba câu bước 4 ghi vào mục 14. Ôn 1–3 chốt. «Chưa xong» trống. Phase 3 đóng. `docs/learning/phase-3/day-24.md`, `CONTEXT.md`.
- 2026-12-03: Ngày 24 ôn 2 chốt. Index `created_at` khi `Seq Scan` và `page_views` lớn hơn 1000. Ba câu bước 4 còn mở. `docs/learning/phase-3/day-24.md`, `CONTEXT.md`.
- 2026-12-03: Ngày 24 ôn 1 và 3 chốt. Ôn 2 chưa chốt: thiếu ngưỡng `page_views` lớn hơn 1000. `docs/learning/phase-3/day-24.md`, `CONTEXT.md`.
- 2026-12-03: Review Ngày 24 lần 1, chưa đạt. Lint 0, typecheck 0, build 0. Chín tiêu chí khớp Ngày 21–23. Ba câu chưa trả lời. `docs/learning/phase-3/day-24.md`, `CONTEXT.md`.
- 2026-12-03: Ngày 23 đạt. Mục 6 và ôn 1–3 chốt. «Chưa xong» trống. `docs/learning/phase-3/day-23.md`, `CONTEXT.md`.
- 2026-12-03: Review Ngày 23 lần 4, chưa đạt. `day23-ok` không header vẫn 404, project còn, audit 3. `docs/learning/phase-3/day-23.md`, `CONTEXT.md`.
- 2026-12-02: Ngày 22 đạt. Plan `Seq Scan`, không thêm index. Mục 6 và ôn 1–3 chốt. «Chưa xong» trống. `docs/learning/phase-3/day-22.md`, `CONTEXT.md`.
- 2026-12-02: Ngày 21 đạt. Mục 6 và ôn 1–3 chốt. «Chưa xong» trống. `docs/learning/phase-3/day-21.md`, `CONTEXT.md`.
- 2026-12-01: Thêm `docs/learning/phase-2/tong-hop.md`, bản ôn PUT, form, xóa, `sort_order`. `README.md`, `CONTEXT.md`.
- 2026-12-01: Ngày 20 đạt. Lint 0, typecheck 0, build 0. Tám tiêu chí Phase 2 đạt. Ôn 1–3 chốt. «Chưa xong» trống. `docs/learning/phase-2/day-20.md`, `CONTEXT.md`.
- 2026-11-27: Review Ngày 16 lần 1, chưa đạt. Typecheck 0. Khách PUT là 403 CSRF. `year` nhận 1900 và số thập phân thành 500. `docs/learning/phase-2/day-16.md`, `CONTEXT.md`.
- 2026-11-27: Thêm `docs/learning/phase-1/tong-hop.md`, bài ôn Next.js, Express, PostgreSQL và kỹ thuật handler Phase 1. `README.md`, `CONTEXT.md`.
- 2026-11-26: Bỏ qua nhánh Google cùng email đã có mật khẩu. Không thử tay, không đánh dấu đạt. Phase 1 đóng. `docs/learning/phase-1/day-15.md`, `CONTEXT.md`.
- 2026-11-25: Ngày 15 đạt, lần 6. `build:api` thoát 0. 15 file `.js` trong `apps/api/dist`, `src` không còn `.js`. Phase 1 chưa đóng vì Google cùng email chưa thử tay. `docs/learning/phase-1/day-15.md`, `CONTEXT.md`.
- 2026-11-25: Review Ngày 15 lần 5, chưa đạt. `rootDir` và `outDir` ngoài `compilerOptions`. `tsc --showConfig` không thấy hai key đó. `docs/learning/phase-1/day-15.md`, `CONTEXT.md`.
- 2026-11-25: Review Ngày 15 lần 4, chưa đạt. `build:api` thoát 0. 15 file `.js` nằm trong `apps/api/src`. `docs/learning/phase-1/day-15.md`, `CONTEXT.md`.
- 2026-11-25: Ngày 15 đạt, lần 3. Lint 0, typecheck 0, build 0. Phase 1 chưa đóng vì Google cùng email chưa thử tay. `docs/learning/phase-1/day-15.md`, `CONTEXT.md`.
- 2026-11-25: Review Ngày 15 lần 2, chưa đạt. Lint 0. `getAdminProject(req, res, next)` không khớp chữ ký. `docs/learning/phase-1/day-15.md`, `CONTEXT.md`.
- 2026-11-25: Ngày 15 câu ôn 1–3 chốt. Lint vẫn thoát 1. `docs/learning/phase-1/day-15.md`, `CONTEXT.md`.
- 2026-11-25: Review Ngày 15 lần 1, chưa đạt. Lint 1, typecheck 0, build 0, `build:api` thiếu script. `docs/learning/phase-1/day-15.md`, `CONTEXT.md`.
- 2026-11-25: Ngày 14 câu ôn 1–3 chốt. Reset giữ lịch sử. Admin mở trang public không tăng dashboard. `docs/learning/phase-1/day-14.md`, `CONTEXT.md`.
- 2026-11-23: Ngày 14 đạt, lần 5. Hộp thoại nói số về 0 và view cũ vẫn còn. `docs/learning/phase-1/day-14.md`, `CONTEXT.md`.
- 2026-11-23: Review Ngày 14 lần 4, chưa đạt. UI đủ tổng, bảng ngày, project. Câu xác nhận thiếu phần view cũ vẫn còn. `docs/learning/phase-1/day-14.md`, `CONTEXT.md`.
- 2026-11-23: Review Ngày 14 lần 3, chưa đạt. UI có tổng và project. Thiếu bảng theo ngày và câu xác nhận. `docs/learning/phase-1/day-14.md`, `CONTEXT.md`.
- 2026-11-23: Review Ngày 14 lần 2, chưa đạt. API reset đúng. UI giấu tổng khi bằng 0 và chưa vẽ project. `docs/learning/phase-1/day-14.md`, `CONTEXT.md`.
- 2026-11-23: Review Ngày 14 lần 1, chưa đạt. Chưa có period thì GET ném lỗi. Reset dùng nhiều lệnh trong một `pool.query`. `docs/learning/phase-1/day-14.md`, `CONTEXT.md`.
- 2026-11-13: Ngày 13 đạt, lần 12. Khách ghi một lần, admin không ghi. `docs/learning/phase-1/day-13.md`, `CONTEXT.md`.
- 2026-11-13: Review Ngày 13 lần 11, chưa đạt. Cookie đủ, thiếu header `X-CSRF-Token`. `docs/learning/phase-1/day-13.md`, `CONTEXT.md`.
- 2026-11-13: Review Ngày 13 lần 10, chưa đạt. JSX đã gắn recorder. Route vẫn gửi `Cookie` chỉ có `vid`. `docs/learning/phase-1/day-13.md`, `CONTEXT.md`.
- 2026-11-13: Review Ngày 13 lần 9, chưa đạt. Route 204, API 403 vì `Cookie` chỉ có `vid`. `docs/learning/phase-1/day-13.md`, `CONTEXT.md`.
- 2026-11-13: Review Ngày 13 lần 8, chưa đạt. `route.ts` không có `POST`, trang gọi component như hàm. `docs/learning/phase-1/day-13.md`, `CONTEXT.md`.
- 2026-11-13: Review Ngày 13 lần 7, chưa đạt. `cookies().set` trong Server Component bị Next 16 chặn. `docs/learning/phase-1/day-13.md`, `CONTEXT.md`.
- 2026-11-13: Review Ngày 13 lần 6, chưa đạt. Trang gọi đúng API. Lần đầu thiếu cookie nên không ghi ổn định. `docs/learning/phase-1/day-13.md`, `CONTEXT.md`.
- 2026-11-11: Ngày 11 đạt. Mục 6: slug chữ thường, số, gạch ngang ở giữa. Admin từ `admin:create` đã chạy Ngày 7. `docs/learning/phase-1/day-11.md`, `CONTEXT.md`.
- 2026-11-10: Ngày 10 đạt. Câu ôn 1–3 đúng. Nút khách về `/` và không xóa session. `users` 23. `docs/learning/phase-1/day-10.md`, `CONTEXT.md`.
- 2026-11-10: Review Ngày 9 lần 4, chưa đạt. Hủy Google 302 và `/auth/me` 401. `users` 22, `oauth_accounts` 1, hash null. Câu ôn 1–2 đạt, câu 3 chưa. `docs/learning/phase-1/day-09.md`, `CONTEXT.md`.
- 2026-11-10: Review Ngày 9 lần 3, chưa đạt. Form hiện đúng hai câu tiếng Việt. Callback hủy và state sai vẫn trả JSON. `docs/learning/phase-1/day-09.md`, `CONTEXT.md`.
- 2026-11-10: Review Ngày 9 lần 2, chưa đạt. `RETURNING user_id` đúng. Hủy Google gửi JSON trước redirect, không có `Location`. State sai chỉ JSON 400. Trang login hiện `google_cancelled`. `docs/learning/phase-1/day-09.md`, `CONTEXT.md`.
- 2026-11-10: Review Ngày 9 lần 1, chưa đạt. `oauth_accounts` đã migrate, 0 dòng. Hủy Google 302. State sai gửi thêm JSON. `addOAuthAccount` trả id không có vì thiếu `RETURNING`. Login đọc sai query `error`. `docs/learning/phase-1/day-09.md`, `CONTEXT.md`.
- 2026-11-09: Ngày 8 đạt đủ. Providers `{"google":true}`, `/auth/google` 302 cổng 4000, không có verifier. Cache discovery ghi `Promise.resolve(conf)`. Lỗi thì `config = null`. `docs/learning/phase-1/day-08.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 8 lần 3, chưa đạt. Đủ env nhưng providers `{"google":false}` và `/auth/google` 503. `.then((config) => config = config)` không lưu kết quả discovery. `docs/learning/phase-1/day-08.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 8 lần 2, chưa đạt. Nút Google tới trang Google. Thiếu env: providers `false`, `/auth/google` 503, login mật khẩu 200. `users` 21 trước và sau state sai. Cache discovery chưa xóa khi lỗi. `docs/learning/phase-1/day-08.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 8 lần 1, chưa đạt. Redirect Google 302, callback 400/501. `/auth/providers` không `res.json`, `/login` không có nút. `docs/learning/phase-1/day-08.md`, `CONTEXT.md`.
- 2026-11-09: Ngày 7 đạt đủ. Neon `users`: user thường không bị nâng quyền; `day7.admin.1@example.com` login 200 và `GET /admin/whoami` 204; chạy lại script thoát 0, login vẫn 200. `docs/learning/phase-1/day-07.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 7 lần 7, chưa đạt. Terminal gán confirm một dòng riêng nên process con không thấy. `CONFIRM=yes` cùng URL giả, thiếu `ADMIN_*`, `ZodError` trước query. Chưa có 204. `docs/learning/phase-1/day-07.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 7 lần 6, chưa đạt. Email có khoảng trắng và chữ hoa thành `day7.admin@example.com`, rồi mới `SELECT` (thấy bằng `ECONNREFUSED` trên URL giả). Chưa chạy script lên Neon, chưa có 204. `docs/learning/phase-1/day-07.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 7 lần 5, chưa đạt. Mật khẩu `short` ra `ZodError`, không nối database. Email hoa thành chữ thường. Email có khoảng trắng vẫn «Email không hợp lệ» vì `email()` trước `trim()`. Chưa chạy script lên Neon. `docs/learning/phase-1/day-07.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 7 lần 4, chưa đạt. Ba nhánh script đúng thứ tự. Email chưa `trim`/`toLowerCase`. Mật khẩu `short` vẫn tới `SELECT` (`ECONNREFUSED` trên URL giả). Chưa chạy script lên Neon. `docs/learning/phase-1/day-07.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 7 lần 3, chưa đạt. Confirm thoát 1 trước database. `CONFIRM=yes` với `ADMIN_*` vẫn `ZodError` vì schema tìm `email`/`password`/`name`. Chưa chạy script lên Neon. `docs/learning/phase-1/day-07.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 7 lần 2, chưa đạt. Không cookie 401 đủ body. `day7.review.1@example.com` thì 403. Script vẫn `ZodError` trước câu confirm, chưa `INSERT`. `docs/learning/phase-1/day-07.md`, `CONTEXT.md`.
- 2026-11-09: Review Ngày 7 lần 1, chưa đạt. `GET /admin/whoami` không cookie 401 body cụt (`requireUser` gọi `next()`). Có `userId` thì không `next()`. Script thiếu `INSERT`, parse nhầm key env, confirm không chạy trước. Chưa chạy script lên Neon. `docs/learning/phase-1/day-07.md`, `CONTEXT.md`.
- 2026-11-04: Ngày 6 đạt đủ. `sid` 7 ngày, `GET /auth/me` có `return` sau 401, form hiện 429. Tiếp theo Ngày 7, chưa code. `docs/learning/phase-1/day-06.md`, `CONTEXT.md`.
- 2026-11-04: Review Ngày 6 lần 3, chưa đạt. Ba trạng thái UI, logout và đăng ký trình duyệt đã chạy. `sid` chưa `maxAge` 7 ngày. `GET /auth/me` thiếu `return`. `docs/learning/phase-1/day-06.md`, `CONTEXT.md`.
- 2026-11-04: Review Ngày 6 lần 2, chưa đạt. `/account` đã `"use client"`, 401 thì về `/login`. Form login 400 vì thiếu `Content-Type`. Login 200 body rỗng. `sid` chưa `maxAge`. `/auth/me` 200 có `id`, `email`, `name`, `role`. `docs/learning/phase-1/day-06.md`, `CONTEXT.md`.
- 2026-11-04: Review Ngày 6 lần 1, chưa đạt. `/account` thiếu `"use client"`. `GET /auth/me` thiếu `return`. `maxAge` 7 ngày đang ở cookie `csrf`, cookie `sid` chưa có. Helper gắn `Content-Type` khi header đã có. Login form chờ `data.status`. Typecheck API thoát 0. `docs/learning/phase-1/day-06.md`, `CONTEXT.md`.
- 2026-11-04: Lưu context sang chat mới. Ngày 1–5 đạt đủ. Ngày 6 chưa code. Signup trên trình duyệt vẫn 403. `CONTEXT.md`.
- 2026-10-28: Ngày 3 đạt đủ. `users` giữ 10 sau 409. Tiếp theo Ngày 4, chưa code. `docs/learning/phase-1/day-03.md`.
- 2026-10-28: «Bắt đầu Ngày N» chỉ là hướng dẫn các bước, không code. Ngày 3 chưa bắt đầu. `CONTEXT.md`.
- 2026-10-28: Ngày 2 đạt đủ. Tiếp theo Ngày 3, chưa code. `docs/learning/phase-1/day-02.md`.
- 2026-10-27: Chốt mentor chỉ review/đánh giá; user tự làm bài. Ngày 2 chưa bắt đầu. `CONTEXT.md`.
- 2026-10-27: Ngày 1 xong + review (HTTP draft). Format bài 2–15. `docs/architecture.md`.
- 2026-10-26: ROADMAP + 15 bài lý thuyết (bản đầu).
- 2026-09-28: API Express, nối Neon, FE fetch API.

Next.js bản này khác training data: trước khi sửa Next API, đọc `node_modules/next/dist/docs/`.
