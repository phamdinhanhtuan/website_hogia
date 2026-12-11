# Design System — WMS Dược phẩm (Tablet + PC)

> Mục tiêu: **mọi màn hình dùng chung 1 bộ màu, 1 bộ nút, 1 quy tắc vị trí nút** → không có chuyện "màn này nút xanh, màn kia nút đỏ, nút chỗ này chỗ kia".
> WBS không yêu cầu Figma cầu kỳ: PC dùng thư viện UI chuẩn (shadcn/ui hoặc Ant Design); Tablet chỉ cần wireframe luồng bấm đơn giản, nút lớn, tối ưu cảm ứng.

## Phân tích UI/UX từ yêu cầu

| Yếu tố | Hệ quả thiết kế |
|--------|-----------------|
| Người dùng Tablet = công nhân kho/nhà xưởng (găng tay, tay ướt/bẩn, ánh sáng kho, đứng thao tác) | Nút **lớn** (≥ 56px), khoảng cách rộng, chữ ≥ 18px, tương phản cao, **ít bước**, không hover/không menu sâu |
| Sai khối lượng/lô = sự cố chất lượng GMP | Hành động quan trọng cần **xác nhận rõ ràng**, hiển thị số lớn, đơn vị thông minh (900 g, 19 kg), cảnh báo bằng **màu + icon + chữ** (không chỉ màu) |
| Trạng thái nghiệp vụ gắn **màu tem**: Vàng (biệt trữ), Xanh (đạt), Đỏ (không đạt) | Màu trạng thái là **màu ngữ nghĩa cố định**, không dùng cho mục đích trang trí hay nút thường |
| Cảnh báo 3 mức Đỏ/Cam/Vàng (dashboard) | Thang cảnh báo riêng, thống nhất toàn hệ thống |
| OCR confidence < 0.85 | Viền + nền vàng/đỏ + icon cảnh báo trên trường nghi ngờ |
| Quét QR bằng camera, in tem | Màn quét toàn khung, nút Hủy/Nhập tay luôn nhìn thấy |
| PC: Trưởng kho/QC/Admin xem dashboard, duyệt, báo cáo | Mật độ thông tin cao hơn, bảng + bộ lọc, shadcn/Ant Design |
| 6 vai trò | Mỗi role thấy đúng menu/nút của mình; layout giữ nguyên |

## Danh mục tài liệu
| File | Nội dung |
|------|----------|
| [01-colors.md](01-colors.md) | Bảng màu chuẩn: thương hiệu, trung tính, ngữ nghĩa, màu tem, mức cảnh báo |
| [02-typography-spacing.md](02-typography-spacing.md) | Font, cỡ chữ, spacing, bo góc, bóng, độ tương phản |
| [03-buttons.md](03-buttons.md) | Loại nút, màu nút, kích thước, trạng thái, quy tắc dùng màu |
| [04-button-placement.md](04-button-placement.md) | **Vị trí nút** trên Tablet & PC, thanh hành động, dialog |
| [05-screens-tablet.md](05-screens-tablet.md) | Wireframe luồng & layout từng màn hình Tablet |
| [06-screens-pc.md](06-screens-pc.md) | Layout màn hình PC |
| [07-components-states.md](07-components-states.md) | Form, bảng, badge, toast, dialog, trạng thái rỗng/lỗi/loading |
| [tokens.css](tokens.css) | CSS variables (nguồn thật của màu/kích thước) |
| [tailwind.preset.ts](tailwind.preset.ts) | Preset Tailwind map từ tokens |

## 5 nguyên tắc cốt lõi
1. **Một hành động chính mỗi màn hình** (Primary), luôn ở **góc dưới bên phải** (Tablet) / **cuối cụm hành động bên phải** (PC).
2. **Màu = ý nghĩa.** Đen = hành động chính; Xanh lá = xác nhận/đạt; Đỏ = nguy hiểm/không đạt; Cam/Vàng = cảnh báo. Không đổi nghĩa theo màn hình.
3. **Không chỉ dựa vào màu**: luôn kèm icon + nhãn chữ (hỗ trợ người mù màu, ánh sáng kém).
4. **Cùng một việc → cùng một nút → cùng một chỗ.** Mọi nút "Hủy/Quay lại" ở trái; "Xác nhận/Tiếp tục" ở phải.
5. **Token trước, hex sau.** Code UI chỉ dùng token (`--color-primary`, `bg-primary`), cấm hard-code mã màu.

