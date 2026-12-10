# Tổng hợp Phase 1

Đọc file này khi cần nhớ lại. Mỗi mục đứng một mình. Ngày 16 trở đi không nằm ở đây. `PUT` sửa nội dung project là bài Phase 2.

Ngày cập nhật: 2026-11-27.

## Bản đồ một request

Một người mở `http://localhost:3000/projects/next-notes`. Trình duyệt nói chuyện với Next.js. Next.js nói chuyện với Express. Express mới chạy SQL. Trình duyệt không có chuỗi nối database.

```mermaid
flowchart LR
  Browser[TrinhDuyet] --> Next[Next_3000]
  Next --> API[Express_4000]
  API --> DB[(PostgreSQL)]
```

Ba vùng:

- Khách không có session. Khách xem project `published`. Khách không gọi được route admin.
- User đã đăng nhập, `role` là `user`. User xem trang của mình. User gọi admin thì 403.
- Admin có `role` là `admin`. Admin tạo project, đổi `draft` hoặc `published`, xem số, đặt lại mốc đếm.

Cookie tên `sid` do Express phát hành. Giá trị là mã phiên đã ký. Trong cookie không có role và không có `password_hash`. Hai thứ đó nằm trong bảng `users`.

**Câu hỏi.** Trình duyệt có chạy câu `SELECT` không?

**Đáp án.** Không. Chỉ Express, qua thư viện `pg`, chạy SQL.

## Next.js

### Server Component và Client Component

Trang danh sách project cần dữ liệu mới mỗi lần mở, và không cần ô gõ. Next.js chạy component đó trên server của mình, gọi Express, rồi gửi HTML về. Đó là Server Component.

Form đăng nhập cần nhớ chữ đang gõ. Việc đó chỉ có trong trình duyệt, bằng state React. File form có `"use client"`. Đó là Client Component.

`lib/projects.ts` dùng `fetch` tới `http://localhost:4000` với `cache: "no-store"`. `no-store` nghĩa là Next.js không giữ bản danh sách cũ. Tải lại trang là gọi API lại.

`lib/api.ts` đọc `document.cookie` để lấy cookie `csrf`. `document` chỉ có trong trình duyệt. Gọi `apiFetch` từ Server Component thì không có cookie đó, nên không gắn được header CSRF.

**Nếu bỏ.** Server Component gọi `apiFetch` thì đăng nhập hoặc ghi dữ liệu từ server Next thất bại. Form không `"use client"` thì không giữ được chữ trong ô.

**Câu hỏi.** Vì sao form login không dùng `lib/projects.ts`?

**Đáp án.** `lib/projects.ts` là fetch từ server Next, không gửi cookie phiên của người đang mở tab. Form login chạy trên trình duyệt và dùng `apiFetch`.

### Route Handler và cookie

Ghi cookie trong Server Component thì Next.js từ chối. Chỉ Route Handler, hoặc Server Action, được `cookies().set`.

Đếm lượt xem đi đường này. Trang server render một component client. Component đó `POST /page-view` trên Next. File `app/page-view/route.ts` gắn cookie `vid` và `csrf` nếu thiếu, rồi chuyển tiếp sang Express kèm header `X-CSRF-Token`. Express không trả cookie thẳng về trình duyệt, vì request đó do process Next gửi.

Link trong site dùng `next/link`, không dùng `<a href="/">`. Draft hoặc slug không có thì API 404, trang gọi `notFound()`.

**Nếu bỏ.** Ghi `vid` trong `app/page.tsx` thì Next.js ném lỗi. Dùng thẻ `a` cho trang nội bộ thì lint của Next.js báo lỗi.

**Câu hỏi.** Ai được gọi `cookies().set` trong bài đếm lượt xem?

**Đáp án.** Route Handler `app/page-view/route.ts`. Không phải component trang chủ.

## Express

Express 5 chạy trong `apps/api`, cổng 4000. Package là `"type": "module"`. File nguồn là `.ts`, nhưng câu `import` ghi đuôi `.js`, vì đó là tên file sau khi biên dịch.

