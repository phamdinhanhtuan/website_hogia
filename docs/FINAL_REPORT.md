# Báo cáo hoàn thiện — HOGIA WMS (11/12/2026)

> Phạm vi đợt này: rà soát và hoàn thiện mã nguồn đang có, kiểm thử, triển khai bản trình diễn lên Vercel, đẩy mã lên GitHub.
> Báo cáo **không** khẳng định hệ thống đạt chuẩn GSP/GMP: chuẩn đó cần quy trình, thẩm định (validation) và nghiệm thu tại nhà máy, không chỉ có chức năng phần mềm.

## 1. Tổng quan dự án

Web App (PWA) quản lý kho nguyên liệu và sản xuất dược phẩm cho Công ty TNHH Công nghệ và Thương mại Hồ Gia. Có 6 vai trò, chạy trên Tablet tại kho và PC tại văn phòng. Monorepo gồm `apps/api` (NestJS 11 + TypeORM + PostgreSQL 16) và `apps/web` (Next.js 16 + React 19 + Tailwind 4 + shadcn/ui).

Lý do chọn từng công nghệ và các phương án đã loại: [TECHNICAL_ARCHITECTURE.md §1](TECHNICAL_ARCHITECTURE.md). Tóm tắt:
- Stack bám đúng định hướng WBS §2.
- Codebase gốc (TypeORM) được chọn ngày 10/12/2026 vì đã có tài liệu, rule nghiệp vụ và test. Bản khởi tạo cũ trên GitHub (Prisma, giao diện trống) bị thay thế.

## 2. Phân tích tài liệu

| Tài liệu | Dùng để |
|----------|---------|
| WBS & yêu cầu báo giá (8 trang, ảnh chụp) | Phạm vi, hạng mục loại trừ, tech stack, 5 đợt nghiệm thu → [08-wbs-mapping.md](08-wbs-mapping.md) |
| Tài liệu phân tích nghiệp vụ (DOCX: BR01–BR20, UC01–UC25, state machine) | Quy tắc `BR-*` trong [06-business-rules.md](06-business-rules.md), ánh xạ màn ↔ UC ở [ui-ux/SCREEN_MAPPING.md](ui-ux/SCREEN_MAPPING.md) |
| `schema_kho_san_xuat_duoc_pham.sql` (được DOCX dẫn tới) | **Không có** trong bộ tài liệu bàn giao. CSDL hiện dựng từ entity, xem [03-database.md](03-database.md) |

**Đã triển khai.**
- Toàn bộ luồng nghiệp vụ trên giao diện. Tablet có T0–T9: kiểm cảng có OCR, nhập kho 2 lớp, bóc tách và in tem QR, kiểm chéo, duyệt biệt trữ, QC, xuất kho FEFO có ngoại lệ, cân pha chế cân gộp, truy xuất nhanh. PC có P0–P5: tổng quan, tồn kho và cảnh báo 3 mức, truy xuất 2 chiều, phê duyệt, lệnh sản xuất/BOM, quản trị người dùng/phiên/API key/audit.
- Giao diện chạy trên "Dữ liệu demo": một server giả lập trong trình duyệt, kiểm lại rule và vai trò như Backend thật.
- Backend thật mới có đăng nhập, phiên, audit và các rule thuần có test.

**Chưa triển khai, và lý do.** Chi tiết theo từng mục WBS ở [TECHNICAL_ARCHITECTURE.md §2](TECHNICAL_ARCHITECTURE.md).
- API nghiệp vụ nhóm 2–5 chưa có, vì vướng 3 việc:
  - thiếu file schema SQL gốc;
  - cấu trúc CSDL chi tiết là điều kiện nghiệm thu Đợt 1;
  - còn câu hỏi nghiệp vụ mở ([06 §G](06-business-rules.md), [ui-ux/OPEN_QUESTIONS.md](ui-ux/OPEN_QUESTIONS.md), Q-UI-14 → Q-UI-19 đang ở trạng thái PROPOSED/OPEN).
- Gọi AI OCR thật cần API key; lưu ảnh S3 cần bucket.
- Chưa có WebSocket duyệt ngoại lệ, cron 00:00, QZ Tray.
- Xuất Excel `.xlsx` cần thêm thư viện, chưa được duyệt (Q-UI-11); hiện đã có xuất CSV.
- UAT tại kho chưa làm.

