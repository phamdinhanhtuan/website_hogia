# Frontend `apps/web` — kiến trúc, chế độ dữ liệu, quyết định

## 1. Công nghệ & thư viện (đã cài — có lý do)

| Gói | Vì sao | Nguồn yêu cầu |
|-----|--------|---------------|
| `next` 16 (App Router, `cacheComponents`), `react` 19 | PWA chạy trên PC + Tablet | WBS §1, docs/01 |
| `tailwindcss` 4 + preset `docs/design-system/tailwind.preset.ts` | Map token → class, cấm hard-code màu | design-system README |
| `radix-ui`, `clsx`, `tailwind-merge` | Nền của shadcn/ui (Select, Sheet, Tabs, RadioGroup cho SegmentedControl) | 06-screens-pc ("shadcn/ui") |
| `lucide-react` | Icon kèm chữ cho mọi trạng thái/cảnh báo | 01-colors §"không chỉ dựa vào màu" |
| `sonner` | Toast (thành công 3s, thông tin 5s, cảnh báo/lỗi giữ đến khi đóng) | 07-components-states |
| `@zxing/browser`, `@zxing/library` | Quét QR bằng camera trên trình duyệt | BR-QR-04, UC13/UC16 |
| `qrcode` | Vẽ QR trên tem in (T3) | BR-QR-03 |
| `jest`, `ts-jest` (dev) | Test frontend — **cùng phiên bản Backend đang dùng**, không thêm gói mới vào monorepo | CLAUDE.md "test phải pass" |

Chưa cài (cần duyệt): thư viện xuất `.xlsx` (Q-UI-11).

## 2. Hai chế độ dữ liệu, ba kiểu bản dựng

| | Dữ liệu demo (`mock`) | API thật (`api`) |
|---|---|---|
| Chọn ở | Màn đăng nhập | Màn đăng nhập |
| Đăng nhập | Tài khoản demo cục bộ (`mocks/demo-accounts.ts`) | `POST /auth/login` của Backend |
| Dữ liệu nghiệp vụ | `mocks/demo-db.ts` — `localStorage` (`hogia.demo.db.v2`), đồng bộ realtime giữa tab bằng sự kiện `storage` | Chỉ đăng nhập/đăng xuất/heartbeat có endpoint. Màn khác hiện **"Backend chưa có API"** + danh sách endpoint (`ApiPendingNotice`, không hiện dữ liệu demo) |
| Nhãn | Badge "Dữ liệu demo" trên topbar mọi màn | Badge "API thật" |

Kiểu bản dựng (`NEXT_PUBLIC_DATA_MODE`, `lib/config.ts`):

| Giá trị | Dùng cho | Hành vi |
|---|---|---|
| `mock` (mặc định) | Máy dev | Công tắc chọn Dữ liệu demo / API thật trên màn đăng nhập |
| `api` | Môi trường thật | `DEMO_ALLOWED = false`: không có công tắc, phiên demo còn sót bị bỏ, `/dev` trả 404 (Q-UI-19) |
| `demo` | Trang trình diễn chưa có Backend (Vercel) | `API_ALLOWED = false`: chỉ Dữ liệu demo, không hiện lựa chọn Backend, CSP không mở `connect-src` tới API |
- Nguyên tắc: **không trình bày dữ liệu demo như dữ liệu thật**, không tự đặt endpoint chưa có trong docs/05 (xem OPEN_QUESTIONS §C).

`mocks/demo-db.ts` mô phỏng phía server:
- Mọi hành động kiểm tra lại quy tắc (không tin form) **và vai trò** (`requireRole` → `FORBIDDEN_ROLE` 403, quyền theo docs/05 §5).
- Đọc lại `localStorage` ngay trước khi ghi (tránh ghi đè thay đổi của tab khác), clone → kiểm tra → commit (giống transaction).
- Trả `ApiError` cùng mã lỗi với Backend; **ghi audit** (chỉ thêm, mới nhất đầu).
- Xóa ảnh = xóa mềm (`deletedImages` + `deletedAt`).
- Selector dùng chung (`splitQueue`, `crossCheckQueue`, `qcQueue`, `fefoBagsFor`, `isMaterialIssued`, `isOverrideActive`…) để hàng chờ ở màn và ở "Việc của tôi" không lệch nhau.

Nút "Khôi phục dữ liệu demo" đưa về bộ dữ liệu mẫu.

## 3. Quy tắc nghiệp vụ ở frontend

