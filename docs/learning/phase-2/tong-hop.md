# Tổng hợp Phase 2

Đọc file này khi cần nhớ lại Ngày 16–20. Mỗi mục đứng một mình. Cookie, CSRF, session và `page_views` nằm ở [../phase-1/tong-hop.md](../phase-1/tong-hop.md). Ngày 21 trở đi không nằm ở đây.

Ngày cập nhật: 2026-12-01.

## Bốn lần ghi một project

Admin đã đăng nhập. Form và nút nằm trên `/admin/projects`, là Client Component, gọi `apiFetch`. Express nhận request ở cổng 4000.

| Việc | Method | Body | SQL |
| --- | --- | --- | --- |
| Đổi `draft` / `published` | `PATCH /admin/projects/:slug` | `{ "status" }` | `SET status` |
| Sửa nội dung | `PUT /admin/projects/:slug` | title, summary, description, stack, year | `SET` năm cột đó |
| Xóa dòng | `DELETE /admin/projects/:slug` | không có | `DELETE FROM projects WHERE slug = $1` |
| Đưa lên một bậc | `POST /admin/projects/:slug/move` | `{ "direction": "up" }` | đổi hai `sort_order` |

Cả bốn route có `requireUser` rồi `requireAdmin`. CSRF đứng trước hai middleware đó.

`PUT` và `DELETE` không có cookie dừng ở CSRF, status **403** «CSRF token không hợp lệ». Chưa tới `requireUser`, nên không phải 401. User thường, header CSRF đúng, nhận **403** «Không đủ quyền».

**Nếu gộp PATCH và PUT.** Nút «Ẩn» gửi nhầm năm field nội dung, hoặc form sửa gửi `status` và đè trạng thái vừa bấm.

**Câu hỏi.** Khách gọi `PUT` không cookie thì dừng ở middleware nào?

**Đáp án.** Middleware CSRF. Status 403. `requireUser` chưa chạy.

## PUT nội dung

Slug trên URL là danh tính của trang public và của path trong `page_views`. Sửa title không đổi URL. Hàm `updateProjectContent` trong `apps/api/src/projects.ts`:

```sql
UPDATE projects
SET title = $2,
    summary = $3,
    description = $4,
    stack = $5,
    year = $6
WHERE slug = $1
RETURNING slug, title, summary, description, stack, year
```

`$1` là slug lấy từ URL, không lấy từ body. Không có `slug` trong `SET`. Không có `status` trong `SET`. `PATCH` vẫn gọi `updateProject(slug, status)`. Hai hàm không sửa chữ ký của nhau.

`RETURNING` không có dòng thì **404** «Không tìm thấy project». Có dòng thì **200**. Sửa một draft không đưa draft lên `GET /projects`, vì list public vẫn `WHERE status = 'published'`.

**Nếu viết slug vào `SET`.** URL cũ thành 404. Số đếm của path cũ không đi theo project.

**Câu hỏi.** Sửa title thì URL `/projects/ui-lab` đổi không?

**Đáp án.** Không. URL theo slug, và `PUT` không ghi cột `slug`.

## Zod của PUT

`updateProjectSchema` là `.strict()`:

- `title`: trim, 1 đến 120 ký tự.
- `summary`: trim, 1 đến 300 ký tự.
- `description`: trim, 1 đến 20000 ký tự.
- `stack`: tối đa 12 chuỗi, mỗi chuỗi trim, 1 đến 40 ký tự.
- `year`: số nguyên từ 1990 đến 2100.

Thiếu field, thêm field, `year` thập phân, hoặc description 20001 ký tự thì `safeParse` thất bại. Handler trả **400** «Invalid request body». `.strict()` đã loại `slug` và `status` trước đoạn `if` phía sau, nên câu «Không được phép cập nhật status hoặc slug» không phải câu curl nhận khi body thừa key.

`POST /admin/projects` vẫn giới hạn description 5000. Route tạo và route sửa không dùng chung một schema.

**Nếu bỏ `.strict()`.** Body kèm `status` có thể bị bỏ qua im lặng, hoặc lọt xuống đoạn sửa status.

**Câu hỏi.** Description dài 5001 ký tự, `PUT` trả status nào?

**Đáp án.** 200. Trần của `PUT` là 20000. Trần 5000 là của `POST` tạo mới.

## Form sửa

`GET /admin/projects` phải trả slug, title, summary, description, stack, year, status. Câu `SELECT` đã có các cột. Chỗ `.map` bỏ bớt thì form mở ra ô trống.

Form không gọi `GET /projects` để lấy draft. Route public không trả draft.

Lúc gửi stack: `split(",")`, `trim`, bỏ chuỗi rỗng, thành mảng. Summary là ô riêng, không còn là 160 ký tự đầu của description.