## 3. UI/UX

- **Nền tảng giao diện:** shadcn/ui (Radix) + Tailwind 4 + token HoGia. Ant Design, Material UI và template admin bị loại, lý do ở [DESIGN_SYSTEM.md §1](DESIGN_SYSTEM.md).
- **Design system:** [design-system/](design-system/README.md). Màu tem và cảnh báo cố định theo nghĩa, 6 loại nút, vị trí nút thống nhất, hai mật độ `touch`/`compact`.
- **Màn đã hoàn thiện:** đăng nhập; 10 màn Tablet (T0–T9); 9 màn PC (P0–P5, phần quản trị gồm 4 màn); thư viện thành phần `/dev/components` (chỉ ở bản dev).
- **Thay đổi trong đợt này:**
  - Chữ đạt tương phản WCAG AA; màu Tem Xanh đổi từ `#16A34A` (3,29:1) sang `#15803D` (Q-UI-14).
  - Tiêu đề tab riêng cho từng màn.
  - Bàn phím và focus dùng được cho tab, menu, dialog.
  - Khung PC dùng được trên màn hẹp: dưới 768px chỉ còn dải icon.
  - Màn đăng nhập hết tràn ngang ở 375px.
  - Bản trình diễn bỏ lựa chọn Backend.
- **Chỉnh cho buổi trình diễn khách hàng (11/12/2026):**
  - 7 màn chi tiết Tablet trước chỉ có logo ở góc trái thanh trên, nay có nút "← Quay lại" đúng [04-button-placement §1.3](design-system/04-button-placement.md). Các màn: Phiên kiểm cảng (2 bước), Kiểm đếm, Bóc tách lô, Kiểm chéo, Duyệt biệt trữ, Kiểm nghiệm.
  - Giao diện bỏ các dấu vết nội bộ: "Bản dựng GĐ1", mã rule `BR-*`, "DOCX §…", nhãn PROPOSED, "WBS … · API thật GĐ…" và link "Thư viện thành phần". Thẻ chức năng Tablet thay bằng mô tả ngắn. Trạng thái PROPOSED/OPEN vẫn theo dõi ở [OPEN_QUESTIONS](ui-ux/OPEN_QUESTIONS.md).
  - Gỡ 3 nút bị khóa đang chờ quyết định: Xuất Excel (Q-UI-11), Từ chối duyệt biệt trữ (chưa có quy tắc), Thêm người dùng (chưa có API). Không còn nút trưng bày nào không bấm được.
  - `/dev/components` chỉ còn ở bản dev; bản khách hàng trả 404.
  - Nhãn "Dữ liệu demo" vẫn giữ trên mọi màn, vì số liệu là dữ liệu mẫu.
  - Sửa tràn ngang ở Tablet dọc 768px mà lần đo trước bỏ sót, vì khi đó chỉ đo màn danh sách. Màn Kiểm đếm: cụm [−][số][+] không vừa nửa cột, nay 2 khối xếp chồng khi màn dưới 900px. Màn chi tiết lô ở Duyệt biệt trữ: lưới bao cố định 4 cột, nay 2/3/4 cột theo khổ màn.

## 4. Phát triển

**Chức năng hoàn thành trong đợt này.**
- Sửa lỗi nghiệp vụ:
  - đường "xin ngoại lệ" từng cho xuất bao đang chờ QC hoặc đã dùng hết;
  - xuất trùng một bao làm khối lượng âm;
  - kiểm chéo trên lô sai trạng thái kéo lô biệt trữ lùi về trạng thái trước;
  - khối lượng bao lấy từ quy cách đã chốt.
- Sửa lỗi bảo mật:
  - lách khóa phiên qua dialog đang mở;
  - dữ liệu của người dùng trước còn lại sau khi đăng xuất;
  - thiếu CSP và chống clickjacking;
  - CSV bị chèn công thức;
  - request treo không có hạn chờ;
  - bản production vẫn bật chế độ demo.
- Backend lên NestJS 11: `npm audit` từ 17 lỗ hổng về 0.
- Thêm kiểu bản dựng `demo` cho trang trình diễn.
- Sửa breakpoint responsive: preset dự án chỉ có `tablet:` và `desktop:`, nên các class `md:`/`sm:` trước đây không có tác dụng.