- `lib/business-rules.ts` chép **đúng thuật toán** từ `apps/api/src/modules/*/rules/*.rule.ts` (FEFO 3 tầng, NSX/HSD, OCR, lý do ngoại lệ ≥ 20, cân gộp, BOM) và **import ngưỡng** từ `apps/api/src/common/constants/thresholds.ts`. Test `business-rules.parity.spec.ts` chạy cùng bộ dữ liệu ngẫu nhiên qua cả hai bản để bảo đảm không lệch.
- Mục đích: khóa nút sớm, báo lỗi sớm, chạy demo. Backend vẫn là nơi kiểm tra cuối cùng.
- Khối lượng: luôn số nguyên gram; nhập g/kg qua `toGram()`; hiển thị qua `formatWeight()` (BR-WGT-01/02). Dung sai chỉ có một hàm (`isWithinTolerance` của Backend).

## 4. Phân quyền giao diện

- `features/navigation/screens.ts`: vai trò thấy màn nào — theo ma trận DOCX §8 (**PROPOSED**, Q-UI-10).
- `RoleGate` ẩn chức năng không thuộc vai trò (Tablet vẫn giữ khung + nút Quay lại/Đăng xuất); `SessionGuard` chặn khu vực Tablet/PC sai vai trò.
- Thấy màn ≠ được quyết định: Admin xem P3 nhưng nút Duyệt/Từ chối khóa (chỉ Trưởng kho, docs/05 — Q-UI-18).
- Đây chỉ là lớp hiển thị — quyền thật do `RolesGuard` của Backend.

## 5. Phiên làm việc & bảo mật phía trình duyệt

- **1 phiên/tài khoản** (BR-AUTH-02): sổ phiên chung trong `localStorage`. Đăng nhập nơi khác hoặc Admin đóng phiên → tab cũ chuyển màn thông báo tương ứng. Trạng thái "bị thay" được lưu nên F5 không làm sống lại.
- **Tự khóa** (BR-AUTH-03): khóa sau min(cấu hình client, `idleTimeoutSeconds` Backend) không thao tác, **không đăng xuất**. Lần chạm đầu tiên sau khi đã quá hạn sẽ khóa ngay chứ không gia hạn (tablet ngủ). Token Backend hết hạn cũng chỉ khóa (OPEN_QUESTIONS §D).
- **Màn khóa** là `<dialog>` mở bằng `showModal()`, luôn nằm trên cùng của top layer: dialog xác nhận, Sheet/ScanSheet, toast bên dưới đều bị vô hiệu. Camera quét QR dừng khi phiên không ở trạng thái hoạt động. Toast bị gỡ khi khóa/thay phiên/đăng xuất.
- **Đăng xuất / bị thay phiên** = điều hướng cứng (`window.location.replace`) để xóa toàn bộ state đang giữ ẩn (xem §8) — người dùng sau không thấy dữ liệu người trước nhập dở.
- Mọi request có hạn chờ 15 giây; nút "Đăng xuất" không bị khóa khi đang chờ mạng.
- **Header bảo mật** (`next.config.ts`):
  - CSP không cần nonce (giữ static shell). Bản dev thêm `'unsafe-eval'` + `ws:` cho HMR. `connect-src` gồm origin API — khi có realtime phải thêm origin WebSocket.
  - `frame-ancestors 'self'` + `X-Frame-Options: SAMEORIGIN` (chống clickjacking từ trang khác).
  - `nosniff`, `Referrer-Policy: same-origin`, `Permissions-Policy: camera=(self)`.
- **CSV xuất ra Excel**: ô chữ bắt đầu bằng `= + - @ Tab CR` được thêm `'` để Excel không chạy công thức (lý do ngoại lệ, mã lô từ QR nhà cung cấp là dữ liệu người dùng nhập).

## 6. Thiết bị & mật độ

- Tablet 1024×768: `data-density="touch"` — nút ≥ 56px, vùng chạm ≥ 48px, không dựa vào hover; thanh hành động dính đáy (nằm trong `<main>`).
- PC 1440×900: `data-density="compact"` — sidebar, breadcrumb, bảng 40px/dòng, phân trang 20/50/100.
- `/dev/components`: xem mọi thành phần ở 2 mật độ (chỉ bản `mock` khi chạy dev).

## 7. SEO, riêng tư & tiêu đề trang

