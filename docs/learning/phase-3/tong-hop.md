# Tổng hợp Phase 3

Đọc file này khi cần nhớ lại Ngày 21–24. Mỗi mục đứng một mình. Sửa nội dung, xóa một mình, `sort_order` và CSRF nằm ở [../phase-2/tong-hop.md](../phase-2/tong-hop.md). Cookie và session nằm ở [../phase-1/tong-hop.md](../phase-1/tong-hop.md). Ngày 25 trở đi không nằm ở đây.

Ngày cập nhật: 2026-12-03.

## Body danh sách là object

`GET /projects` và `GET /admin/projects` không còn trả một mảng trần. Cả hai trả:

```json
{ "projects": [], "limit": 20, "offset": 0, "total": 0 }
```

`limit` mặc định 20, tối đa 50. `offset` mặc định 0. Thiếu query thì dùng hai số mặc định, nên `GET /projects` không query vẫn 200.

Trang `/projects` đọc `projects` trong object. `lib/projects.ts` kiểu `ProjectsResponse` có `projects`, `offset`, `limit`, `total`. `app/projects/page.tsx` lấy `const { projects, total } = await getProjects()`. List admin làm `setProjects(data.projects)`.

**Nếu trang vẫn coi body là mảng.** `projects.map` không có, trang trắng hoặc build lộ lỗi. JSON mới là object.

**Câu hỏi.** Body list có còn là mảng project không?

**Đáp án.** Không. Mảng nằm ở key `projects`.

## Zod cho query string

`getProjectListSchema` trong `apps/api/src/routes/admin.ts`. Public và admin dùng chung schema này.

```ts
z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(50).default(20),
}).strict();
```

Query trên URL là chuỗi. `z.int()` không có `coerce` thì `limit=1` vẫn 400, vì `"1"` không phải number. `z.coerce.number().int()` đổi chuỗi thành số rồi mới xét số nguyên, min, max, default.

`.strict()` làm key lạ thành lỗi. `?foo=1` là 400. `limit=0`, `limit=51`, `limit=100`, `limit=1.5`, `offset=-1` đều 400 ở `safeParse`, câu «Invalid request query». `limit=100` không chỉ bị chặn ở form.

**Nếu bỏ `coerce`.** Mọi `limit` hợp lệ trên URL đều 400.

**Câu hỏi.** `limit=100` bị chặn ở đâu?

**Đáp án.** Ở `safeParse` của API. Trần là 50.

## total và trang này

`total` là `COUNT(*)` với cùng `WHERE` của danh sách. `projects.length` là số dòng của trang này, không vượt quá `limit`, và có thể là 0.

Public:

```sql
SELECT COUNT(*)::int AS total
FROM projects
WHERE status = 'published'
```

```sql
SELECT id, sort_order, slug, title, summary, description, stack, year
FROM projects
WHERE status = 'published'
ORDER BY sort_order, id
LIMIT $1 OFFSET $2
```

Mảng tham số là `[limit, offset]`. Admin đếm mọi dòng, không có `WHERE status`, và list vẫn trả `status`.

Ngày 21: sáu dòng published, `total` 6. `limit=1&offset=0` là một slug, `total` vẫn 6. `offset=1` là slug khác, `total` vẫn 6.

**Nếu `total` bằng `projects.length`.** Trang 1 dòng bị hiểu là cả bảng chỉ có 1 dòng. Nút trang sau không biết còn dữ liệu.

**Câu hỏi.** `total` khác `projects.length` khi nào?

**Đáp án.** Khi số dòng cùng bộ lọc lớn hơn số dòng trang này trả về. Trang rỗng thì `length` là 0, `total` vẫn là số đầy đủ.

## Hết trang và query sai

`offset` lớn hơn hoặc bằng `total` vẫn **200**, `projects: []`. Không dùng 404 cho trang rỗng. Ngày 21, `offset=999` là 200 và mảng rỗng, `total` giữ nguyên.

`GET /projects` trong `apps/api/src/routes/projects.ts` thấy `offset >= total` thì trả mảng rỗng, không gửi các dòng vừa `SELECT`.

