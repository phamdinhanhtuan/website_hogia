# 07 — Thành phần & trạng thái

## Badge trạng thái
Dạng viên thuốc, cao 28px (Tablet 32px), có **icon + chữ**. Màu theo `01-colors.md` §7. Tem QC (Vàng/Xanh/Đỏ) hiển thị dạng huy hiệu lớn hơn (cao 40px) ở trang chi tiết lô.

## Form
- Nhãn trên input, luôn hiển thị (không dùng placeholder thay nhãn).
- Trường bắt buộc: dấu `*` đỏ + chữ "Bắt buộc" cho trình đọc.
- Lỗi: dưới trường, chữ `danger`, icon ⛔; viền input đỏ.
- Cảnh báo OCR: viền + nền vàng/đỏ (xem `01-colors.md` §6).
- Nhập khối lượng: ô số lớn, bàn phím số (`inputmode="numeric"`), bộ chọn đơn vị `g | kg`, dòng quy đổi bên dưới.
- Trường chỉ-đọc (sau khi chốt/đóng băng): nền `#F1F5F9`, biểu tượng khóa 🔒.

## Toast / Banner
| Loại | Màu | Thời gian |
|------|-----|-----------|
| Thành công | `success` nhạt | 3 giây |
| Thông tin | `info` nhạt | 5 giây |
| Cảnh báo | `warning` nhạt | Đến khi đóng |
| Lỗi | `danger` nhạt | Đến khi đóng |
| **Xin ngoại lệ realtime** (Trưởng kho) | `warning` đặc, cố định trên cùng | Đến khi xử lý |
Vị trí: **trên cùng, giữa** (Tablet) / **trên phải** (PC). Không che Action Bar.

## Dialog
Căn giữa; tiêu đề + icon theo ngữ nghĩa; footer `[Hủy] ……… [Hành động]`. Nút Danger/Confirm đúng màu. Esc đóng (PC) trừ dialog nguy hiểm.

## Bảng / danh sách
- Cột mặc định: định danh → nội dung → trạng thái → **thao tác (cuối phải)**.
- Hàng có cảnh báo: viền trái 4px theo mức Đỏ/Cam/Vàng + icon.
- Tablet: dùng **thẻ** (card) thay bảng khi cột > 4.

## Loading / rỗng / lỗi
| Trạng thái | Hiển thị |
|-----------|----------|
| Loading | Skeleton (ưu tiên) hoặc spinner trong nút khi gửi |
| Rỗng | Icon + 1 câu + nút hành động đề xuất |
| Lỗi mạng | Banner `danger` + `[Thử lại (P)]`; Tablet cho phép **hàng đợi** thao tác khi offline ngắn (PWA) và hiển thị "Đang chờ đồng bộ" |
| Mất quyền/phiên hết | Chuyển màn đăng nhập, giữ dữ liệu nháp nếu có |

## Chuyển động
Ngắn (≤ 200ms), chỉ để báo phản hồi. **Cấm** nhấp nháy liên tục. Ngoại lệ: chấm đỏ thông báo realtime (1 lần pulse).

## Âm thanh/rung (Tablet)
- Quét thành công: beep ngắn + rung nhẹ. Quét sai/lỗi: beep đôi + rung mạnh. Có thể tắt trong Cài đặt.

## Icon
Một bộ duy nhất: **Lucide**. Cỡ 24px (Tablet), 16–20px (PC). Mỗi ngữ nghĩa một icon cố định: ✔ check (đạt/xác nhận), ✖ x (lỗi), ⚠ triangle-alert (cảnh báo), 🔒 lock (khóa), 📷 camera, 🖨 printer, 🔍 scan-line (quét QR).

## Truy cập (A11y)
- Mọi thông tin màu có kèm icon + chữ.
- Tương phản AA; focus ring rõ.
- `aria-label` cho nút icon; `role="alert"` cho lỗi/cảnh báo realtime.