## Cách dùng trong code
```ts
// tailwind.config.ts
import preset from './docs/design-system/tailwind.preset';
export default { presets: [preset], content: [...] };
```
```css
/* globals.css */
@import '../docs/design-system/tokens.css';
```
Khi đổi màu/kích thước: **sửa duy nhất `tokens.css`** + cập nhật `01-colors.md`.

## Triển khai trong `apps/web` (12/2026)
- `apps/web/src/app/globals.css` nạp trực tiếp `tokens.css` + `tailwind.preset.ts` → class `bg-primary-600`, `text-warning-fg`, `h-input`, `shadow-card`… Không có màu khai báo trong web.
- **shadcn/ui** (Radix) cho PC: `components/ui/*` — tên màu shadcn (`primary`, `muted`, `destructive`, `ring`…) trỏ về token HoGia trong `@theme inline` của `globals.css`.
- **Breakpoint**: chỉ có `tablet:` (≥ 768px) và `desktop:` (≥ 1280px) từ `tailwind.preset.ts` (cùng các biến thể `max-tablet:`, `max-desktop:`). `sm:` / `md:` / `lg:` mặc định của Tailwind **không tồn tại** trong dự án — viết vào sẽ không có tác dụng. Khi cần ngưỡng khác, dùng giá trị tùy ý như `min-[960px]:`.
- **Mật độ**: `data-density="touch"` (Tablet: nút 56/64px, vùng chạm ≥ 48px) / `"compact"` (PC: 36/44px) — đặt ở layout `(tablet)` / `(desktop)`; cỡ chữ đổi theo token.
- Thành phần dùng chung: `components/shared` (Button 6 loại, StatusBadge, QrCode), `forms` (TextField OCR, WeightInput, SegmentedControl, Select/Date/Search, FormSection), `feedback` (Alert, ConfirmDialog có `error`, Progress, Skeleton, Empty/Error), `layout` (ActionBar, PageHeader, Breadcrumb, Drawer, khung PC/Tablet), `data` (DataTable, Pagination, FilterBar), `ui/tabs` (Tabs Radix). Menu "⋯" của dòng (04-button-placement) chưa cần: chưa màn nào có quá 2 thao tác/dòng, `scan` (QrScanner, ScanSheet, nhập tay).
- Xem trực quan mọi thành phần ở cả 2 mật độ: **`/dev/components`**.

## Triển khai trong `ui-dashboard` (bản demo hình ảnh, 12/2026)
- `ui-dashboard/src/app/globals.css` nạp trực tiếp `docs/design-system/tokens.css`; tên màu shadcn (`primary`, `muted`, `border`, `sidebar`…) chỉ trỏ về token, **không có mã màu** trong file này. Không có chế độ tối (tokens chưa định nghĩa).
- 6 loại nút là `variant` của `components/ui/button.tsx`: `default` (Primary), `confirm`, `danger`, `warning`, `secondary`, `ghost`. TypeScript chặn mọi `variant` khác.
- Mật độ: script đầu trang gắn `<html data-density="touch">` trên thiết bị cảm ứng, `"compact"` trên PC; kích thước nút/ô nhập lấy từ biến `--btn-h-*`, `--input-h`, `--touch-min` của `tokens.css`.
- Sidebar PC nền `primary-900` (đen), mục đang chọn nền trắng mờ 16% (06-screens-pc).
- `manifest.ts` không đọc được biến CSS nên ghi lại 2 mã `--color-bg`, `--color-primary-900`; đổi token thì đổi cả ở đây.
- Thanh hành động dính đáy (04-button-placement §1.2) là `components/common/action-bar.tsx`: `back` (Ghost) và `secondary` bên trái, `risk` (Warning/Danger, cách ≥ 24px) và đúng 1 `primary` (Primary/Confirm, `size="lg"`) ở cực phải, `note` ghi lý do khi nút bị khóa. Đang dùng ở T1, T2, T3, T4, T7, T8.
- Chữ Tablet: trong `[data-density="touch"]`, biến `--text-xs / --text-sm / --text-base` của Tailwind trỏ về `--font-caption / --font-body` (14px / 18px); menu trái dùng `--font-label` (16px).