Query sai là 400, như mục Zod ở trên. Query đúng là 200.

**Nếu hết trang trả 404.** Client tưởng slug hoặc route không tồn tại.

**Câu hỏi.** `offset` lớn hơn `total` thì HTTP status là gì?

**Đáp án.** 200. Body có `projects: []`.

## Public, admin, quyền

Public chỉ `status = 'published'`. `limit=50` vẫn không kéo draft vào. Admin bỏ lọc status, nên list admin thấy draft. Cả hai `ORDER BY sort_order, id`.

`GET /admin/projects` có `requireUser` rồi `requireAdmin`. `GET` là method an toàn, middleware CSRF không chặn. Khách không cookie nhận **401** «Chưa đăng nhập». User thường nhận **403** «Không đủ quyền».

**Nếu public bỏ `WHERE status`.** Draft lộ trên `/projects` dù `limit` lớn.

**Câu hỏi.** Khách gọi `GET /admin/projects` thì status nào?

**Đáp án.** 401. CSRF không chạy với GET. `requireUser` trả 401.

## EXPLAIN và index

Ngày 22 không thêm migration. `schema_migrations` dừng ở `006`. Không có file `007`.

`EXPLAIN (ANALYZE, BUFFERS)` chạy thật câu SQL. Plan ngày đó, trên database API đang dùng:

- Dashboard `count(*)` với `created_at >=` mốc kỳ: nút `Seq Scan` trên `page_views`. Bảng 31 dòng, 10 dòng qua lọc, 21 dòng bị loại.
- Danh sách published `ORDER BY sort_order, id LIMIT 20 OFFSET 0`: `Seq Scan` trên `projects` rồi `Sort`. Bảng 6 dòng, published 6.

Chỉ thêm index `created_at` khi cả hai đúng: plan câu dashboard là `Seq Scan`, và `count(*)` của `page_views` lớn hơn 1000. 31 nhỏ hơn 1000, nên ghi «chưa thêm, bảng còn nhỏ». Cost của `Seq Scan` chưa phải ngưỡng đó.

`UNIQUE` trên `slug` đã tạo unique B-tree `projects_slug_key`. Index `view_date` không phục vụ lọc `created_at`. Không `DROP` index cũ.

**Nếu thấy `Seq Scan` trên 31 dòng rồi thêm index.** Planner đang chọn cách rẻ hơn. Index mới không làm bảng nhỏ nhanh hơn theo điều kiện Ngày 22.

**Câu hỏi.** Khi nào được thêm index `created_at`?

**Đáp án.** Plan dashboard là `Seq Scan` và `page_views` lớn hơn 1000 dòng.

## Xóa và audit một transaction

`deleteProject` lấy một client từ `pool.connect()`. Hai lệnh là hai `client.query`, không nhét `BEGIN` cùng `DELETE` và `INSERT` vào một chuỗi. `node-pg` từ chối nhiều lệnh trong một prepared statement. Mỗi câu đếm lại từ `$1`.

```ts
await client.query("BEGIN");
await client.query(
  "DELETE FROM projects WHERE slug = $1 RETURNING slug, id",
  [slug],
);
await client.query(
  "INSERT INTO audit_logs (action, actor_user_id) VALUES ('project.delete', $1) RETURNING id",
  [actorUserId],
);
await client.query("COMMIT");
```

`finally` gọi `release()`. Lỗi thì `ROLLBACK` rồi hàm trả `undefined`. Route thấy không có project thì **404**. Có dòng và `COMMIT` thì **204**.

`actor_user_id` là uuid, khóa ngoại tới `users`. Request thường đưa `req.session.userId`. Action là chữ `project.delete`.

Ngày 23: `day23-l6a` không header, project 1 thành 0, audit `project.delete` 4 thành 5, page view 0. Xóa lần hai **404**, audit vẫn 5.

`page_views` không có khóa ngoại tới `projects`. Handler không có `DELETE` nhắm `page_views` hay `users`. `ui-lab` sau các lần xóa thử còn 1 dòng project và 1 page view.

