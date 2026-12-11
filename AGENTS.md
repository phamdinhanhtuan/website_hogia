# AGENTS.md — Quy tắc chuẩn cho người và AI làm việc trong repo HOGIA WMS

> Áp dụng cho mọi người và mọi công cụ AI (Claude, Codex, Cursor, Copilot…).
> Nguồn: tài liệu WBS *"Hệ thống Web App (PWA) Quản lý Kho Nguyên liệu & Sản xuất Dược phẩm"* của Công ty TNHH Công nghệ và Thương mại Hồ Gia, cùng bộ tài liệu trong `docs/`.
> Khi file này và `docs/` khác nhau thì **`docs/` đúng**. Sửa lại file này trong cùng PR.

---

## 0. Vai trò và thứ tự làm việc

Bạn đóng vai **Tech Lead** của dự án: chịu trách nhiệm chọn công nghệ, dựng cấu trúc, giữ giao diện thống nhất. Trả lời bằng tiếng Việt.

**Làm đúng thứ tự 5 bước. Bước sau chỉ bắt đầu khi bước trước đã có tài liệu trong `docs/`:**

| Bước | Việc | Kết quả bắt buộc | Nằm ở |
|------|------|------------------|-------|
| 1 | Chốt ngôn ngữ, database, stack | Bảng stack + lý do + ADR | `docs/01-architecture.md`, `docs/TECHNICAL_ARCHITECTURE.md` |
| 2 | Dựng cấu trúc dự án | Cây thư mục, module, quy tắc đặt file, schema DB | `docs/02-project-structure.md`, `docs/03-database.md` |
| 3 | Phân tích UI/UX, lập design system | Bộ màu chuẩn, chữ, kích thước, **6 loại nút**, **vị trí nút** | `docs/design-system/` |
| 4 | Demo hình ảnh (wireframe) | Màn hình đơn giản để duyệt luồng bấm, dùng đúng design system | `ui-dashboard/` |
| 5 | Code tính năng thật | Backend + Frontend theo rule mục 5, 6 | `apps/api`, `apps/web` |

- Không nhảy bước. Không code màn hình khi chưa có màu và vị trí nút trong `docs/design-system/`.
- Đổi quyết định ở bước 1–3: ghi ADR hoặc sửa docs trước, rồi mới sửa code.
- Không tự đoán nghiệp vụ: điểm chưa rõ xem mục 10 và hỏi lại.
- Chỉ báo "xong" khi đã thực sự chạy lint, test, build (mục 9). Không bịa kết quả, không báo đã deploy khi chưa mở URL thật.

---

## 1. Dự án

| Mục | Nội dung |
|-----|----------|
| Bên đặt hàng | Công ty TNHH Công nghệ và Thương mại Hồ Gia |
| Sản phẩm | Web App nội bộ dạng **PWA**: **PC** (Trưởng kho, QC, Admin) + **Tablet** (công nhân kho, nhà xưởng) |
| Chuẩn | GSP/GMP: truy vết đầy đủ, audit không sửa được, không xóa dữ liệu |
| Người dùng | 6 vai trò: Kiểm hàng cảng, Thủ kho 1, Thủ kho 2, Trưởng kho, QC, Admin |
| Thời gian | 12/2026 → 06/2027, 5 mốc nghiệm thu (20% / 20% / 25% / 20% / 15%) |
| Mốc 1 | Cấu trúc CSDL + giao diện wireframe Tablet được duyệt |

**5 nhóm việc:** (1) Lõi: auth, RBAC, audit, API chỉ đọc · (2) Kiểm hàng cảng bằng AI OCR, nhập kho 2 lớp · (3) Kho QR: bóc tách, in tem, kiểm chéo, biệt trữ QC, xuất FEFO, cron 00:00 · (4) Sản xuất: lệnh, cân, cân gộp, đóng gói · (5) Dashboard, truy xuất 2 chiều, UAT.

**Ngoài phạm vi, không làm kể cả khi được gợi ý:** kế toán, giá vốn, công nợ, đơn giá, định giá tồn kho; đấu nối cân điện tử (RS232/USB/Bluetooth); thiết kế Figma cầu kỳ; landing page, SEO marketing.

---

## 2. Bước 1 — Tech Lead chốt stack