```ts
apiFetch(`/admin/projects/${slug}`, {
  method: "PUT",
  body: JSON.stringify({ title, summary, description, stack, year }),
});
```

Chỉ **200** mới cập nhật dòng và được hiểu là đã lưu. **400** hiện lỗi, nút vẫn là lưu, bảng không đổi. Lỗi mạng đi vào `catch`, không ghi đè thành câu đã lưu.

Nút «Xuất bản» và «Ẩn» vẫn là `PATCH` với `{ "status" }`.

**Nếu tải draft từ route public.** Form sửa draft không có dữ liệu, vì `GET /projects` lọc `published`.

**Câu hỏi.** 400 có được hiện câu «Dự án đã được lưu» không?

**Đáp án.** Không. Chỉ response 200 mới tính là đã lưu.

## Xóa và ẩn

Ẩn giữ dòng, `status` thành `draft`. Admin vẫn thấy trong list của mình. Xóa chạy `DELETE` và dòng biến khỏi mọi role.

```sql
DELETE FROM projects
WHERE slug = $1
RETURNING slug
```

Có dòng thì **204**, body rỗng. Không có dòng thì **404**. Gọi lại cùng slug vẫn **404**. Slug nằm trên URL. Không nhận slug từ body. Không có `DELETE` thiếu `WHERE`.

«Xóa» chỉ mở câu xác nhận. «Hủy» không gọi `apiFetch`. «Xác nhận xóa» mới gửi `DELETE`. Sau 204, hộp đóng và dòng biến khỏi list.

**Nếu một nút vừa ẩn vừa xóa.** Admin tưởng đang giấu bài, URL mẫu mất hẳn.

**Câu hỏi.** «Hủy» có gửi `DELETE` không?

**Đáp án.** Không. Count project không đổi.

## page_views không đi theo project

`page_views` không có khóa ngoại tới `projects`. Cột `path` là chữ, ví dụ `/projects/next-notes`. Handler xóa không có câu `DELETE FROM page_views`.

Đếm cùng một slug, trước và sau:

```sql
SELECT count(*) FROM projects WHERE slug = $1;
SELECT count(*) FROM page_views WHERE path = $2;
```

`$2` là `/projects/` cộng slug. Count project từ 1 thành 0. Count page view không giảm. Slug chưa từng được mở thì count page view có thể là 0 cả hai lần. Dashboard vẫn có thể hiện số của path đã mất. Đó là cố ý.

**Nếu xóa luôn `page_views`.** Lịch sử đếm của URL cũ biến mất. Ngày 14 cố tình giữ các dòng đó.

**Câu hỏi.** Xóa project xóa những bảng nào?

**Đáp án.** Chỉ `projects`. `users`, session và `page_views` không bị câu `DELETE` này đụng tới.

## Cột sort_order

`id` tăng khi thêm dòng và dùng để nhận ra dòng. Đổi chỗ không `UPDATE` cột `id`. Migration `006_add_project_sort_order.sql` thêm cột, gán `sort_order = id` cho dòng cũ, rồi `SET NOT NULL`. Cột không có default.

List public và list admin cùng một thứ tự:

```sql
ORDER BY sort_order, id
```

Số nhỏ đứng trước. Không có `DESC`. Hai dòng cùng `sort_order` thì `id` nhỏ hơn đứng trước. Cột không cần unique. Public vẫn lọc `published`. Draft có `sort_order` vẫn không xuất hiện trên `/projects`.

**Nếu quên `UPDATE sort_order = id` rồi `SET NOT NULL`.** Cột đang NULL, migration thất bại.

**Câu hỏi.** Hai project cùng `sort_order` thì cột nào quyết định ai đứng trước?

**Đáp án.** `id`. `id` nhỏ hơn đứng trước.

## Đổi chỗ trong một transaction

`POST /admin/projects/:slug/move` body `{ "direction": "up" }`, schema `.strict()`. Thêm key thì **400**.

Handler lấy list admin, kể cả draft, đã xếp `ORDER BY sort_order, id`. Không thấy slug thì **404**. Dòng đang đứng đầu, index 0, trả **200** và không ghi. Dòng khác đổi `sort_order` với dòng ngay trước nó.

`updateProjectSortOrder` lấy một client từ pool:

```ts
await client.query("BEGIN");
await client.query("UPDATE projects SET sort_order = $2 WHERE id = $1", [
  id_A,
  sort_order_B,
]);
await client.query("UPDATE projects SET sort_order = $2 WHERE id = $1", [
  id_B,
  sort_order_A,
]);
await client.query("COMMIT");
```

