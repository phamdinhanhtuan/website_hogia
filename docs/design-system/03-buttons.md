# 03 — Nút (Buttons)

## 1. Các loại nút (chỉ dùng 6 loại này)

| Loại | Màu nền | Chữ | Viền | Dùng khi | Ví dụ |
|------|---------|-----|------|----------|-------|
| **Primary** | `primary-600 #171717` (đen) | Trắng | — | Hành động chính/tiếp tục của màn hình | "Tiếp tục", "Lưu nháp", "Chụp ảnh" |
| **Confirm** (Success) | `success #166534` | Trắng | — | **Chốt / xác nhận có hiệu lực nghiệp vụ** | "Chốt phiên", "Xác nhận lần 2", "QC Đạt", "Xác nhận cân" |
| **Danger** | `danger #991B1B` | Trắng | — | Hủy bỏ không hoàn tác, từ chối, không đạt | "QC Không đạt", "Từ chối", "Báo sai lệch" |
| **Warning** | `warning #92400E` | Trắng | — | Hành động ngoại lệ/rủi ro, cần cân nhắc | "Xin duyệt ngoại lệ", "Đánh dấu bao hỏng" |
| **Secondary** | Trắng | `primary-700` | 2px `primary-600` | Hành động phụ | "Nhập tay", "Chụp thêm ảnh", "In lại tem" |
| **Ghost / Neutral** | Trong suốt (Tablet: `#E2E8F0`) | `text` | — | Quay lại / Hủy thao tác (không mất dữ liệu) | "Quay lại", "Hủy", "Đóng" |

> **Phân biệt Primary vs Confirm:** Primary = đi tiếp/lưu tạm (đổi được). Confirm (xanh lá) = **khóa dữ liệu / đổi trạng thái có ghi audit**, không sửa được nữa. Người dùng nhìn màu biết hậu quả.

## 2. Kích thước

| Cỡ | Tablet | PC | Dùng khi |
|----|--------|----|----------|
| `lg` | **64px cao**, min-w 160px, chữ 20px/600 | 44px | Nút hành động chính cuối màn hình |
| `md` (mặc định) | **56px**, min-w 120px, chữ 18px/600 | 36px | Đa số nút |
| `sm` | 48px (chỉ trong bảng/thẻ) | 28px | Hành động trong hàng |
Nút có **icon 24px** bên trái nhãn (Tablet). Nút chỉ-icon phải có `aria-label` và vùng chạm ≥ 48px.

## 3. Trạng thái

| Trạng thái | Hiển thị |
|-----------|----------|
| Default | Như bảng mục 1 |
| Hover (PC) | Đậm hơn 1 bậc (`primary-700`, `success`→`#14532D`, …) |
| Pressed (Tablet) | Đậm hơn 1 bậc + thu nhỏ 98% |
| Focus | Viền 3px `primary-500` + offset 2px |
| Disabled | Nền `#E2E8F0`, chữ `#94A3B8`, không bấm được; **phải có tooltip/dòng lý do** vì sao bị khóa |
| Loading | Giữ kích thước, thay icon bằng spinner, **khóa bấm lần 2** (chống bấm đúp), nhãn giữ nguyên |

## 4. Nhãn nút (copy chuẩn tiếng Việt)
- Động từ + đối tượng, ngắn: "Chốt phiên kiểm hàng", "Xác nhận dán tem", "Quét bao tiếp theo".
- Không viết hoa toàn bộ. Không dùng "OK/Submit/Yes/No" chung chung.
- Cùng hành động → **cùng nhãn** ở mọi màn hình:

| Hành động | Nhãn chuẩn | Loại |
|-----------|-----------|------|
| Lưu tạm | **Lưu nháp** | Primary |
| Đi bước kế | **Tiếp tục** | Primary |
| Quay lại | **Quay lại** | Ghost |
| Hủy thao tác | **Hủy** | Ghost |
| Chốt lớp 1 | **Chốt phiên kiểm hàng** | Confirm |
| Chốt lớp 2 | **Xác nhận nhập kho** | Confirm |
| Báo sai lệch | **Lập biên bản sai lệch** | Danger |
| Xác nhận dán tem | **Xác nhận đã dán tem** | Confirm |
| Quét kiểm chéo | **Quét QR xác nhận** | Primary |
| Duyệt biệt trữ | **Duyệt chuyển biệt trữ QC** | Confirm |
| QC đạt / không đạt | **QC Đạt** / **QC Không đạt** | Confirm / Danger |
| Xin ngoại lệ | **Xin duyệt ngoại lệ** | Warning |
| Duyệt / Từ chối ngoại lệ | **Duyệt** / **Từ chối** | Confirm / Danger |
| Xác nhận cân | **Xác nhận khối lượng** | Confirm |
| Nhập tay | **Nhập tay** | Secondary |
| In tem | **In tem** | Primary |
| Xuất báo cáo | **Xuất Excel** / **Xuất CSV** | Secondary |

## 5. Xác nhận trước hành động nguy hiểm (Danger / Confirm không hoàn tác)
- Hiện **dialog xác nhận** nêu rõ hậu quả: "Lô LOT-001 sẽ chuyển Tem Đỏ và khóa vĩnh viễn."
- Dialog có 2 nút: **Ghost "Hủy"** (trái) và nút hành động đúng màu (phải).
- Hành động **không hoàn tác** (QC không đạt, chốt phiên): yêu cầu **nhấn giữ 1 giây** hoặc gõ xác nhận ở Tablet (tùy mức rủi ro — chốt với BA).

## 6. Cấm
- ❌ 2 nút Primary cạnh nhau. ❌ Nút Danger nằm sát nút Confirm (cách ≥ 24px + khác hàng trên Tablet).
- ❌ Nút chỉ khác nhau chữ nhưng giống màu cho hành động đối lập.
- ❌ Đổi vị trí/màu nút giữa các màn hình cùng loại.