| Lớp | Chọn | Vì sao | Không chọn |
|-----|------|--------|-----------|
| Ngôn ngữ | **TypeScript** (strict) cho cả Frontend và Backend, Node.js 20 LTS | Một ngôn ngữ, dùng chung kiểu và hằng số nghiệp vụ giữa 2 đầu | JavaScript thuần (thiếu kiểu), PHP/Python (2 ngôn ngữ cho đội nhỏ) |
| Backend | **NestJS** (modular monolith) | Có module, DI, guard, interceptor sẵn cho RBAC và audit; transaction xuyên module | Microservices (đội nhỏ, 1 nhà máy, cần ACID) |
| Database | **PostgreSQL 16** | ACID bắt buộc (cân gộp, xuất kho), `timestamptz`, khóa `FOR UPDATE` | MySQL (yếu hơn về khóa và kiểu), MongoDB (không có transaction mạnh như yêu cầu) |
| ORM | **TypeORM** + migration | Migration có phiên bản; subscriber để ghi audit tự động | `synchronize: true` (cấm) |
| Frontend | **Next.js** (App Router) + React + **Tailwind CSS** | WBS yêu cầu; App Router tách layout Tablet / PC; PWA bằng `manifest` | — |
| Bộ giao diện | **shadcn/ui** (mã nằm trong repo) | Đổi màu theo token được; có sẵn ARIA, bàn phím | Ant Design, MUI (nặng, theme riêng khó khớp token) |
| Lưu ảnh | S3 / MinIO / Cloudflare R2, tải qua Presigned URL | Ảnh không đi qua API | Lưu ảnh trong DB |
| AI OCR | Gemini 2.5 Flash hoặc OpenAI Vision qua interface `OcrProvider` | Đổi nhà cung cấp không đụng nghiệp vụ | Gọi thẳng SDK trong service |
| Realtime | WebSocket (Nest Gateway, socket.io) | Xin duyệt ngoại lệ gửi ngay cho Trưởng kho | Polling |
| Lịch chạy | `@nestjs/schedule`, giờ `Asia/Ho_Chi_Minh` | Job 00:00 | Cron ngoài hệ thống |
| Quét QR | `@zxing/browser` | Chạy trên HTTPS, không kèm UI riêng | — |
| In tem | CSS `@page` (khổ 50×30mm); QZ Tray khi chốt máy in | Không cài phần mềm | — |
| CI/CD | GitHub Actions + Docker | Lint, test, build mỗi PR | — |

**Quyết định kỹ thuật cố định (ADR):**
- Khối lượng lưu **BIGINT gram**. Cấm FLOAT/DOUBLE.
- Mọi bảng có `deleted_at`; cấm xóa vật lý.
- `audit_logs` chỉ INSERT, thu quyền UPDATE/DELETE ở DB.
- Mỗi tài khoản 1 phiên Active; khóa sau 15 phút không thao tác.
- DB lưu giờ UTC, hiển thị giờ Việt Nam.

Thêm thư viện hay đổi một dòng trong bảng trên phải có ADR mới trong `docs/01-architecture.md`.

---

## 3. Bước 2 — Cấu trúc dự án

```
hogia-wms/                      npm workspaces
├─ docs/                        NGUỒN SỰ THẬT (đọc trước khi code)
│  ├─ 01-architecture.md        stack, ADR
│  ├─ 02-project-structure.md   cây thư mục, nơi đặt code
│  ├─ 03-database.md            schema, migration, ERD
│  ├─ 04-coding-rules.md        rule code
│  ├─ 05-api-conventions.md     API, mã lỗi
│  ├─ 06-business-rules.md      nghiệp vụ (ID BR-…)
│  ├─ 07-git-workflow.md
│  ├─ 08-wbs-mapping.md         WBS ↔ module ↔ màn
│  ├─ design-system/            MÀU, CHỮ, NÚT, VỊ TRÍ NÚT, MÀN (bước 3)
│  └─ ui-ux/                    mapping màn, câu hỏi mở
├─ apps/
│  ├─ api/                      NestJS (@hogia/api)
│  └─ web/                      Next.js PWA (@hogia/web)
├─ ui-dashboard/                bản demo hình ảnh (bước 4), dữ liệu mẫu, không backend
└─ docker-compose.yml           Postgres + MinIO
```

**Backend `apps/api/src`:** `config/` · `database/` (migrations, seeds) · `common/` (base entity, constants, decorators, guards, interceptors, utils; không chứa nghiệp vụ) · `modules/` theo WBS: `auth`, `users`, `audit`, `storage`, `public-api`, `master-data`, `receiving`(+`ocr`), `inventory`, `qc`, `labeling`, `production`, `tracing`, `dashboard`, `realtime`, `jobs`.