**Cấu trúc mã nguồn.** [02-project-structure.md](02-project-structure.md), [ui-ux/FRONTEND.md](ui-ux/FRONTEND.md). Thành phần quan trọng:
- `apps/api/src/modules/*/rules`: rule nghiệp vụ thuần, có test.
- `apps/web/src/lib/business-rules.ts`: bản chép rule phía web, có test đối chiếu với API.
- `apps/web/src/mocks/demo-db.ts`: server demo, giao dịch nguyên tử, kiểm vai trò.
- `apps/web/src/features/auth/session-store.ts`: phiên, khóa sau thời gian rảnh, một phiên cho mỗi tài khoản.

**Đã bỏ phần dư.** 12 file không dùng; gói `class-variance-authority`; màn preview không bao giờ chạy tới; class Tailwind không có tác dụng.

## 5. Kiểm thử

| Hạng mục | Cách kiểm | Kết quả |
|----------|-----------|---------|
| Lint | `npm run lint` (ESLint api + web, cấm `any`, cấm `console`) | PASS |
| Type check | `npm run typecheck` | PASS |
| Unit test API | Jest, 6 bộ: FEFO, trạng thái bao, cân gộp, NSX/HSD, QR, khối lượng gram | PASS 57/57 |
| Unit test web | Jest, 7 bộ: đối chiếu rule web ↔ API (800 bộ ngẫu nhiên), server demo, phiên, CSV, kiểu bản dựng | PASS 79/79 |
| Build | `npm run build` (api + web), thêm bản `NEXT_PUBLIC_DATA_MODE=demo` | PASS |
| Bảo mật phụ thuộc | `npm audit --omit=dev` | 0 lỗ hổng |
| Accessibility | axe-core (WCAG 2.0/2.1/2.2 A–AA + best-practice) trên mọi màn của 6 vai trò, cả khi mở dialog/sheet; quét lại khung PC ở 375/768/1440px | 0 vi phạm |
| Responsive | Đo `scrollWidth` từng màn: PC ở 375/768/1024/1440px; 9 màn Tablet ở 768×1024 và 1024×768, gồm cả màn chi tiết mở ra sau mỗi lượt bấm | Không tràn ngang (sau khi sửa 2 màn, xem dưới) |
| Chức năng (trình duyệt) | Đăng nhập 6 vai trò; luồng xuất kho FEFO, quét QR nhập tay, khóa phiên, đăng xuất; bản build production với CSP chặt | PASS, console không lỗi |
| Bấm thật toàn web | Bấm lần lượt mọi nút, link, tab trên các màn của 6 vai trò (355 lượt bấm, 43 trạng thái màn; mỗi lượt tải lại trang) và so trạng thái trước/sau | 0 nút chết. 17 lượt "không đổi" đã kiểm tay, đều đúng hành vi: tab kích hoạt khi nhấn chuột thật, cột đã sắp sẵn (lần 2 mới đảo), lựa chọn đang được chọn, "Áp dụng" khi chưa đổi bộ lọc |
| Production (Vercel) | curl 24 route và header; trình duyệt: đăng nhập Trưởng kho (PC) và Thủ kho 1 (Tablet), đăng xuất, màn Xuất kho FEFO ở 768px, khung PC ở 642px và 1440px | PASS: 22 route 200, `/` → `/login`, route lạ 404; console không lỗi; không request nào ra ngoài tên miền |

**Lỗi phát hiện và đã sửa trong lần kiểm này.**
- Build API lỗi kiểu `expiresIn` sau khi lên NestJS 11. Đã ép kiểu có kiểm định dạng Joi.
- Ở 375px:
  - màn đăng nhập tràn 622px;
  - khung PC tràn ngang;
  - bảng ở Tổng quan không cuộn được bằng bàn phím.
- Breakpoint `md:`/`sm:` không có tác dụng.
- GitHub từ chối push vì commit mang email riêng tư của tài khoản. Đã dùng địa chỉ noreply cho commit này, không đổi cấu hình git.
- Build trên Vercel lỗi `TS2307 @nestjs/common`. Vercel chỉ cài thư viện của web, nhưng `next build` kiểm kiểu cả test đối chiếu vốn import rule của API. Đã sửa bằng `tsconfig.build.json` (commit `37f52c4`); typecheck và Jest vẫn kiểm đủ test.

