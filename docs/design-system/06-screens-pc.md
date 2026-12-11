# 06 — Màn hình PC (Admin / Trưởng kho / QC)

Thư viện UI: **shadcn/ui** (mặc định) hoặc Ant Design — chọn **một** và dùng thống nhất. Theme lấy từ `tokens.css`.

## Layout chung
- Sidebar trái 240px (thu gọn 72px), nền `primary-900` (đen), chữ trắng; mục đang chọn nền trắng mờ 16%.
- Menu hiển thị theo role (RBAC); mục không có quyền **ẩn**, không chỉ disabled.
- Header: breadcrumb trái; chuông thông báo + user menu phải.
- Nội dung tối đa 1440px, padding 24px.

## P1. Dashboard tồn vật lý (WBS 5.1)
- Hàng thẻ KPI (4 thẻ): Tổng tồn (kg), Lô cận hạn (Cam), Lô quá hạn (Đỏ), Lô chờ QC > 7 ngày (Cam).
- Bảng tồn theo NL/lô: cột Mã lô, NL, Tồn còn (g→hiển thị thông minh), HSD, Trạng thái (badge), **Cảnh báo (Đỏ/Cam/Vàng)**.
- Bộ lọc trên bảng: NL, trạng thái, mức cảnh báo, khoảng HSD. `[Xóa lọc (G)] [Áp dụng (P)]` cuối phải.
- Hành động trang (trên phải): `[Xuất Excel (S)] [Xuất CSV (S)]`.

## P2. Truy xuất 2 chiều (WBS 5.1)
- Ô tìm: mã lô TP hoặc mã lô/bao NL; toggle **Xuôi / Ngược**.
- Kết quả: cây/timeline có thể mở rộng; mỗi nút liên kết sang chi tiết (ảnh chứng từ, lịch sử cân, audit).
- Hành động trên phải: `[Xuất báo cáo truy xuất (S)]`.

## P3. Duyệt ngoại lệ & phê duyệt lô (Trưởng kho)
- Bảng yêu cầu chờ; nhận realtime (toast + chấm đỏ trên chuông).
- Cột thao tác cuối: `[Từ chối (D, sm)] [Duyệt (C, sm)]`; bấm → dialog nhập ghi chú (tùy chọn).

## P4. Quản lý lệnh sản xuất / BOM
- Danh sách lệnh; trên phải `[+ Tạo lệnh sản xuất (P)]`.
- Form BOM: bảng 4 NL (định mức, dung sai min/max) — nhập **gram**, hiển thị quy đổi.
- Thanh dính đáy: `[Hủy (G)] ………… [Lưu nháp (P)] [Phát hành lệnh (C)]`.

## P5. Quản trị
- Người dùng & vai trò; **Phiên làm việc** (xem/đóng phiên); **API Key** (tạo, thu hồi, chỉ hiện key 1 lần); **Audit log** (lọc theo user/entity/thời gian, xem diff cũ/mới dạng 2 cột).
- Audit log **chỉ đọc** — không có nút sửa/xóa.

## Bảng dữ liệu chuẩn
- Hàng cao 40px, header đậm `#F1F5F9`, sọc không bắt buộc, hover `primary-50`.
- Số khối lượng căn **phải**, `tabular-nums`.
- Phân trang dưới phải; chọn cỡ trang (20/50/100).
- Trạng thái rỗng: icon + mô tả + (nếu có quyền) nút Primary tạo mới.