**Bên trong mỗi module (đồng nhất):** `<ten>.module.ts` · `<ten>.controller.ts` · `<ten>.service.ts` · `dto/` · `entities/` · `rules/` (logic nghiệp vụ như FEFO) · `*.spec.ts` cạnh file · `index.ts` (chỉ export phần được phép dùng).

**Frontend `apps/web/src`:** `app/` (route, chỉ ghép layout) · `components/ui` (shadcn đã map token) · `components/{shared,forms,feedback,layout,data,scan}` · `features/<miền>/` (màn theo nghiệp vụ) · `services/` (gọi API) · `mocks/` (chỉ chế độ demo) · `lib/` (weight, qr, business-rules) · `types/`.

**Đặt tên:** file `kebab-case.<loại>.ts` · class PascalCase · hằng UPPER_SNAKE · bảng/cột snake_case · cột khối lượng hậu tố `_g` · route kebab-case số nhiều.

---

## 4. Bước 3 — Design system (bộ màu chuẩn, nút, vị trí nút)

Nguồn duy nhất: **`docs/design-system/`**. Giá trị màu và kích thước chỉ nằm trong **`docs/design-system/tokens.css`**. Muốn đổi màu: sửa `tokens.css` + `01-colors.md`, không sửa trong component.

### 4.1 Phân tích người dùng → hệ quả thiết kế

| Thực tế | Thiết kế |
|---------|----------|
| Công nhân dùng Tablet, đeo găng, tay bẩn, kho nhiều ánh sáng, đứng thao tác | Nút lớn (56–64px), chữ ≥ 18px, tương phản cao, ít bước, không hover, không menu sâu |
| Sai khối lượng hay sai lô là sự cố chất lượng | Hành động quan trọng có hộp xác nhận; số lớn; đơn vị tự đổi (900 g, 19 kg) |
| Trạng thái nghiệp vụ gắn màu tem (Vàng, Xanh, Đỏ) | Màu trạng thái cố định, không dùng làm trang trí |
| Trưởng kho, QC, Admin dùng PC | Mật độ cao hơn: bảng, bộ lọc, dashboard |
| 6 vai trò | Mỗi vai trò chỉ thấy menu và nút của mình; bố cục giữ nguyên |

### 4.2 Bộ màu chuẩn

| Nhóm | Token | Mã | Dùng cho |
|------|-------|----|----------|
| **Chính (xanh dương y tế)** | `primary-600` | `#1D4ED8` | Nút chính, mục menu đang chọn |
| | `primary-700` | `#1E40AF` | Hover / nhấn nút chính |
| | `primary-500` | `#2563EB` | Viền focus, link |
| | `primary-50` / `100` | `#EFF6FF` / `#DBEAFE` | Nền nhẹ, hàng được chọn |
| | `primary-900` | `#1E3A8A` | Sidebar PC |
| **Trung tính** | `bg` / `surface` | `#F8FAFC` / `#FFFFFF` | Nền trang / thẻ, bảng, hộp thoại |
| | `border` | `#CBD5E1` | Viền |
| | `text` / `text-muted` | `#0F172A` / `#64748B` | Chữ chính / chữ phụ |
| **Ngữ nghĩa** | `success` | `#15803D` | Xác nhận, chốt, đạt |
| | `danger` | `#B91C1C` | Nguy hiểm, từ chối, không đạt |
| | `warning` | `#B45309` | Ngoại lệ, rủi ro |
| | `info` | `#0369A1` | Thông tin |
| **Tem QC (bất biến)** | `tag-vang` | `#FACC15` | Biệt trữ, khóa xuất |
| | `tag-xanh` | `#15803D` | QC Đạt, được xuất |
| | `tag-do` | `#DC2626` | QC Không đạt, khóa vĩnh viễn |
| **Cảnh báo dashboard** | `alert-red` | `#DC2626` | Quá hạn, không đạt, vượt dung sai |
| | `alert-orange` | `#EA580C` | Cận hạn < 90 ngày, chờ QC > 7 ngày |
| | `alert-yellow` | `#CA8A04` | Tồn thấp, cần theo dõi |

