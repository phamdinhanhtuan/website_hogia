# 02 — Cấu trúc thư mục & quy tắc đặt file

## 1. Monorepo

```
hogia-wms/                     # npm workspaces
├─ docs/                      # Tài liệu (nguồn sự thật)
│  ├─ design-system/          # Màu, nút, layout (Tablet/PC) — tokens.css dùng trực tiếp trong web
│  └─ ui-ux/                  # Frontend: kiến trúc, mapping màn ↔ UC/BR, câu hỏi mở
├─ apps/
│  ├─ api/                    # NestJS (@hogia/api) — cấu trúc §2–§6 bên dưới, tính từ apps/api/src
│  └─ web/                    # Next.js PWA (@hogia/web) — §7
├─ docker-compose.yml
└─ README.md
```

## 2. Backend `src/`

```
src/
├─ main.ts                         # bootstrap, pipes, helmet, swagger
├─ app.module.ts
├─ config/                         # đọc & validate env (Joi/zod)
│  ├─ app.config.ts
│  ├─ database.config.ts
│  ├─ storage.config.ts
│  ├─ ai.config.ts
│  └─ env.validation.ts
├─ database/
│  ├─ data-source.ts               # TypeORM CLI datasource
│  ├─ migrations/                  # YYYYMMDDHHmm-<ten>.ts
│  └─ seeds/
├─ common/                         # DÙNG CHUNG, không chứa nghiệp vụ
│  ├─ base/                        # BaseEntity (id, created_*, updated_*, deleted_at)
│  ├─ constants/                   # error-codes, roles, thresholds
│  ├─ decorators/                  # @Roles, @CurrentUser, @Audit
│  ├─ enums/                       # state machine enums
│  ├─ filters/                     # AllExceptionsFilter
│  ├─ guards/                      # JwtAuthGuard, RolesGuard, ApiKeyGuard
│  ├─ interceptors/                # AuditInterceptor, ResponseInterceptor
│  ├─ pipes/
│  ├─ utils/                       # weight.util, date.util, qr.util
│  └─ dto/                         # PaginationDto, ...
├─ modules/
│  ├─ auth/                        # WBS 1.2  — đăng nhập, RBAC, work sessions
│  ├─ users/
│  ├─ audit/                       # WBS 1.3  — audit trail bất biến
│  ├─ storage/                     # presigned URL (S3/MinIO/R2)
│  ├─ public-api/                  # WBS 1.4  — API Key, 4 GET endpoint, export
│  ├─ master-data/                 # nguyên liệu, nhà cung cấp, công thức BOM
│  ├─ receiving/                   # WBS Nhóm 2 — kiểm hàng cảng, OCR, xác nhận 2 lớp
│  │  └─ ocr/                      #   OcrProvider (gemini | openai)
│  ├─ inventory/                   # WBS Nhóm 3 — lô, bao lẻ, QR, FEFO, override
│  ├─ qc/                          # WBS 3.4  — biệt trữ QC, tem Vàng/Xanh/Đỏ
│  ├─ labeling/                    # in tem QR/nhiệt (WBS 3.2)
│  ├─ production/                  # WBS Nhóm 4 — lệnh SX, 20 lô, cân lẻ, đóng gói
│  ├─ tracing/                     # WBS 5.1  — truy xuất 2 chiều
│  ├─ dashboard/                   # WBS 5.1  — tổng quan tồn
│  ├─ realtime/                    # WebSocket gateway
│  └─ jobs/                        # WBS 3.6  — cron 00:00
└─ test/                           # e2e
```

## 3. Cấu trúc bên trong 1 module (bắt buộc đồng nhất)

```
modules/<ten-module>/
├─ <ten>.module.ts
├─ <ten>.controller.ts             # chỉ route + validate + gọi service
├─ <ten>.service.ts                # nghiệp vụ
├─ dto/
│  ├─ create-<ten>.dto.ts
│  ├─ update-<ten>.dto.ts
│  └─ <ten>-query.dto.ts
├─ entities/
│  └─ <ten>.entity.ts
├─ enums/                          # (nếu riêng module)
├─ policies/ | rules/              # validation logic phức tạp (FEFO, ...)
├─ <ten>.service.spec.ts           # unit test cạnh file
└─ index.ts                        # public API của module (export những gì cho phép)
```