Một request đi qua `apps/api/src/server.ts` theo đúng thứ tự dưới đây. Lớp trước không gọi `next()` thì lớp sau không chạy.

1. CORS chỉ nhận origin `http://localhost:3000` và `credentials: true`. Trình duyệt ở cổng khác bị chặn khi gửi cookie.
2. Session. Cookie tên `sid`, `httpOnly: true`, sống 7 ngày, `sameSite: "lax"`. `secure` chỉ khi `NODE_ENV` là production. Dữ liệu phiên nằm trong PostgreSQL, không nằm trong cookie.
3. `cookieParser` để đọc cookie `csrf` và `vid`.
4. JSON, tối đa 20kb.
5. CSRF. `GET`, `HEAD`, `OPTIONS` đi tiếp. Method khác phải có header `X-CSRF-Token` khớp cookie `csrf`. Cookie `csrf` cố ý `httpOnly: false` để JavaScript trên trang đọc và gửi lại.
6. Router `/projects`, `/admin`, `/auth`, `/analytics`.
7. Error handler.

```ts
const handleError: ErrorRequestHandler = (error, _req, res) => {
  console.error(error);
  res.status(503).json({ error: "Không đọc được database" });
};
```

Express chỉ coi một hàm là error handler khi hàm có bốn tham số. `next(error)` trong route khi đó thành JSON 503. Hàm ba tham số thì Express trả trang HTML lỗi của chính nó.

**Nếu bỏ.** Quên `return` sau `res.status(403)` thì code phía dưới vẫn chạy. Error handler ba tham số thì lỗi database thành HTML, không phải JSON.

**Câu hỏi.** POST login không có cookie nào thì dừng ở lớp nào?

**Đáp án.** Lớp CSRF, status 403, câu «CSRF token không hợp lệ». `requireUser` chưa chạy, nên không phải 401.

## PostgreSQL

Mọi giá trị từ request đi vào SQL bằng `$1`, `$2`, không nối vào chuỗi câu lệnh. Nối chuỗi thì một slug có dấu nháy có thể đổi nghĩa câu lệnh.

```sql
SELECT slug, title, summary, description, stack, year
FROM projects
WHERE slug = $1 AND status = 'published'
```

Cột `slug` là `UNIQUE`. Unique vừa cấm hai dòng cùng slug, vừa là index để tìm theo slug. `INSERT` đụng unique thì Postgres trả mã `23505`.

`INSERT ... ON CONFLICT DO NOTHING` dùng cho page view. Bộ ba `(path, viewer_key, view_date)` đã có thì câu lệnh im, không thêm dòng, không ném lỗi cho khách.

`timestamptz` là một mốc thời gian có múi giờ. Cột `analytics_periods.started_at` dùng kiểu này. So sánh `created_at >= $1` lấy các lượt xem từ mốc đó trở đi.

`audit_logs.actor_user_id` là khóa ngoại tới `users.id`. Không ghi được một actor không có trong `users`.

Hai lệnh ghi cần một client lấy từ `pool.connect()`. `BEGIN` mở transaction. `COMMIT` lưu cả hai. Lỗi thì `ROLLBACK` hủy cả hai. `client.release()` trong `finally` trả connection về pool. Nhét `BEGIN` và các `INSERT` vào một `pool.query` thì Postgres từ chối, vì prepared statement không chứa nhiều lệnh.

**Nếu bỏ.** Nối slug vào chuỗi SQL thì một input xấu đổi câu lệnh. Hai `pool.query` riêng cho hai `INSERT` thì một cái thành, một cái lỗi, dữ liệu lệch.

**Câu hỏi.** Unique trên `slug` chỉ để cấm trùng, hay còn giúp tìm?

**Đáp án.** Cả hai. Nó cấm hai dòng cùng slug và Postgres dùng index đó khi tìm theo slug.

## Zod