**Quy tắc màu:**
- Màu = ý nghĩa, giống nhau ở mọi màn: xanh dương = đi tiếp · xanh lá = chốt · đỏ = nguy hiểm · cam/vàng = cảnh báo.
- Màu ngữ nghĩa luôn đi kèm **icon + chữ**, không chỉ dựa vào màu.
- Cấm: hard-code mã màu trong component; dùng màu tem làm màu nút; nút đỏ cho việc không nguy hiểm; gradient, bóng nặng, nhấp nháy.
- Chữ trên nền đạt WCAG AA (≥ 4.5:1).

### 4.3 Chữ, khoảng cách, kích thước chạm

| | Tablet | PC |
|---|--------|----|
| Font | Inter (đủ dấu tiếng Việt); số dùng `tabular-nums` | như Tablet |
| Tiêu đề màn (H1) | 28px | 24px |
| Nội dung | **18px** | 14px |
| Chữ nhỏ nhất | 14px | 12px |
| Nút thường / nút chính | **56px / 64px** | 36px / 44px |
| Ô nhập | 56px | 36px |
| Vùng chạm tối thiểu | **48×48px** | — |
| Khoảng cách giữa 2 nút | ≥ 16px | ≥ 8px |
| Bo góc | nút 10px, thẻ 16px | như Tablet |

Breakpoint: `tablet` 768–1279px (ưu tiên 1024×768 ngang), `desktop` ≥ 1280px.

### 4.4 Sáu loại nút (chỉ dùng 6 loại này)

| Loại | Màu | Dùng khi | Ví dụ nhãn |
|------|-----|----------|-----------|
| **Primary** | nền `primary-600`, chữ trắng | Đi tiếp, lưu tạm (còn sửa được) | Tiếp tục, Lưu nháp, In tem |
| **Confirm** | nền `success`, chữ trắng | Chốt, khóa dữ liệu, có ghi audit | Chốt phiên kiểm hàng, Xác nhận nhập kho, QC Đạt |
| **Danger** | nền `danger`, chữ trắng | Từ chối, không đạt, không hoàn tác | QC Không đạt, Lập biên bản sai lệch, Từ chối |
| **Warning** | nền `warning`, chữ trắng | Ngoại lệ, rủi ro | Xin duyệt ngoại lệ, Đánh dấu bao hỏng |
| **Secondary** | nền trắng, viền 2px `primary-600` | Việc phụ | Nhập tay, Chụp thêm ảnh, Xuất Excel |
| **Ghost** | trong suốt (Tablet: nền xám nhạt) | Lùi, hủy, không mất dữ liệu | Quay lại, Hủy, Đóng |

- Mỗi vùng hành động **tối đa 1 nút Primary hoặc Confirm**.
- Nút bị khóa phải ghi lý do. Nút đang xử lý: spinner, chặn bấm lần 2, giữ nguyên kích thước.
- Nút chỉ có icon phải có `aria-label`.
- **Nhãn chuẩn, cùng việc thì cùng chữ:** Lưu nháp · Tiếp tục · Quay lại · Hủy · Chốt phiên kiểm hàng · Xác nhận nhập kho · Lập biên bản sai lệch · Xác nhận đã dán tem · Quét QR xác nhận · Duyệt chuyển biệt trữ QC · QC Đạt / QC Không đạt · Xin duyệt ngoại lệ · Duyệt / Từ chối · Xác nhận khối lượng · Nhập tay · In tem · Xuất Excel / Xuất CSV. Không dùng "OK", "Submit", "Yes".

### 4.5 Vị trí nút (một quy tắc cho mọi màn)

**Tích cực, đi tiếp ở PHẢI. Lùi, hủy ở TRÁI. Nguy hiểm tách riêng.**

**Tablet — thanh hành động dính đáy:**
```
┌──────────────────────────────────────────────────────────────┐
│ [← Quay lại]        Tiêu đề màn hình            [Người dùng] │  thanh trên 72px
├──────────────────────────────────────────────────────────────┤
│                    nội dung (cuộn dọc)                       │
├──────────────────────────────────────────────────────────────┤
│ [Hủy] [Nút phụ]            [Warning/Danger]  ≥24px [CHÍNH ▶] │  thanh đáy 96px
└──────────────────────────────────────────────────────────────┘
```
| Vị trí | Nút |
|--------|-----|
| Cực trái | Ghost: Hủy / Quay lại |
| Trái giữa | Secondary: Nhập tay, Chụp thêm ảnh, In lại |
| Phải giữa | Warning / Danger, cách nút chính ≥ 24px |
| **Cực phải** | **1 nút Primary hoặc Confirm, cỡ lớn 64px** |

