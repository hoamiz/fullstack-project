# Roadmap — Portfolio CMS

Cập nhật: 2026-11-27. Phase 1 đã đóng (Ngày 1–15, `docs/learning/phase-1/`). Phase 2–6: bài đã viết, chưa code. Mỗi phase một thư mục `docs/learning/phase-N/`.

## Đã chốt

- Auth: Express session lưu PostgreSQL. Next.js gọi API. Cookie `HttpOnly`; `Secure` chỉ khi HTTPS production; `SameSite=Lax`.
- Hash: Argon2id, một module riêng.
- Validation: Zod ở UI và API. API là nơi quyết định cuối.
- Phase 1 có tạo project tối thiểu (slug, title, description, draft/published) và publish/hide. Chưa edit/delete, ảnh, tag, rich text.
- Không tạo Neon branch và không chạy script admin trên database chính nếu chưa xác nhận từng lần.
- Admin đầu tiên: script local, không có API nâng quyền.

## Phase 0

Đánh giá repo và chốt hướng. Xong ngày 2026-10-26.

## Phase 1 — 15 ngày, khoảng 90 giờ

File trong `docs/learning/phase-1/`.

Lịch 6 giờ/ngày, học các ngày liên tiếp: khoảng 3 tuần.

| Ngày | Việc | Xong khi |
| --- | --- | --- |
| 1 | Cột `status`, API public chỉ trả `published` | ✅ 2026-10-27 — đạt; xem `docs/learning/phase-1/day-01.md` mục 14 |
| 2 | Cài Zod + Argon2id, bảng `users`, `POST /auth/register`, test validation | Email trùng 409; DB không có plaintext; không nhận `role` từ client |
| 3 | UI `/signup` | Lỗi hiện trước khi gửi; server vẫn từ chối payload sai |
| 4 | `express-session` + `connect-pg-simple` + CORS credentials; cookie và CSRF | Mutation không có header CSRF bị từ chối; cookie không chứa role |
| 5 | Login, logout, rate limit, test sai mật khẩu | Một thông báo chung khi sai; logout xóa session |
| 6 | UI `/login`, session còn sau refresh, hết hạn thì ra khỏi trang bảo vệ | Kiểm tra tay đúng 3 trạng thái |
| 7 | Middleware role, script admin (chưa chạy production) | `user` gọi API admin nhận 403 |
| 8 | Google OIDC: redirect, PKCE, state | Thiếu env thì nút không dùng được; state sai bị từ chối |
| 9 | Callback, liên kết email, hủy quyền | Hủy OAuth không tạo session; không tạo 2 user cùng email |
| 10 | Guest = không session; test 401 | Guest xem published; không publish/hide/create |
| 11 | `POST /admin/projects` tạo draft hoặc published | Slug trùng 409; `user` nhận 403; dòng nằm trong PostgreSQL |
| 12 | UI admin: tạo, publish, hide | Trang public phản ánh status ngay sau thao tác |
| 13 | Ghi page view: 1 path / trình duyệt / ngày UTC; bỏ qua `/admin` và role admin | Reload cùng ngày không tăng số |
| 14 | Dashboard số liệu; reset chỉ đổi mốc `analytics_periods` + audit | Reset không xóa user, project, session |
| 15 | Lint, typecheck, build, đối chiếu tiêu chí | Kết quả lệnh ghi trong báo cáo; mục trượt không đánh dấu xong |

Ngày nào quá 6 giờ thì tách thành ngày mới, không bỏ test hoặc kiểm tra quyền.

## Phase 2 — 5 ngày, chưa code

File trong `docs/learning/phase-2/`.

| Ngày | Việc | Xong khi |
| --- | --- | --- |
| 16 | `PUT /admin/projects/:slug` sửa title, summary, description, stack, year | Slug và status không đổi. Body có slug thì 400. Khách 401, user 403 |
| 17 | Form admin sửa năm field | Public tải lại thấy nội dung mới. Draft vẫn 404 |
| 18 | `DELETE /admin/projects/:slug` và nút hai bước | 204. URL public 404. `page_views` không giảm |
| 19 | Cột `sort_order`, nút «Lên» | Public `ORDER BY sort_order, id`. Dòng cũ giữ thứ tự |
| 20 | Lint, typecheck, build, đối chiếu tiêu chí | Exit code ghi trong báo cáo. Mục trượt không đánh dấu xong |

Không ảnh, không tag, không rich text trong năm ngày này.

## Phase 3 — 4 ngày, chưa code

Cần Phase 2 đạt. File trong `docs/learning/phase-3/`.

| Ngày | Việc | Xong khi |
| --- | --- | --- |
| 21 | Phân trang public và admin | Hết trang là 200 và mảng rỗng. Draft không lọt public |
| 22 | `EXPLAIN` và quyết định index | Mục 14 có nút plan. Index mới chỉ khi đủ điều kiện |
| 23 | Xóa project và `audit_logs` trong một transaction | Rollback thì project còn. `page_views` không giảm |
| 24 | Lint, typecheck, build, đối chiếu | Exit code trong báo cáo. Mục trượt không đánh dấu xong |

## Phase 4 — 4 ngày, chưa code

Cần Phase 3 đạt. File trong `docs/learning/phase-4/`.

| Ngày | Việc | Xong khi |
| --- | --- | --- |
| 25 | Ô nhập và câu lỗi dùng chung | Login và signup còn đúng 401 và 409 |
| 26 | Nhãn, Tab, lỗi bằng chữ | Bấm nhãn thì focus. Lỗi không chỉ bằng màu |
| 27 | Bề ngang 375px | `/`, `/projects`, `/admin` không cuộn ngang |
| 28 | Lint, build, đối chiếu | Exit code trong báo cáo |

## Phase 5 — 3 ngày, chưa code

Cần Phase 4 đạt. File trong `docs/learning/phase-5/`.

| Ngày | Việc | Xong khi |
| --- | --- | --- |
| 29 | Rà CSRF, cookie, hash | POST không cookie là 403 CSRF. JSON không có hash |
| 30 | Lỗi đọc database | 503 JSON, không stack, không URL database |
| 31 | Lint, typecheck, build, đối chiếu | Báo cáo không có secret |

## Phase 6 — 2 ngày, chưa code

Cần Phase 5 đạt. File trong `docs/learning/phase-6/`. Không tạo host ở Ngày 33.

| Ngày | Việc | Xong khi |
| --- | --- | --- |
| 32 | GitHub Actions chạy lint, typecheck, build | Job đã chạy. Workflow không có secret |
| 33 | `docs/deploy.md` liệt kê tên biến | Không giá trị secret. Chưa tạo host |

## Sau Phase 6

Tạo host, đổi DNS, hoặc sửa CORS production chỉ khi bạn chỉ đích danh hạ tầng.