Zod kiểm tra body trước khi đụng database. `safeParse` thất bại thì route trả 400 và `return`. `.strict()` từ chối field không khai báo. `PATCH` đổi status chỉ khai `status`. Body nhét thêm `title` thì 400, title trong bảng không đổi.

Zod ở form chỉ để hiện lỗi sớm. API vẫn kiểm tra lại. Tắt JavaScript trên trình duyệt thì request vẫn tới Express, và Zod ở API là cửa cuối.

**Nếu bỏ.** Body `{ "status": "published", "title": "lạ" }` có thể đổi title dù nút bấm chỉ định đổi status. Hoặc một email không phải email lọt vào `INSERT`.

**Câu hỏi.** Form đã kiểm tra rồi, API có bỏ Zod được không?

**Đáp án.** Không. Người gọi có thể gửi request thẳng vào cổng 4000, không qua form.

## Argon2id

`apps/api/src/password.ts` gọi `hash` và `verify` của `@node-rs/argon2`. Mật khẩu người gõ không được lưu. Cột `password_hash` chứa chuỗi hash. `findUserById` chỉ `SELECT id, email, name, role`. Hash không có trong JSON của `GET /auth/me`.

`verify` so mật khẩu gõ với hash. Sai thì cùng một câu 401 với email không tồn tại, để người ngoài không biết email nào đã đăng ký.

**Nếu bỏ.** Lưu mật khẩu chữ thường thì ai đọc được bảng `users` đăng nhập được. Trả hash trong `/auth/me` thì trình duyệt và log mạng giữ bản hash.

**Câu hỏi.** `GET /auth/me` có trả `password_hash` không?

**Đáp án.** Không. Câu `SELECT` của `findUserById` không lấy cột đó.

## Rate limit

`express-rate-limit` đứng trước handler, giống một middleware. Login cho 5 lần trong 15 phút. `skipSuccessfulRequests: true` nghĩa là lần đăng nhập đúng không tính vào 5 lần đó. Lần vượt ngưỡng là 429 và câu tiếng Việt. Handler login không chạy.

Page view có limiter riêng, 60 lần mỗi phút. Lần 61 không tới chỗ `INSERT`.

**Nếu bỏ.** Một vòng lặp thử mật khẩu gọi `findUser` liên tục. Một vòng lặp page view ghi hoặc đụng unique rất nhanh.

**Câu hỏi.** Đăng nhập đúng có bị tính vào 5 lần không?

**Đáp án.** Không, vì `skipSuccessfulRequests: true`.

## OpenID Connect

Nút Google không gửi mật khẩu Google về app. `GET /auth/google` tạo `state` và `code_verifier`, cất trong session, rồi chuyển trình duyệt sang Google. `state` là chuỗi ngẫu nhiên để callback phải là vòng mình vừa mở. PKCE là `code_verifier` kèm lúc đổi code lấy token, để kẻ nghe trộm code trên đường về không đổi được token.

Callback thấy `error=access_denied` thì về `/login?error=google_cancelled`, không tạo session. `state` lệch thì về `google_failed`. Thiếu `sub`, thiếu email, hoặc `email_verified` không phải `true` thì cũng `google_failed`, không `INSERT`.

**Nếu bỏ.** Không kiểm `state` thì một trang khác có thể dẫn người dùng về callback và gắn session lạ. Tạo user khi email chưa verified thì gắn nhầm hộp thư.

**Câu hỏi.** Hủy trên màn hình Google có tạo dòng `users` không?

**Đáp án.** Không. Nhánh `access_denied` redirect và `return` trước `addOAuthAccount`.

## safeParse và strict

Ví dụ: admin bấm «Ẩn». Trình duyệt gửi `PATCH /admin/projects/ui-lab` với body `{ "status": "draft" }`.

CSRF đã qua. `requireUser` và `requireAdmin` đã qua. Handler gọi `statusSchema.safeParse`. Schema là `.strict()` và chỉ có `status`. Thành công thì `UPDATE`. Thất bại thì 400 và `return`.

**Nếu bỏ `return`.** 400 đã gửi rồi nhưng `UPDATE` phía dưới vẫn chạy.