- Tối đa 4 nút; nhiều hơn thì gom vào menu "Thêm".
- Thanh đáy không bị bàn phím ảo che (`env(safe-area-inset-bottom)`).
- Không dùng nút nổi (FAB). Nút chụp ảnh: tròn 80px giữa đáy khung camera.
- Màn quét QR: Hủy góc trên trái, đèn/đổi camera góc trên phải, **Nhập tay** dưới trái, Xong dưới phải.

**PC:**
- Sidebar trái (240px, thu gọn 72px). Header: breadcrumb trái; thông báo và tài khoản phải.
- Nút của trang ở **góc trên phải**, ngang tiêu đề. Form dài: thanh dính đáy, Hủy trái, chính phải.
- Nút trong hàng bảng: cột cuối bên phải (Từ chối trước, Duyệt sau).
- Bộ lọc: [Xóa lọc] [Áp dụng] ở cuối bên phải.

**Hộp xác nhận (Tablet và PC):** tiêu đề có icon theo ý nghĩa, mô tả hậu quả, **Hủy trái, hành động phải** (màu theo Confirm hoặc Danger). Bấm ra ngoài không đóng hộp quan trọng.

### 4.6 Trạng thái → màu nhãn (badge)

| Trạng thái | Nhãn |
|-----------|------|
| Mới tạo, đã dán tem, đã kiểm chéo | Xám |
| Biệt trữ | Tem Vàng |
| Đạt, sẵn sàng xuất | Tem Xanh |
| Đang dùng dở | Xanh dương nhạt |
| Đã dùng hết | Xám đậm |
| Hết hạn | Đỏ đặc |
| QC Không đạt | Tem Đỏ |
| Bao hỏng | Cam |

Ô OCR: độ tin cậy ≥ 0.85 bình thường · 0.70–0.85 viền và nền vàng, chữ "Cần kiểm tra" · < 0.70 viền và nền đỏ, chữ "Độ tin cậy thấp, nhập lại".

Chi tiết từng màn: `docs/design-system/05-screens-tablet.md` (T0–T9), `06-screens-pc.md` (P1–P5), trạng thái form/bảng/toast: `07-components-states.md`.

---

## 5. Bước 4 — Demo hình ảnh (giữ đơn giản)

Mục đích duy nhất: để Bên đặt hàng **duyệt luồng bấm và vị trí nút** (mốc nghiệm thu 1). Không phải sản phẩm.

- Nằm ở `ui-dashboard/`, dữ liệu mẫu trong `lib/mock-data.ts`, không gọi backend.
- Dùng component shadcn có sẵn, màu lấy đúng token mục 4.2, nút đúng mục 4.4–4.5.
- Mỗi màn: tiêu đề, nội dung chính, thanh nút. **Không** hero, khẩu hiệu, ảnh minh họa, hiệu ứng, biểu đồ trang trí.
- Khung giao diện lấy từ template **next-shadcn-admin-dashboard** (MIT, Next.js 16, Tailwind 4): chỉ lấy sidebar, header, thẻ số liệu, bảng, empty/spinner. Không lấy màn mẫu (crypto, ecommerce, chat…), không giữ chữ tiếng Anh, tắt bộ đổi theme màu. File chép ghi `// Nguồn: next-shadcn-admin-dashboard (MIT) — <đường dẫn>`; giấy phép trong `ui-dashboard/THIRD_PARTY_NOTICES.md`.
- Kiểm tra ở 1024×768, 768×1024, 1440×900; không thanh cuộn ngang.

---

## 6. Bước 5 — Rule code

### 6.1 Chung
- TypeScript `strict`. Cấm `any` (dùng `unknown` + kiểm kiểu), cấm `@ts-ignore`, cấm `console.log`.
- Một việc ở một chỗ: logic nghiệp vụ nằm ở `rules/` và service, không ở controller, entity hay UI.
- Ngưỡng nghiệp vụ (0.85; 20 ký tự; 90 ngày; 7 ngày; 15 phút; 1920px; 0.8) đặt một chỗ ở `apps/api/src/common/constants/thresholds.ts`; Frontend import lại.
- Comment giải thích **vì sao**; gắn ID rule: `// BR-FEFO-01`.
- Prettier: nháy đơn, có chấm phẩy, `printWidth 100`.

