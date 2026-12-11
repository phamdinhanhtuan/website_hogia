# Kiến trúc kỹ thuật — quyết định, hiện trạng, triển khai

> Tài liệu này ghi **quyết định chọn công nghệ** và **hiện trạng triển khai** (11/12/2026).
> Thiết kế module, ADR, bảo mật chi tiết: [01-architecture.md](01-architecture.md). Cấu trúc thư mục: [02-project-structure.md](02-project-structure.md).

## 1. Stack đang dùng

| Lớp | Công nghệ (phiên bản) | Vì sao chọn | Phương án đã cân nhắc |
|-----|----------------------|-------------|------------------------|
| Frontend | Next.js 16.5 (App Router) + React 19.3 + TypeScript 5 + Tailwind CSS 4.3 | Đúng định hướng WBS §2. App Router tách layout Tablet/PC, PWA bằng `manifest.ts` | — |
| UI PC | shadcn/ui trên Radix UI 1.8 + design token HoGia | WBS §1.2 cho phép shadcn/Ant/Material. shadcn là mã nguồn nằm trong repo, đổi được theo token; Radix lo bàn phím/ARIA | Ant Design, MUI: bundle nặng, theme riêng khó khớp `tokens.css` |
| Quét QR | `@zxing/browser` 0.1 | WBS §2 nêu đích danh; chạy trên HTTPS | `html5-qrcode`: kèm UI riêng, khó theo design system |
| In tem | CSS `@page` theo khổ tem (BR-QR-03) | Không cần cài phần mềm trên máy in | QZ Tray/Print Bridge: để sau khi chốt máy in (Q-UI-03) |
| Backend | NestJS 11.2 + TypeORM 0.3.31 | Modular monolith, transaction ACID xuyên module (cân gộp, xuất kho) | Codebase B (NestJS + Prisma): loại ngày 10/12/2026 vì chưa có rule + test; FastAPI/Laravel: không có lợi thế về tiến độ |
| CSDL | PostgreSQL 16 | ACID, `timestamptz`, soft delete (WBS §2) | — |
| Lưu ảnh | S3 / MinIO / R2 (MinIO trong `docker-compose.yml`) | Presigned URL, client nén ảnh trước khi tải | — |
| AI OCR | Gemini 2.5 Flash / OpenAI Vision qua adapter `OcrProvider` | Structured JSON Output (WBS 2.2) | — |
| Test | Jest 29 + ts-jest (api và web dùng chung) | Không thêm thư viện; test rule nghiệp vụ và đối chiếu api ↔ web | — |

Không có thư viện nào được thêm trong đợt hoàn thiện này. Đã bỏ `class-variance-authority`, vì không còn nơi nào dùng.

## 2. Hiện trạng theo WBS

Ký hiệu: ✅ xong, có test tự động · 🟡 có một phần hoặc chưa có test · ⬜ chưa làm. "Web" = màn hình chạy trên Dữ liệu demo; "API" = Backend thật.

| WBS | Web | API | Ghi chú |
|-----|-----|-----|---------|
| 1.1 Setup PWA, DB, Storage | ✅ | 🟡 | PWA manifest, HTTPS khi chạy trên Vercel. Backend chưa có migration khởi tạo; module storage, CI/CD chưa có |
| 1.2 Auth, RBAC 6 vai trò, phiên | ✅ | 🟡 | 1 phiên Active, tự khóa sau 15 phút. API: login/logout/heartbeat chạy được, chưa có test tự động (cần Postgres) |
| 1.3 Audit bất biến, soft delete | ✅ | 🟡 | API: audit chỉ INSERT (subscriber), `deleted_at`; chưa có test tự động |
| 1.4 Cổng Read-only, CSV | ✅ | ⬜ | CSV chống chèn công thức; 4 endpoint GET chờ BA (Q-API) |
| 2.1–2.4 Kiểm cảng (OCR), nhập 2 lớp | ✅ | 🟡 | API mới có rule NSX/HSD + test; OCR trên web là mô phỏng |
| 3.1–3.5 QR, in tem, kiểm chéo, biệt trữ, FEFO | ✅ | 🟡 | API có rule FEFO, trạng thái bao, lý do ngoại lệ + test; chưa có WebSocket |
| 3.6 Cron 00:00 | — | ⬜ | Việc của Backend |
| 4.1–4.4 Lệnh SX, cân lẻ, cân gộp, đóng gói | ✅ | 🟡 | API có rule cân gộp + test |
| 5.1 Dashboard, truy xuất 2 chiều | ✅ | ⬜ | |
| 5.2 UAT, deploy production | 🟡 | ⬜ | Bản demo chạy trên Vercel; UAT tại kho chưa làm |

Backend nghiệp vụ (WBS nhóm 2–5) chưa làm vì vướng 3 việc: file `schema_kho_san_xuat_duoc_pham.sql` mà tài liệu BA dẫn tới không có trong bộ tài liệu bàn giao; cấu trúc CSDL chi tiết là điều kiện nghiệm thu Đợt 1; và còn câu hỏi nghiệp vụ mở ([06 §G](06-business-rules.md), [ui-ux/OPEN_QUESTIONS.md](ui-ux/OPEN_QUESTIONS.md)).

## 3. Môi trường & triển khai

| Môi trường | Thành phần | Cách chạy |
|-----------|-----------|-----------|
| Local | Web :3001, API :3000, Postgres 16 + MinIO | `README.md` gốc (`docker compose up -d`) |
| Trình diễn (Vercel) | Chỉ `apps/web`, `NEXT_PUBLIC_DATA_MODE=demo` | Project Vercel `website-hogia`, Root Directory `apps/web`, Node 22.x, biến `NEXT_PUBLIC_DATA_MODE=demo` cho Production + Preview. Mỗi lần push tạo bản Preview; bản Production hiện được deploy thủ công từ `develop` vì `main` còn khung khởi tạo cũ. Không có Backend; dữ liệu nằm trong trình duyệt người xem |
| Staging / Production | Web (`NEXT_PUBLIC_DATA_MODE=api`) + API + Postgres + S3 | Chưa dựng. API cần máy chủ Node chạy lâu dài (WebSocket, cron 00:00) và Postgres có backup, nên không đặt trên Vercel Functions |

Kiểu bản dựng web (`mock`/`api`/`demo`): [ui-ux/FRONTEND.md §2](ui-ux/FRONTEND.md).

Header bảo mật (CSP, chống nhúng khung, `nosniff`, `Permissions-Policy` camera) nằm ở `apps/web/next.config.ts`, áp dụng như nhau cho mọi môi trường.

## 4. Kiểm tra chất lượng

`npm run lint && npm run typecheck && npm test && npm run build` (thư mục gốc) phải pass trước khi merge. Kết quả lần chạy gần nhất: [FINAL_REPORT.md](FINAL_REPORT.md).