`a` là dòng đang bấm «Lên». `b` là dòng đứng ngay trước. Lệnh đầu ghi số cũ của `b` lên `a`. Lệnh sau ghi số cũ của `a` lên `b`. Mỗi `client.query` đếm lại từ `$1`. Không nhét hai `UPDATE` vào một chuỗi. `node-pg` từ chối nhiều lệnh trong một prepared statement.

Lỗi thì `ROLLBACK`, hai số trở lại như trước khi bấm. `finally` gọi `release()`. Không có transaction thì lệnh đầu có thể đã ghi, lệnh sau lỗi, cả hai dòng cùng một số.

Nút «Lên» chỉ tải lại list khi status là 200.

**Nếu `COMMIT` nằm giữa hai `UPDATE`.** Lệnh sau lỗi thì lệnh đầu vẫn còn. Thứ tự bị đổi một nửa.

**Câu hỏi.** Vì sao hai `UPDATE` cần một transaction?

**Đáp án.** Hai lệnh phải cùng thành công. Lệnh sau lỗi thì `ROLLBACK` xóa luôn lệnh đầu.

## Project mới có sort_order bằng id

Cột `NOT NULL` và không có default. `INSERT` thiếu `sort_order` thì Postgres từ chối, catch `ROLLBACK`, API trả 500, không có dòng.

`createProject` ghi `0` trong `INSERT` để qua `NOT NULL`, `RETURNING id`, rồi một câu riêng:

```sql
UPDATE projects SET sort_order = id WHERE id = $1
RETURNING slug, title, status, sort_order
```

`RETURNING` là mệnh đề của chính `UPDATE`, không có dấu chấm phẩy đứng trước nó. `COMMIT` chỉ sau câu này. Số `0` chưa được commit nên request khác không thấy bài mới nhảy lên đầu. Sau commit, `sort_order` bằng `id` vừa sinh.

**Nếu `COMMIT` ngay sau `INSERT`.** Dòng mới mang `sort_order` 0 và đứng trước mọi bài cũ.

**Câu hỏi.** `sort_order` của project mới sau khi commit bằng gì?

**Đáp án.** Bằng `id` của chính dòng đó, không phải 0.

## useCallback và GET lặp

`fetchMe` tải `GET /admin/projects`. Effect cần gọi nó một lần khi mở trang.

Hàm khai báo bằng `const` bên trong component được tạo lại mỗi render. Đưa hàm đó vào mảng dependency thì `setProjects` làm render mới, effect chạy lại, Express trả **304** vì body không đổi, và vòng không dừng. Bỏ mảng dependency cũng chạy sau mọi render.

`useCallback` giữ cùng một hàm khi `router` không đổi. Effect phụ thuộc `fetchMe` thì chỉ chạy lại khi hàm đó đổi.

```ts
const fetchMe = useCallback(async () => {
  // GET /admin/projects, 401 thì về /login
}, [router]);

useEffect(() => {
  fetchMe();
}, [fetchMe]);
```

Dev vẫn có thể thấy hai GET lúc mở trang vì Strict Mode chạy effect hai lần khi mount. Hết hai lần thì dừng.

**Nếu đưa `fetchMe` vào mảng mà không bọc `useCallback`.** Mỗi `setProjects` tạo hàm mới, effect gọi GET tiếp.

**Câu hỏi.** 304 trong trường hợp vòng lặp nghĩa là body đổi hay body giữ nguyên?

**Đáp án.** Body giữ nguyên. Express có ETag yếu. Lỗi là effect gọi lại mãi, không phải 304 làm hỏng dữ liệu.

## Ba lệnh đối chiếu

Ngày 20 không thêm route. Từ root repo:

```bash
npm run lint
npm --prefix apps/api run typecheck
npm run build
```

Lần đối chiếu ngày 2026-12-01 cả ba thoát 0. Tám tiêu chí trong `day-20.md` đạt: sửa nội dung, description dài, draft vẫn kín, form, xóa, quyền, thứ tự, project mới. `apps/api/.env` không nằm trong `git status`. `cookies.txt` không được staged.

**Nếu thấy file route là đánh dấu xong.** Một `PUT` chưa 200, hoặc xóa làm giảm `page_views`, vẫn là chưa đạt.

**Câu hỏi.** Ngày 20 có migration mới không?

**Đáp án.** Không. Cột thứ tự là migration `006` của Ngày 19.

## Việc không làm trong Phase 2

Không kéo thả để sắp xếp. Không đổi `id` để đưa bài lên đầu. Không `DELETE` user. Không `DROP`, không `db:setup`. Không ảnh, không tag, không rich text. Phân trang, `EXPLAIN` và audit khi xóa là Phase 3, ghi ở [../phase-3/tong-hop.md](../phase-3/tong-hop.md).