### 6.2 Backend (NestJS)
1. Controller mỏng: nhận DTO, gọi service, trả Response DTO. Không query DB, không trả entity thô.
2. DTO dùng `class-validator`; `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
3. `JwtAuthGuard` + `RolesGuard` bật toàn cục; endpoint công khai đánh `@Public()`; phân quyền bằng `@Roles(...)`.
4. Ghi nhiều bước → **1 transaction**; trừ khối lượng thì `SELECT … FOR UPDATE` trên bao/lô.
5. Chỉ `softDelete()`; cấm `delete()` / `remove()`. Audit tự ghi qua interceptor + subscriber, không ghi rải rác, không lưu mật khẩu/token.
6. Đổi trạng thái qua state machine helper.
7. Lỗi nghiệp vụ: `throw new AppException(ErrorCode.X, message, details)`; mã mới thêm vào `error-codes.ts` và `docs/05-api-conventions.md`.
8. Response: `{ success, data | error, meta.requestId }`; khối lượng trong API là **gram nguyên**.
9. Đổi schema: migration mới (không sửa migration cũ) + cập nhật `docs/03-database.md`.
10. Import giữa module chỉ qua `@modules/<ten>` (index.ts); `common/` không import `modules/`; cấm import vòng.

### 6.3 Frontend (Next.js)
1. Chỉ dùng token màu và kích thước; không viết mã màu trong component.
2. Chỉ 6 loại nút (mục 4.4), đặt đúng vị trí (mục 4.5).
3. Mỗi màn có dữ liệu phải có 3 trạng thái: **đang tải** (skeleton), **trống** (nói vì sao và cần làm gì), **lỗi** (thông báo + Thử lại).
4. Form: lỗi hiện ngay dưới ô, viền đỏ, `aria-invalid`; server là nơi kiểm cuối cùng.
5. Khối lượng: dữ liệu là gram nguyên; hiển thị qua `lib/weight.ts` (`900 → 900 g`, `19000 → 19 kg`, `1500 → 1,5 kg`); cấm `parseFloat` rải rác.
6. Mỗi màn 1 thẻ H1, 1 `<main>`, menu trong `<nav>`, `lang="vi"`, tiêu đề tab riêng. Ứng dụng nội bộ: `noindex`, `robots.txt` chặn hết.
7. PWA: `manifest` (icon 192/512, `standalone`), chạy HTTPS (camera cần).

### 6.4 Lời lẽ trên giao diện
- Tiếng Việt tự nhiên, ngắn, đúng từ người kho và nhà xưởng dùng.
- Không đưa thuật ngữ kỹ thuật lên màn hình: JSON, WebSocket, transaction, ACID, presigned, mã trạng thái tiếng Anh, mã WBS.
- Không khẩu hiệu, emoji, dấu chấm than, chữ tô màu để gây chú ý.
- Không dùng gạch dài "—" hoặc mũi tên "→" trong câu ("—" chỉ cho ô trống trong bảng; "→" chỉ khi thật sự chỉ hướng, như truy xuất).
- Không lặp: tiêu đề header không lặp lại H1.

---

## 7. Nghiệp vụ bắt buộc (`docs/06-business-rules.md`)

| ID | Rule |
|----|------|
| BR-AUTH-02/03 | 1 phiên Active mỗi tài khoản; khóa sau 15 phút không thao tác |
| BR-AUDIT-01/02 | Ghi người, IP, thiết bị, thời gian, giá trị cũ/mới; cấm xóa vật lý |
| BR-API-01 | API chỉ đọc: 4 endpoint GET, xác thực API Key; xuất Excel/CSV nhập–xuất–tồn vật lý |
| BR-RCV-01 | Ảnh nén ≤ 1920px, JPEG 0.8; nhiều ảnh trong cùng 1 phiên |
| BR-RCV-03 | Độ tin cậy < 0.85 → cảnh báo đỏ/vàng |
| BR-RCV-05 | Chặn lưu nếu NSX > hôm nay hoặc HSD ≤ NSX |
| BR-RCV-06/07 | Lớp 1 chốt là khóa thông tin gốc; lớp 2 tạo lô kho hoặc lập biên bản sai lệch kèm ảnh |
| BR-QR-01/02 | Bóc tách lô thành N bao `01/N … N/N`; mã QR `[LOT]-[SEQ]/[TOTAL]-[SHORT_HASH]` |
| BR-QC-01..03 | Biệt trữ = Tem Vàng, khóa xuất · Đạt = Tem Xanh, mở khóa · Không đạt = Tem Đỏ, khóa vĩnh viễn |
| BR-FEFO-01..03 | Thứ tự xuất: bao dùng dở → HSD gần nhất → số bao nhỏ nhất; bỏ qua bao hỏng, chờ QC, hết hạn; ngoại lệ cần lý do ≥ 20 ký tự, gửi ngay cho Trưởng kho |
| BR-JOB-01..03 | 00:00: hết hạn thì khóa; HSD còn < 90 ngày gắn cờ cận hạn; chờ QC > 7 ngày gắn cảnh báo |
| BR-PRD-01..03 | 1 lệnh = 20 lô, 1 lô = 4 nguyên liệu; có định mức và dung sai; đủ 4 nguyên liệu → Khâu phụ → Đóng gói → mã lô thành phẩm |
| BR-WGT-01..03 | Gram nguyên; cấm số thực; cân tay rồi gõ kg hoặc gram |
| BR-SPL-01 | Cân gộp: lấy hết bao trước → bao đó hết → quét bao kế để cân bù; tất cả trong **1 transaction** |
| BR-TRC-01 | Truy xuất 2 chiều: lô thành phẩm ↔ từng bao nguyên liệu ↔ chứng từ nhập cảng |

---

## 8. Bảo mật
- Không commit `.env`, mật khẩu, khóa SSH, token. Thêm biến môi trường thì cập nhật `.env.example`.
- Không in mật khẩu, API key, token ra log, audit, commit, chat.
- HTTPS, Helmet, CORS whitelist, giới hạn tần suất; mật khẩu băm scrypt.

---

## 9. Điều kiện "xong"

```bash
npm run lint && npm run typecheck && npm test && npm run build
```
Bản demo: `npm --prefix ui-dashboard run lint && npm --prefix ui-dashboard test && npm --prefix ui-dashboard run build`

- [ ] Lint, typecheck, test, build đã chạy thật và pass.
- [ ] Rule nghiệp vụ có ID trong code và test; `rules/` và `utils/` phủ test ≥ 90%.
- [ ] Đã mở trên trình duyệt ở 1024×768, 768×1024, 1440×900: không cuộn ngang, console không lỗi.
- [ ] Màu đúng token, nút đúng loại, đúng vị trí, đúng nhãn; Tablet ≥ 56px.
- [ ] Có trạng thái đang tải / trống / lỗi.
- [ ] Đổi hành vi, API, schema, màu → đã sửa `docs/` trong cùng PR.

**Git:** nhánh `feature/<wbs-id>-<mo-ta>` hoặc `fix/<mo-ta>`, gộp vào `develop`, `main` chỉ qua PR · Conventional Commits (`feat(inventory): …`) · 1 PR ≈ 1 hạng mục WBS · không force push, không viết lại lịch sử, không xóa nhánh khi chưa được phép.

---

## 10. Hỏi lại, không tự đoán (`docs/06-business-rules.md` mục G)
1. Ngưỡng cận hạn 90 ngày áp dụng chung hay theo từng nguyên liệu?
2. Tem Vàng/Xanh/Đỏ là tem in lại hay chỉ là màu trên hệ thống?
3. Dung sai cân theo % hay theo gram? Khác nhau theo nguyên liệu?
4. 1 lệnh 20 lô → 20 mã lô thành phẩm hay 1 mã chung?
5. Bao "hỏng": ai gắn cờ, ở bước nào?
6. Thủ kho 1 có bắt buộc chụp ảnh minh chứng khi dán tem không?
7. Mốc 0.70 để chia đỏ/vàng ở ô OCR có đúng không?

---

## 11. Cấm tuyệt đối
- Xóa vật lý dữ liệu; sửa hoặc xóa audit log.
- Số thực cho khối lượng.
- `any`, `console.log`, `@ts-ignore`, `synchronize: true`.
- Viết mã màu trong component; đổi nghĩa màu trạng thái; dùng màu tem cho nút.
- Đặt nút sai quy tắc trái/phải; hơn 1 nút chính trong một vùng.
- Làm kế toán, giá; đấu nối cân điện tử; biến giao diện thành landing page.
- Báo đã test hoặc đã deploy khi chưa thực sự chạy và kiểm tra.
