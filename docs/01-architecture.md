# 01 — Kiến trúc tổng thể

## 1. Tổng quan

```
┌────────────────────────┐        HTTPS         ┌────────────────────────────────┐
│ Tablet (PWA)  - Worker │◄───────────────────►│                                │
│ PC (Responsive) - Admin│   REST + WebSocket   │   NestJS API (modular monolith)│
└────────────────────────┘                      │                                │
        ▲  camera QR (zxing)                    │  Auth │ Audit │ Inventory ...  │
        ▲  in tem: CSS @page / Print Bridge     └───────┬───────────┬────────────┘
                                                        │           │
                              ┌─────────────────────────┘           └──────────────┐
                              ▼                    ▼                               ▼
                       PostgreSQL 16        S3 / MinIO / R2               AI Vision API
                      (ACID, soft delete)   (ảnh chứng từ, biên bản)   (Gemini 2.5 Flash / OpenAI)
                              ▲
                              │ Read-only API Key (4 endpoint GET + export Excel/CSV)
                       Phần mềm kế toán ngoài (tích hợp sau)
```

## 2. Tech stack (theo định hướng WBS mục 2)

| Lớp | Công nghệ | Ghi chú |
|-----|-----------|---------|
| Frontend | Next.js (React) + TypeScript + Tailwind CSS | PWA cài được trên Tablet Android/iOS. PC dùng shadcn/ui (hoặc Ant Design) |
| Backend | **NestJS** (TypeScript, Node 20 LTS) | Modular monolith |
| ORM | TypeORM + migrations | Bắt buộc migration, cấm `synchronize: true` ngoài local |
| Database | **PostgreSQL 16** | ACID bắt buộc, soft delete toàn hệ thống |
| File | AWS S3 / MinIO / Cloudflare R2 | Presigned URL, client upload trực tiếp |
| AI OCR | Gemini 2.5 Flash / OpenAI Vision | Structured JSON Output, lưu `raw_ocr_json` |
| Realtime | WebSocket (Nest Gateway, socket.io) | Duyệt ngoại lệ (override) realtime |
| Cron | `@nestjs/schedule` | Job 00:00 hàng ngày |
| Quét QR | `html5-qrcode` hoặc `@zxing/browser` | Chạy HTTPS |
| In tem | CSS `@page` hoặc Print Bridge / QZ Tray | Zebra, TSC, Xprinter |
| CI/CD | GitHub Actions + Docker | Pipeline cơ bản |

## 3. Kiểu kiến trúc: Modular Monolith

Chọn **modular monolith** thay vì microservices vì: đội nhỏ, 1 nhà máy, cần transaction ACID xuyên module (cân gộp nhiều bao, xuất kho + cập nhật trạng thái bao). Mỗi module độc lập về mặt code để sau này tách được.

Quy tắc phụ thuộc giữa module (xem `02-project-structure.md`):
```
core (config, database, common)  ← mọi module được import
auth, audit                      ← cross-cutting, các module nghiệp vụ import
inventory, qc                    ← nghiệp vụ kho
production                       ← phụ thuộc inventory (xuất NL)
reporting / public-api           ← chỉ ĐỌC, phụ thuộc mọi module qua service/read-model
```
- **Cấm** import vòng (circular). Module A cần dữ liệu module B → gọi qua `BService` được `exports`, không query thẳng entity của B bằng repository riêng.
- Nghiệp vụ phức tạp nằm ở **domain service**, controller chỉ validate + gọi service.

## 4. Các quyết định kỹ thuật (ADR)

| ID | Quyết định | Lý do |
|----|-----------|-------|
| ADR-01 | Khối lượng lưu **BIGINT theo GRAM** (không FLOAT/DOUBLE) | Tránh sai số; WBS cho phép NUMERIC(12,3) kg hoặc BIGINT gram. Chọn gram: tính toán nguyên, so sánh chính xác. UI tự chuyển đổi hiển thị (900g thay vì 0.9kg, 19kg) |
| ADR-02 | **Soft delete** (`deleted_at`) mọi bảng; cấm `DELETE` vật lý | Yêu cầu GMP/audit. Repository mặc định lọc `deleted_at IS NULL` |
| ADR-03 | Audit trail **bất biến**: bảng `audit_logs` chỉ INSERT; revoke UPDATE/DELETE ở DB | Chuẩn GSP/GMP |
| ADR-04 | Audit ghi bằng **interceptor + TypeORM subscriber**, không rải rác trong service | Không sót hành vi |
| ADR-05 | Mỗi tài khoản **1 phiên Active**; tự khóa sau **15 phút** không tương tác | Yêu cầu WBS 1.2. Bảng `work_sessions`, JWT mang `sid` |
| ADR-06 | Ảnh nén ở client (≤1920px, JPEG 0.8) → upload qua **Presigned URL** | Giảm tải API |
| ADR-07 | AI OCR qua **adapter** (`OcrProvider` interface) | Đổi Gemini ↔ OpenAI không đụng nghiệp vụ |
| ADR-08 | Transaction ACID cho: cân gộp (Split-Bag), chốt 2 lớp, xuất kho, biệt trữ | Không để trạng thái nửa vời |
| ADR-09 | Public API tách guard riêng: **API Key + tài khoản chỉ đọc** | WBS 1.4 |
| ADR-10 | Realtime override qua WebSocket gateway, room theo role `TRUONG_KHO` | WBS 3.5 |
| ADR-11 | Không tích hợp cân điện tử; nhập tay kg/gram, validate server | Ngoài phạm vi |
| ADR-12 | Giờ hệ thống lưu **UTC** (`timestamptz`), hiển thị `Asia/Ho_Chi_Minh` | Cron 00:00 chạy theo giờ VN (`TZ=Asia/Ho_Chi_Minh` + cron timezone) |

## 5. Bảo mật
- HTTPS bắt buộc (PWA + camera yêu cầu secure context).
- Mật khẩu: băm bằng **scrypt** (`node:crypto`, không cần native addon; định dạng `scrypt$salt$hash`). Có thể nâng lên argon2id sau nếu Bên Đặt hàng yêu cầu. JWT access ngắn hạn (15 phút) gắn `sid` của phiên làm việc; mỗi request guard kiểm tra phiên ACTIVE + gia hạn `last_activity_at`.
- RBAC 6 vai trò: `KIEM_HANG_CANG`, `THU_KHO_1`, `THU_KHO_2`, `TRUONG_KHO`, `QC`, `ADMIN` (+ `API_READONLY` cho tích hợp).
- Rate limit, Helmet, CORS whitelist, validate DTO (`class-validator`, `whitelist: true`, `forbidNonWhitelisted: true`).
- Secrets chỉ qua biến môi trường, không commit `.env`.

## 6. Môi trường
| Env | Mục đích |
|-----|---------|
| local | `docker-compose up` (Postgres + MinIO) |
| staging | UAT cho Bên Đặt hàng. Bản trình diễn giao diện (chỉ Dữ liệu demo) chạy trên Vercel — xem [TECHNICAL_ARCHITECTURE.md §3](TECHNICAL_ARCHITECTURE.md) |
| production | Nhà máy thật |

## 7. Observability
- Log JSON (pino), gắn `requestId`, `userId`.
- Health: `GET /health` (DB, storage).
- Lỗi nghiệp vụ trả `code` ổn định (xem `05-api-conventions.md`).
