# 05 — Màn hình Tablet (wireframe luồng)

Quy ước: `[Nút]` theo `04-button-placement.md`. Trạng thái nút: **P**=Primary, **C**=Confirm, **D**=Danger, **W**=Warning, **S**=Secondary, **G**=Ghost.

## T0. Đăng nhập & khóa phiên
- Form: Tên đăng nhập, Mật khẩu → `[Đăng nhập (P, lg)]` ở giữa dưới form.
- Đăng nhập khi đang có phiên khác: dialog "Phiên cũ sẽ bị đóng" → `[Hủy (G)] [Tiếp tục (P)]`.
- Sau 15 phút không thao tác: màn khóa phủ toàn màn hình, nhập lại mật khẩu → `[Mở khóa (P)]`.

## T1. Người kiểm hàng cảng — Phiên kiểm tra (WBS 2.1–2.4)
**Bước 1 – Chụp chứng từ**
- Lưới ảnh đã chụp (thumbnail 120px) theo loại: Vận đơn / Packing List / Tem bao bì / Hiện trạng. Mỗi ô có nhãn loại + nút xóa (icon, góc trên phải thumbnail).
- Nút chụp tròn 80px giữa đáy camera.
- Action Bar: `[Hủy (G)]` `[Chụp thêm ảnh (S)]` ………… `[Gửi nhận dạng AI (P)]`

**Bước 2 – Đối soát OCR (WBS 2.3)**
- Form các trường: Mã lô, Tên NL, Số bao, Quy cách, NSX, HSD. Trường `confidence < 0.85` có viền + nền vàng/đỏ + icon + chữ "Cần kiểm tra".
- Cạnh trường mã lô: `[Quét QR NCC (S, sm)]`.
- Lỗi NSX/HSD hiện **ngay dưới trường** màu `danger`, và nút Chốt bị khóa kèm lý do.
- Action Bar: `[Quay lại (G)]` `[Nhập tay (S)]` ………… `[Lưu nháp (P)]` `[Chốt phiên kiểm hàng (C)]`

**Sau khi chốt:** thông tin gốc **đóng băng** (chỉ xem), banner xanh "Đã chốt lớp 1 — chờ Thủ kho xác nhận".

## T2. Thủ kho — Xác nhận lớp 2 (WBS 2.4)
- Danh sách phiếu chờ (thẻ): mã phiếu, NCC, số bao dự kiến; nút cuối thẻ `[Kiểm đếm (P, sm)]`.
- Màn kiểm đếm: so sánh **Dự kiến (từ cảng)** vs **Thực tế (nhập)**; chênh lệch tô `warning`/`danger`.
- Action Bar: `[Quay lại (G)]` ………… `[Lập biên bản sai lệch (D)]` `[Xác nhận nhập kho (C)]`
  - Có chênh lệch → "Xác nhận nhập kho" bị khóa; chỉ còn "Lập biên bản sai lệch" (kèm chụp ảnh).

## T3. Thủ kho 1 — Bóc tách lô & in tem (WBS 3.1–3.3)
- Chọn lô → hiển thị tổng bao N → `[Bóc tách thành N bao (P)]` → sinh danh sách bao `01/N…N/N` với QR.
- Màn in tem: xem trước tem (mã bao, tên NL, quy cách, mã lô, HSD, QR) → Action Bar: `[Quay lại (G)]` ………… `[In tem (P)]`
- Màn dán tem: danh sách bao + trạng thái; cấu hình bắt buộc chụp minh chứng → nút `[Chụp ảnh minh chứng (S)]`.
- Action Bar: `[Quay lại (G)]` ………… `[Xác nhận đã dán tem (C)]`

## T4. Thủ kho 2 — Quét kiểm chéo (WBS 3.3)
- Camera quét liên tục; sau mỗi quét thành công: ✔ xanh + rung + "Bao 05/20 đã xác nhận". Bộ đếm tiến độ lớn `5 / 20`.
- Quét sai lô: banner đỏ "Bao không thuộc lô này".
- Action Bar: `[Nhập tay (S)]` ………… `[Hoàn tất kiểm chéo (C)]` (khóa tới khi đủ N bao hoặc có lý do thiếu).

## T5. Trưởng kho — Duyệt (WBS 3.4, 3.5)
- Dashboard đối soát: hàng lô, cột Cảng/TK1/TK2 (✔/✖), chênh lệch.
- Hàng có nút cuối: `[Xem (S, sm)]`. Trang chi tiết Action Bar: `[Quay lại (G)]` ………… `[Duyệt chuyển biệt trữ QC (C)]`.
- **Thông báo realtime xin ngoại lệ**: toast cố định trên cùng màn hình (không tự tắt): "Thủ kho 1 xin duyệt ngoại lệ — Lô X" → mở dialog: lý do, `[Từ chối (D)]` `[Duyệt (C)]`.

## T6. QC — Kiểm nghiệm (WBS 3.4)
- Danh sách lô **Biệt trữ (Tem Vàng)**; cảnh báo cam nếu chờ > 7 ngày.
- Chi tiết lô: Action Bar: `[Quay lại (G)]` ………… `[QC Không đạt (D)]` ⟷ cách ≥ 48px ⟷ `[QC Đạt (C)]`.
- **QC Không đạt** → dialog xác nhận (Tem Đỏ, khóa vĩnh viễn).
- Kết quả: hiển thị **Tem** lớn đúng màu (Xanh/Đỏ).

## T7. Thủ kho — Xuất kho theo FEFO (WBS 3.5)
- Hệ thống **gợi ý bao** cần lấy (card lớn): mã bao `LOT-03/20`, HSD, vị trí; lý do ưu tiên ("Bao dùng dở", "HSD gần nhất").
- Quét QR bao thực tế: khớp → ✔ xanh; sai thứ tự → banner đỏ nêu bao đúng + nút `[Xin duyệt ngoại lệ (W)]` → form lý do (đếm ký tự `0/20`, nút gửi khóa tới khi ≥ 20 ký tự).
- Action Bar: `[Hủy (G)]` ………… `[Xin duyệt ngoại lệ (W)]` `[Quét QR xác nhận (P)]`

## T8. Sản xuất — Cân bóc tách lẻ (WBS 4.2–4.3)
- Header: Lệnh SX → Lô **7/20** → NL **2/4**; thanh tiến độ.
- Khối giữa: Định mức (số lớn), ô nhập khối lượng (`text-display`, bàn phím số), hiển thị quy đổi (900 g / 19 kg), dải dung sai ✔/✖.
- **Cân gộp (Split-Bag):** khi bao hiện tại không đủ → panel `warning`: "Bao 01 còn 6 kg — lấy hết, cần cân bù 13 kg từ bao kế tiếp" → bước 2 tự mở yêu cầu quét bao 02 → hai dòng sử dụng bao hiển thị cạnh nhau, tổng = định mức.
- Action Bar: `[Hủy (G)]` ………… `[Xác nhận khối lượng (C)]` (khóa khi ngoài dung sai, kèm lý do).
- Đủ 4 NL: màn tổng kết lô → `[Chuyển Khâu phụ (C)]` → `[Hoàn tất đóng gói & cấp mã lô TP (C)]`.

## T9. Truy xuất nhanh
- Ô quét/nhập mã → kết quả dạng timeline dọc: Thành phẩm ← Lô SX ← Bao NL ← Lô kho ← Phiếu nhập cảng (kèm ảnh chứng từ).
- Action Bar: `[Quay lại (G)]`.
