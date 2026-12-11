# HOGIA WMS — Quản lý Kho Nguyên liệu & Sản xuất Dược phẩm (GSP/GMP)

Monorepo (npm workspaces): **`apps/api`** NestJS + PostgreSQL · **`apps/web`** Next.js PWA cho PC + Tablet.
Đọc [`docs/README.md`](docs/README.md) trước khi code.

## Chạy giao diện (không cần Backend — chế độ "Dữ liệu demo")
```bash
npm install
npm run dev:web                   # http://localhost:3001
```
Màn đăng nhập chọn **Dữ liệu demo** → chạm 1 tài khoản trong bảng "Tài khoản demo theo vai trò" (mật khẩu chung hiện ngay trên màn).
Dữ liệu demo lưu trong `localStorage` của trình duyệt, đồng bộ realtime giữa các tab. Không phải dữ liệu thật — mọi màn có nhãn **Dữ liệu demo**.
Chi tiết: [docs/ui-ux/FRONTEND.md](docs/ui-ux/FRONTEND.md).

## Chạy Backend
```bash
cp apps/api/.env.example apps/api/.env   # sửa JWT_SECRET, QR_HASH_SECRET...
docker compose up -d              # Postgres 16 + MinIO
npm run migration:generate -w @hogia/api -- src/database/migrations/Init   # lần đầu: sinh migration từ entity
npm run migration:run -w @hogia/api
npm run seed:admin -w @hogia/api  # tạo ADMIN đầu tiên
npm run dev:api                   # http://localhost:3000/api/v1  |  Swagger: /api/docs
```

## Lệnh thường dùng
| Lệnh (ở thư mục gốc) | Việc |
|------|------|
| `npm run lint` | ESLint api + web |
| `npm run typecheck` | TypeScript api + web |
| `npm test` | Jest api (quy tắc nghiệp vụ) + web (đối chiếu thuật toán với Backend, "server" demo, phiên, CSV) |
| `npm run build` | Build api + web |
| `npm run <lệnh> -w @hogia/api` | Lệnh riêng Backend: `lint:fix`, `format`, `test:cov`, `migration:generate/run/revert` |

## Tài liệu
| Cần biết | Xem |
|----------|-----|
| Kiến trúc & quyết định kỹ thuật | [docs/01-architecture.md](docs/01-architecture.md) |
| Cấu trúc thư mục | [docs/02-project-structure.md](docs/02-project-structure.md) |
| Database & state machine | [docs/03-database.md](docs/03-database.md) |
| **Rule code** | [docs/04-coding-rules.md](docs/04-coding-rules.md) |
| Quy ước API | [docs/05-api-conventions.md](docs/05-api-conventions.md) |
| Quy tắc nghiệp vụ (BR-xxx) | [docs/06-business-rules.md](docs/06-business-rules.md) |
| Git workflow | [docs/07-git-workflow.md](docs/07-git-workflow.md) |
| WBS → module → thanh toán | [docs/08-wbs-mapping.md](docs/08-wbs-mapping.md) |
| **Design system (màu, nút, vị trí nút)** | [docs/design-system/](docs/design-system/README.md) |
| **Frontend: kiến trúc, demo, mapping màn ↔ UC/BR, câu hỏi mở** | [docs/ui-ux/](docs/ui-ux/README.md) |

## Trạng thái khung
| Hạng mục | Trạng thái |
|----------|-----------|
| Config + validate env, DB (TypeORM), naming snake_case | ✅ |
| `common/`: AppException, ErrorCode, filter, response interceptor, request-context, state machine, weight/qr util | ✅ + test |
| Auth: login, 1 phiên ACTIVE, khóa 15 phút, RBAC guard | ✅ khung |
| Audit: subscriber tự ghi Thêm/Sửa/Đổi trạng thái/Xóa mềm | ✅ khung |
| Entity: users, work_sessions, audit_logs, materials, stock_lots, stock_bags | ✅ |
| Rule thuần + test: FEFO 3 tầng, bag state machine, NSX/HSD, OCR confidence, ngoại lệ ≥20 ký tự, cân gộp | ✅ + test |
| Public API (API Key), receiving/OCR, QR/in tem, QC, production, tracing, dashboard, cron, realtime | ⬜ thư mục sẵn, chưa code |
| Migration đầu tiên | ⬜ sinh khi có Postgres (`migration:generate`) |
| Frontend `apps/web`: T0–T9 (Tablet), P1–P5 (PC), `/dev/components` | ✅ chạy bằng **dữ liệu demo**; chế độ API thật mới nối đăng nhập/đăng xuất/heartbeat — màn khác liệt kê endpoint còn thiếu |