**Còn tồn tại.**
- Chưa thử camera thật trên iPad/Android; quét QR mới thử bằng nhập tay.
- Thiếu `apple-icon.png`, cần file ảnh từ thiết kế.
- Mã web chưa định dạng theo `.prettierrc` gốc. Lỗi này có từ trước và không ảnh hưởng lint.
- API chưa có test tích hợp (cần Postgres).
- Màn khóa phiên từng đóng hẳn một lần trong lúc hot-reload; tải lại và thử 2 lần không lặp lại.

## 6. Triển khai (Vercel)

| Mục | Giá trị |
|-----|---------|
| URL công khai | https://websitehogia.vercel.app (vào thẳng `/login`) |
| Project | Vercel `website-hogia`, Root Directory `apps/web`, Node 22.x, framework Next.js |
| Biến môi trường | `NEXT_PUBLIC_DATA_MODE=demo` (Production + Preview), không có biến bí mật nào |
| Deployment | `dpl_8p461ht5hEDgLgvLtgWbBkxtdwHa`, commit `26ad6f7`, trạng thái READY, đã gán tên miền trên (11/12/2026). Bản trước: `dpl_EvqxZwEBpnd5vv79gNHM758mFee4` (`ca5bf50`), `dpl_2wWPA83zd82gdSLBxe3F8q6Z98vY` (`37f52c4`) |
| Bảo mật | CSP `connect-src 'self'`, `frame-ancestors 'self'`, HSTS, `nosniff`, `Referrer-Policy: same-origin`, `X-Robots-Tag: noindex` và `robots.txt` chặn lập chỉ mục |

**Lưu ý vận hành.**
- Mỗi lần push lên `develop`, Vercel tự tạo một bản Preview. URL Preview cần đăng nhập Vercel (Vercel Authentication), chỉ tên miền trên là công khai.
- Bản Production hiện được deploy thủ công từ `develop`, vì `main` vẫn là khung khởi tạo cũ. Nhánh Production của Vercel mặc định là `main`, nên trước khi merge PR `develop → main` đừng push thẳng lên `main`: Vercel có thể deploy khung cũ đè lên bản trình diễn.
- Bản Production trước đó (trang giữ chỗ từ repo cũ) vẫn còn trong lịch sử Vercel, có thể rollback nếu cần.
- Đây là bản trình diễn giao diện: dữ liệu demo nằm trong trình duyệt của từng người xem, không có Backend và không lưu dữ liệu thật.

## 7. GitHub

| Mục | Giá trị |
|-----|---------|
| Repository | https://github.com/phamdinhanhtuan/website_hogia (private) |
| Nhánh | `develop`, nối tiếp `main` (`9e9a642`, commit khởi tạo cũ); `main` giữ nguyên, chưa merge |
| Commit | `d54959e` mã nguồn monorepo · `37f52c4` sửa build Vercel · `204d986` báo cáo · `ca5bf50` hoàn thiện giao diện trình diễn · `26ad6f7` sửa tràn ngang Tablet 768px |
| Trạng thái | Đã push, đã kiểm tra trên GitHub (`gh api …/branches`). Cây file trên `develop` không có `.env`, `node_modules`, `.next`, `dist`, `.claude/`; chỉ có `.env.example` chứa giá trị mẫu |

Đưa vào `main` cần một PR `develop → main`. Theo [07-git-workflow.md](07-git-workflow.md), PR này cần tech lead duyệt.

## 8. Đánh giá tổng thể

- **Giao diện (Đợt 1: duyệt wireframe Tablet):** đủ màn, đúng design system, đạt accessibility, có bản trình diễn online để Bên Đặt hàng duyệt tại https://websitehogia.vercel.app.
- **Backend:** nền tảng (cấu hình, phiên, audit, rule có test) chắc chắn. API nghiệp vụ là phần việc chính còn lại cho Đợt 2–5.
- **Cần làm tiếp, theo thứ tự:**
  1. Bên Đặt hàng cung cấp schema SQL và trả lời các câu hỏi mở.
  2. Sinh migration khởi tạo.
  3. Làm API nhóm 1.4 và 2 (OCR thật, S3).
  4. Chuyển từng màn từ Dữ liệu demo sang API.
  5. Dựng CI (lint, test, build) trên GitHub Actions.
  6. Dựng staging có Postgres.