**Nếu `COMMIT` chưa chạy mà process chết.** Kết nối mất, Postgres hoàn tác transaction đang mở. Dòng project còn. Dòng audit vừa `INSERT` cũng không còn.

**Câu hỏi.** Vì sao hai lệnh cần một client?

**Đáp án.** `BEGIN` trên client này không bọc lệnh gửi bằng `pool.query` của client khác.

## Header thử rollback

Route thật không nhận uuid từ body. Nhánh thử chỉ khi cả hai đúng: `NODE_ENV` khác `production`, và header `X-Test-Rollback` đúng chữ `1`.

```ts
const isTest =
  req.get("X-Test-Rollback") === "1" &&
  process.env.NODE_ENV !== "production";
```

Khi `isTest` đúng, `INSERT` dùng uuid `00000000-0000-0000-0000-000000000000`. Uuid đó có 0 dòng trong `users`, khóa ngoại lỗi, `catch` gọi `ROLLBACK`. Response không phải 204. Project còn. Audit không tăng. Ngày 23, `day23-l6c` với header `1` là **404**, project còn 1, audit giữ 6.

Header `no` không vào nhánh thử. `day23-l6b` với header `no` là **204**. UI không gửi header này. Không có chữ `X-Test-Rollback` trong `app/`.

Chuỗi `test-rollback` không phải uuid. Postgres từ chối trước khóa ngoại. `||` với «không phải production» làm mọi `DELETE` trên máy dev đi nhánh thử.

**Nếu `COMMIT` rồi mới thử khóa ngoại.** Dòng project đã mất trong khi audit không ghi được.

**Câu hỏi.** Khóa ngoại làm `INSERT` audit thất bại thì project vừa `DELETE` còn không?

**Đáp án.** Còn. `ROLLBACK` hủy `DELETE`.

## Slug không có

`DELETE ... RETURNING` không có dòng thì `ROLLBACK` ngay, rồi `return`. Không `INSERT` audit.

Slug không có nghĩa là không có dòng nào bị xóa. Một dòng `project.delete` lúc đó ghi một việc không xảy ra.

**Nếu 404 vẫn insert audit.** Nhật ký nói ai đó đã xóa một slug không tồn tại.

**Câu hỏi.** Vì sao slug không có trong `projects` thì không được `INSERT` audit?

**Đáp án.** Vì không xóa dòng nào.

## Quyền trên đường xóa

`DELETE /admin/projects/:slug` có `requireUser` và `requireAdmin`. CSRF đứng trước. Khách không cookie là **403** «CSRF token không hợp lệ», chưa tới 401. User thường, header CSRF đúng, là **403** «Không đủ quyền». `ui-lab` không mất.

**Nếu giấu nút xóa mà bỏ `requireAdmin`.** User thường vẫn xóa được bằng curl.

**Câu hỏi.** User thường xóa project thì status nào?

**Đáp án.** 403 «Không đủ quyền». Dòng project còn.

## Ba lệnh đối chiếu

Ngày 24 không thêm route và không thêm bảng. Từ root repo, ngày 2026-12-03:

```bash
npm run lint
npm --prefix apps/api run typecheck
npm run build
```

Cả ba thoát 0. Chín dòng trong bảng mục 5 của `day-24.md` đều đạt: trang public, query sai, draft, total, plan, index, transaction, page view, quyền. `apps/api/.env` không nằm trong `git status`. `cookies.txt` untracked, không staged. Không `db:setup`, không `DROP`.

**Nếu thấy file Ngày 21 là đánh dấu Phase 3 xong.** Một `offset` âm còn 200, hoặc xóa làm audit không tăng, vẫn là chưa đạt.

**Câu hỏi.** Ngày 24 có file migration `007` không?

**Đáp án.** Không. Index `created_at` chưa thêm vì `page_views` là 31.

## Việc không làm trong Phase 3

Không phân trang cho page view. Không thêm index ngoài điều kiện Ngày 22. Không `DROP` index cũ. Không nhận uuid audit từ body. Ô nhập và câu lỗi dùng chung là Phase 4, ghi ở [../phase-4/tong-hop.md](../phase-4/tong-hop.md).
