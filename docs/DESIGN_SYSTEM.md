# Design System — tóm tắt và quyết định

> Nguồn chi tiết duy nhất: [design-system/](design-system/README.md). Màu và kích thước chỉ lấy từ `design-system/tokens.css`.
> Tài liệu này ghi **lựa chọn nền tảng giao diện** và **bản đồ** tới từng quy chuẩn.

## 1. Nền tảng giao diện đã chọn

| Phương án | Kết luận | Lý do |
|-----------|----------|-------|
| **shadcn/ui (Radix UI) + Tailwind 4 + token HoGia** | **Chọn** | WBS §1.2 cho phép. Mã component nằm trong repo nên chỉnh được theo token (màu tem, mật độ chạm); Radix lo bàn phím, focus, ARIA cho dialog, select, tabs, radio |
| Ant Design | Loại | Hệ màu và kích thước riêng khó ép theo `tokens.css`; bundle lớn cho Tablet |
| Material UI | Loại | Ngôn ngữ thiết kế Google, khó đạt nút 56–64px và màu tem theo SOP |
| Template admin dựng sẵn | Loại | Kèm biểu đồ và trang mẫu ngoài nghiệp vụ, vi phạm nguyên tắc "không thêm nội dung không có trong tài liệu" |

## 2. Bản đồ quy chuẩn

| Hạng mục | Quy chuẩn chính | Chi tiết |
|----------|-----------------|----------|
| Màu | Xanh dương = hành động chính (`--color-primary-600`); màu tem Vàng/Xanh/Đỏ chỉ dùng cho trạng thái lô; cảnh báo 3 mức Đỏ/Cam/Vàng | [01-colors.md](design-system/01-colors.md) |
| Chữ, khoảng cách | Inter (có tiếng Việt); Tablet chữ thân 18px, PC 14px; bo góc 6/10/16px | [02-typography-spacing.md](design-system/02-typography-spacing.md) |
| Nút | 6 loại cố định; Tablet cao 48/56/64px, PC 28/36/44px; nhãn chữ tiếng Việt thống nhất | [03-buttons.md](design-system/03-buttons.md) |
| Vị trí nút | Hành động chính ở góc dưới phải (Tablet) / cuối cụm bên phải (PC); Hủy/Quay lại ở trái | [04-button-placement.md](design-system/04-button-placement.md) |
| Màn Tablet T0–T9, PC P0–P5 | Wireframe và luồng bấm | [05-screens-tablet.md](design-system/05-screens-tablet.md), [06-screens-pc.md](design-system/06-screens-pc.md) |
| Form, bảng, badge, toast, dialog | Trạng thái hover/focus/disabled/loading/rỗng/lỗi | [07-components-states.md](design-system/07-components-states.md) |
| Header, điều hướng, footer | Khung PC (sidebar + topbar), khung Tablet (thanh trên + thanh hành động dưới) | `apps/web/src/components/layout/` |

Xem trực quan mọi thành phần ở cả hai mật độ: `/dev/components` (chỉ có ở bản dựng `mock` chạy cho dev; bản `demo` cho khách hàng và bản `api` trả 404).

## 3. Thiết bị

| Thiết bị | Cách áp dụng |
|----------|-------------|
| Tablet (công nhân kho) | Mật độ `touch`: vùng chạm ≥ 48px, nút chính 56–64px, một hành động chính mỗi màn |
| PC (Trưởng kho, QC, Admin) | Mật độ `compact`: bảng + bộ lọc, nhiều thông tin trên một màn |
| Điện thoại | WBS không yêu cầu (chỉ PC + Tablet). Dưới 768px khung PC chỉ còn dải icon 72px, ẩn breadcrumb, bảng cuộn ngang trong khung; màn đăng nhập, PC và "Việc của tôi" không tràn ngang ở 375px. Các màn thao tác Tablet thiết kế cho ≥ 768px (dọc hoặc ngang) |

## 4. Accessibility

Đích là WCAG 2.2 AA: tương phản ≥ 4,5:1, trạng thái luôn có icon + chữ (không chỉ dựa vào màu), focus nhìn thấy, mọi dialog bắt focus và trả focus. Cách kiểm và kết quả: [ui-ux/FRONTEND.md §9–10](ui-ux/FRONTEND.md).