- Ứng dụng nội bộ: meta `robots: noindex, nofollow` (layout gốc), `app/robots.ts` chặn mọi bot, header `X-Robots-Tag: noindex, nofollow` (next.config).
- Metadata chỉ có tên ứng dụng và tên màn, không chứa dữ liệu nghiệp vụ.
- Mỗi màn có tiêu đề tab riêng "Tên màn · HOGIA WMS" (WCAG 2.4.2). Layout trung gian phải khai báo `title: { default, template: TITLE_TEMPLATE }` — `title` dạng chuỗi sẽ xóa template của layout gốc.

## 8. Lưu ý Next 16 `cacheComponents`

Trang đã rời được giữ **ẩn kèm state** (React Activity), không bị hủy. Form nào chuyển trang sau khi gửi thành công phải tự dọn state khi rời trang (ví dụ màn đăng nhập xóa mật khẩu và trạng thái "đang gửi" trong cleanup của `useEffect`). Đăng xuất dùng điều hướng cứng vì lý do này (§5).

## 9. Accessibility (WCAG 2.2 AA) — quy ước đã áp dụng

- Focus trả về nút đã mở: Drawer, menu người dùng/chuông (Esc), P4 danh sách ↔ form, ô tìm kiếm sau khi xóa.
- Lựa chọn 1-trong-N dùng `SegmentedControl` (Radix RadioGroup: 1 điểm Tab, phím mũi tên) hoặc radio gốc trong `fieldset`; tab dùng `ui/tabs` (Radix: tabpanel, ←/→).
- Lỗi của thao tác trong dialog hiện **trong** dialog (`ConfirmDialog error`), không toast phía sau modal. Lý do khóa nút hiện bằng chữ (không chỉ tooltip).
- Nút lặp ở mỗi dòng có tên kèm mã (sr-only), VD "Duyệt ngoại lệ LOT2026-0123".
- Tương phản: chữ phụ `text-muted` chỉ trên nền trắng; trên `surface-muted` dùng `text`. Tem Xanh dùng `#15803D` (Q-UI-14).
- Ứng dụng chỉ có giao diện sáng: `color-scheme: light`, biến thể `dark:` của shadcn chỉ bật với class `.dark` (không dùng).

## 10. Kiểm thử

| Bộ test | Nội dung |
|---------|----------|
| `lib/business-rules.parity.spec.ts` | Đối chiếu bản chép web ↔ rule Backend: FEFO/validatePick (500 bộ ngẫu nhiên), cân gộp (300 bộ), NSX/HSD, QR của toàn bộ bao mẫu |
| `lib/business-rules.spec.ts`, `features/inventory/inventory-model.spec.ts` | BOM, dung sai, lý do ngoại lệ; mức cảnh báo tồn kho |
| `mocks/demo-db.spec.ts` | "Server" demo: giao dịch nguyên tử, vai trò, FEFO/ngoại lệ, xuất trùng, kiểm chéo sai trạng thái, QC, API key chỉ lưu prefix, đóng gói → hoàn tất |
| `features/auth/session-store.spec.ts` | Khóa sau rảnh, min(client, server), thay phiên giữa 2 tab, Admin đóng phiên |
| `lib/csv.spec.ts` | Chống chèn công thức, quy tắc bọc nháy |
| `lib/build-mode.spec.ts` | 3 kiểu bản dựng `mock`/`api`/`demo`: nguồn dữ liệu được phép, bỏ lựa chọn đã lưu không hợp lệ |

Kiểm kiểu: `npm run typecheck` kiểm mọi file kể cả `*.spec.ts`; `next build` dùng `tsconfig.build.json` (bỏ `*.spec.ts`, `src/test/`) vì test đối chiếu import rule của `apps/api` (cần NestJS) — bản deploy chỉ cài thư viện của web.

Accessibility được quét bằng axe-core (WCAG 2.0/2.1/2.2 A–AA + best-practice) trên mọi màn của 6 vai trò, cả trạng thái mở dialog/sheet. Không thêm axe vào dependency — chạy thủ công khi review.

## 11. Khác biệt so với cấu trúc thư mục đề xuất

- Không có thư mục `hooks/` và `config/` riêng: hook đặt cạnh tính năng dùng nó (`features/auth/use-session.ts`, `features/demo/use-actor.ts`…), cấu hình ở `lib/config.ts`. Giữ nguyên để không refactor diện rộng; có thể tách khi cần.

## 12. Lệnh

```bash
npm install
npm run dev:web                      # http://localhost:3001
npm run lint -w @hogia/web
npm run typecheck -w @hogia/web
npm test -w @hogia/web
npm run build -w @hogia/web
```