## 4. Quy tắc đặt tên file
- `kebab-case.<loại>.ts`: `lot-split.service.ts`, `create-receipt.dto.ts`, `jwt-auth.guard.ts`.
- 1 class chính / 1 file. Tên file = tên class dạng kebab.
- Thư mục module: **số ít, kebab-case** (`master-data`, `production`).
- Test: `*.spec.ts` (unit), `*.e2e-spec.ts` (e2e).
- Migration: `<timestamp>-<MoTaNgan>.ts`.

## 5. Quy tắc import
- Alias: `@common/*`, `@config/*`, `@modules/*`, `@database/*` (xem `tsconfig.json`).
- Import giữa module **chỉ** qua `@modules/<ten>` (index.ts), cấm import sâu `@modules/<ten>/entities/...` từ module khác, trừ entity được export tường minh.
- `common/` **không** import từ `modules/`.

## 6. Nơi đặt từng loại code (tra nhanh)
| Cần làm | Đặt ở |
|---------|-------|
| Quy tắc FEFO / bao dùng dở | `inventory/rules/` |
| Validate NSX/HSD | `receiving/rules/receipt-validation.rule.ts` |
| Sinh QR `[LOT]-[SEQ]/[TOTAL]-[HASH]` | `common/utils/qr.util.ts` + `inventory/lot-split.service.ts` |
| Chuyển kg ↔ gram | `common/utils/weight.util.ts` |
| Mã lỗi | `common/constants/error-codes.ts` |
| Cron job | `modules/jobs/` |

## 7. Frontend `apps/web/src/`

```
app/                 # Route (App Router) — chỉ ghép layout + gọi component trong features/
  (auth)/login       # T0
  (tablet)/tablet    # Khung Tablet + /tablet/[screen] (T1–T9)
  (desktop)/pc       # Khung PC + /pc/[screen] (P1–P5), /pc = Tổng quan
  dev/components     # Thư viện thành phần — chỉ bản mock (dev); 404 với NEXT_PUBLIC_DATA_MODE=api|demo
components/
  ui/                # shadcn/ui (Radix) đã map màu sang token — KHÔNG sửa màu ở đây
  shared/ forms/ feedback/ layout/ data/ scan/ tables/   # thành phần dùng chung theo design-system
features/<miền>/     # Màn & logic giao diện theo nghiệp vụ: receiving, warehouse, approval, qc, issue,
                     # production, trace, inventory, admin, auth, navigation (registry màn, phân quyền)
services/            # Gọi Backend (api-client, auth, inventory…) — chế độ API thật
mocks/               # Dữ liệu & "server" demo (demo-db, demo-seed, demo-accounts) — CHỈ chế độ demo
lib/                 # Tiện ích thuần: business-rules (bản chép rule Backend), weight, qr, format, csv, roles…
types/               # Kiểu dữ liệu dùng chung (auth, inventory, wms)
```

| Cần làm | Đặt ở |
|---------|-------|
| Màn mới | `features/<miền>/<mã-màn>-<tên>.tsx` + khai báo trong `features/navigation/screens.ts` và `tablet-registry.tsx`/`pc-registry.tsx` (kèm endpoint) |
| Ngưỡng / thuật toán nghiệp vụ dùng ở UI | `lib/business-rules.ts` (import ngưỡng từ `apps/api/src/common/constants/thresholds.ts`) |
| Đổi kg ↔ gram, hiển thị khối lượng | `lib/weight.ts` |
| Dữ liệu demo / hành động demo | `mocks/demo-db.ts` (mọi hành động ghi audit) |
| Màu, cỡ chữ, khoảng cách | `docs/design-system/tokens.css` (không hard-code hex) |
| Test frontend | `*.spec.ts` cạnh file được test (Jest, `npm test -w @hogia/web`) |