**Câu hỏi.** Body `{ "status": "draft", "slug": "khac" }` vào `PATCH` status thì HTTP là gì?

**Đáp án.** 400. `.strict()` không cho field `slug`. Bảng không đổi.

## requireUser, requireAdmin, và CSRF

`requireUser` trong `apps/api/src/require-admin.ts` nhìn `req.session.userId`. Không có thì 401 «Chưa đăng nhập» và không gọi `next()`.

`requireAdmin` `SELECT role` theo id đó. Không phải `admin` thì 403 «Không đủ quyền».

Hai middleware này chỉ chạy nếu CSRF đã gọi `next()`. `POST`, `PATCH`, `DELETE` không có cookie thì CSRF trả 403 trước. `GET /admin/whoami` không cookie là 401, vì GET không bị cửa CSRF.

**Nếu bỏ `requireAdmin`.** User thường gọi `POST /admin/projects` và tạo được dòng.

**Câu hỏi.** User thường, có CSRF, gọi `GET /admin/whoami`. Status nào?

**Đáp án.** 403 «Không đủ quyền». Đã đăng nhập nên qua `requireUser`, role không phải admin nên dừng ở `requireAdmin`.

## Chỉ published ra public

`listProjects` và `findProjectBySlug` đều có `WHERE status = 'published'`. Draft và slug không có cùng một kết quả ở cửa public: không có dòng. Trang Next gọi `notFound()`. Người ngoài không phân biệt slug đang viết với slug chưa từng có.

Admin dùng câu khác, không lọc published, nên list admin thấy draft.

`UPDATE` đổi status dùng `RETURNING`. Không có dòng trả về thì slug không có trong bảng, handler 404. Có dòng thì 200 và `{ slug, status }`.

**Nếu bỏ `status = 'published'`.** `GET /projects` trả cả draft.

**Câu hỏi.** Sửa title của một draft, nếu chỉ có API Phase 1, URL public của slug đó là gì?

**Đáp án.** Phase 1 không có route sửa title. Draft vẫn 404 ở public vì câu public lọc `published`.

## 23505 thành 409

Hai request cùng slug có thể cùng qua Zod. `SELECT` xem slug còn trống rồi mới `INSERT` để một khe hở: cả hai đều thấy trống, cả hai đều `INSERT`. Unique là hàng rào thật.

`createProject` cứ `INSERT`. Postgres trả `23505` thì hàm trả 409 và câu «Slug đã tồn tại». Không thêm dòng thứ hai.

```ts
if (error.code === "23505") {
  return { success: false, statusCode: 409, message: "Slug đã tồn tại" };
}
```

**Nếu bỏ.** Bắt mọi lỗi thành 500 thì người dùng không biết slug đã có, và có thể thử lại mãi.

**Câu hỏi.** Vì sao không `SELECT` slug trước rồi mới `INSERT`?

**Đáp án.** Hai request đồng thời cùng thấy slug chưa có. Unique mới chặn được cả hai.

## Page view

Một lượt là một bộ ba: path, trình duyệt, ngày UTC. Ngày là `new Date().toISOString().slice(0, 10)`.

Admin thì `SELECT role`, thấy `admin`, trả 204, không ghi. Khách dùng cookie `vid`. User không phải admin dùng `req.sessionID`. Cả hai đều qua SHA-256 trước khi vào bảng. Bảng không giữ vé đăng nhập.

```ts
const viewer_key = createHash("sha256").update(rawKey).digest("hex");
```

`INSERT ... ON CONFLICT (path, viewer_key, view_date) DO NOTHING`. Tải lại cùng ngày vẫn 204, không thêm dòng.

User-Agent rỗng, hoặc có chữ `bot`, `crawler`, `spider`, thì 204 và không ghi. Path không phải `/`, `/projects`, hoặc slug published thì không ghi. Path `/admin` là 400.

Limiter 60 lần mỗi phút đứng trước handler.

**Nếu bỏ hash.** Cột `viewer_key` giữ nguyên session id hoặc `vid`. Đọc bảng đếm là đọc được vé phiên.

**Câu hỏi.** Admin mở trang chủ thì `page_views` tăng không?

**Đáp án.** Không. Handler trả 204 trước khi tính khóa và trước `INSERT`.

## Login và logout

Đủ CSRF, Zod ổn, mật khẩu đúng: `req.session.regenerate` tạo phiên mới, rồi gán `userId`, rồi `save`. Response 200, body rỗng. Phiên cũ trước lúc đăng nhập không còn dùng được.

Mật khẩu sai hoặc email không có: 401 cùng một câu. Không nói email nào tồn tại.

Logout gọi `session.destroy`, rồi `clearCookie("sid")`, status 204. `GET /auth/me` với phiên đó là 401.

`GET /auth/me` không có `userId` thì 401 và `return`. Quên `return` thì code phía dưới vẫn tìm user và có thể trả 200.

**Nếu bỏ `regenerate`.** Một phiên tạo từ lúc còn là khách có thể được gắn `userId`. Đó là kiểu session fixation: kẻ tạo sẵn phiên rồi dụ người khác đăng nhập vào đúng phiên đó.

**Câu hỏi.** Login đúng thì body response có `role` không?

**Đáp án.** Không. 200 body rỗng. `role` lấy sau đó bằng `GET /auth/me`.

## addOAuthAccount

Callback đã kiểm `sub`, email, `email_verified`. Hàm liên kết đi theo thứ tự:

1. Có `sub` trong `oauth_accounts` thì trả `user_id` cũ. Không ghi `users`.
2. Chưa có `sub` nhưng `SELECT` thấy email trong `users` thì chỉ `INSERT` một dòng `oauth_accounts` với `user_id` đó. Không có câu `UPDATE`. `password_hash` và `role` giữ nguyên. Vẫn một user.
3. Chưa có cả hai thì `INSERT users` với `password_hash` null, `role` là `user`, rồi `INSERT oauth_accounts`.

`users.email` là `UNIQUE`. Một email không thành hai dòng dù nhánh 3 chạy nhầm.

**Nếu bỏ bước 2.** Google cùng email đã có mật khẩu tạo user thứ hai, hoặc đè hash thành null và mật khẩu cũ hết dùng.

**Câu hỏi.** Nhánh email đã có trong `users` có câu `UPDATE users` không?

**Đáp án.** Không. Chỉ `INSERT` vào `oauth_accounts`.

## Reset analytics

Dashboard không xóa `page_views`. Nó đọc mốc mới nhất trong `analytics_periods`. Chưa có dòng thì `getLatestAnalyticsPeriod` trả `1970-01-01`, nên mọi view cũ vẫn được đếm. `GET /admin/analytics` chỉ đọc. Nó không `INSERT` kỳ mới.

`POST /admin/analytics` gọi `resetAnalyticsPeriod`. Một client:

```ts
await client.query("BEGIN");
await client.query("INSERT INTO analytics_periods (started_at) VALUES (now())");
await client.query(
  "INSERT INTO audit_logs (action, actor_user_id) VALUES ('analytics.reset', $1)",
  [actor_user_id],
);
await client.query("COMMIT");
```

Lỗi thì `ROLLBACK`. `finally` luôn `release()`. Sau 204, `GET` thấy `total` 0 vì các dòng cũ có `created_at` trước mốc mới. Số dòng `page_views` không giảm.

**Nếu bỏ transaction.** Kỳ mới đã insert, audit lỗi, dashboard về 0 mà không còn dòng biết ai bấm.

**Câu hỏi.** Reset xóa bảng nào?

**Đáp án.** Không xóa bảng nào. Nó thêm một mốc và một dòng audit. `page_views` giữ nguyên.

## Việc không làm trong Phase 1

Không có route sửa title, summary, description, stack, year. Không có `DELETE` project. Không có cột thứ tự. Không có ảnh, không có rich text. Những việc đó là Phase 2, ghi ở [../phase-2/tong-hop.md](../phase-2/tong-hop.md).
