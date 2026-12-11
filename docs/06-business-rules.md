# 06 — Quy tắc nghiệp vụ bắt buộc (rút từ WBS)

Mỗi rule có ID để trích dẫn trong code/test: `// BR-FEFO-02`.

## A. Hệ thống lõi
| ID | Quy tắc |
|----|---------|
| BR-AUTH-01 | 6 role: Kiểm hàng cảng, Thủ kho 1, Thủ kho 2, Trưởng kho, QC, Admin |
| BR-AUTH-02 | Mỗi tài khoản chỉ **1 phiên Active**; đăng nhập mới → phiên cũ bị đóng |
| BR-AUTH-03 | Không tương tác **15 phút** → khóa phiên |
| BR-AUDIT-01 | Ghi log mọi Thêm/Sửa/Đổi trạng thái/Override: user, IP, thiết bị, timestamp, diff cũ/mới |
| BR-AUDIT-02 | **Cấm xóa vật lý**; dùng `deleted_at` |
| BR-API-01 | Public API: tài khoản chỉ đọc, 4 endpoint GET, xác thực API Key; xuất Excel/CSV nhập–xuất–tồn **vật lý** |

## B. Kiểm hàng cảng & nhập kho 2 lớp (Nhóm 2)
| ID | Quy tắc |
|----|---------|
| BR-RCV-01 | Client nén ảnh (≤1920px, JPEG 0.8), upload Presigned URL; gom nhiều ảnh (vận đơn, packing list, tem bao bì, ảnh hiện trạng) vào **cùng 1 phiên kiểm tra** |
| BR-RCV-02 | AI Vision trả JSON theo schema: `lot_code, material_name, bag_count, packaging_spec, mfg_date, exp_date, confidence` ; lưu `raw_ocr_json` |
| BR-RCV-03 | Trường có `confidence < 0.85` → cảnh báo **đỏ/vàng** nổi bật |
| BR-RCV-04 | Hỗ trợ quét QR nhà cung cấp (nếu có) hoặc nhập tay bổ sung |
| BR-RCV-05 | **Chặn lưu** nếu `NSX > ngày hiện tại` hoặc `HSD <= NSX` |
| BR-RCV-06 | Lớp 1: Người kiểm cảng **chốt phiên** → khóa đóng băng thông tin gốc |
| BR-RCV-07 | Lớp 2: Thủ kho kiểm đếm thực tế, xác nhận lần 2 → **tạo lô kho**; hoặc phát hành **Biên bản Báo cáo sai lệch** kèm ảnh |

## C. Kho QR, biệt trữ, FEFO (Nhóm 3)
| ID | Quy tắc |
|----|---------|
| BR-QR-01 | Thủ kho 1 kích hoạt bóc tách lô → sinh N bản ghi bao lẻ, số thứ tự `01/N … N/N` |
| BR-QR-02 | Định dạng mã QR: `[LOT]-[SEQ]/[TOTAL]-[SHORT_HASH]` |
| BR-QR-03 | In tem hàng loạt: layout (mã bao, tên NL, quy cách, mã lô, HSD); `@page` hoặc Print Bridge/QZ Tray |
| BR-QR-04 | Thủ kho 1 xác nhận dán tem (cấu hình bắt buộc chụp ảnh minh chứng hay không); Thủ kho 2 quét camera từng QR → xác nhận kiểm chéo lần 2 |
| BR-QC-01 | Trưởng kho phê duyệt (dashboard đối soát) → lô sang **Biệt trữ QC** (Tem **Vàng**, khóa xuất cứng) |
| BR-QC-02 | QC **Đạt** → Tem **Xanh**, mở khóa `remaining_weight` |
| BR-QC-03 | QC **Không đạt** → Tem **Đỏ**, khóa **vĩnh viễn** |
| BR-FEFO-01 | Xuất kho kiểm 3 tầng theo thứ tự: (1) **bao dùng dở** → (2) **FEFO: HSD gần nhất** → (3) **tuần tự số bao nhỏ nhất** |
| BR-FEFO-02 | Tự bỏ qua bao hỏng / chờ QC / hết hạn |
| BR-FEFO-03 | Cơ chế **Xin duyệt ngoại lệ**: lý do **≥ 20 ký tự**, gửi realtime (WebSocket) cho Trưởng kho |
| BR-JOB-01 | Cron 00:00: bao quá hạn → `EXPIRED` + khóa xuất |
| BR-JOB-02 | Cron 00:00: cờ **cận hạn** nếu HSD còn **< 90 ngày** |
| BR-JOB-03 | Cron 00:00: cờ cảnh báo lô **chờ QC > 7 ngày** |

## D. Sản xuất (Nhóm 4)
| ID | Quy tắc |
|----|---------|
| BR-PRD-01 | 3 bảng phân cấp: `production_orders` → `production_batches` (**20 lô/lệnh**) → `batch_dispensing_items` (**4 NL/lô**) |
| BR-PRD-02 | Quản lý định mức lý thuyết và **khoảng dung sai cân** cho phép |
| BR-WGT-01 | Khối lượng lưu **BIGINT gram** (hoặc NUMERIC(12,3) kg). **Cấm FLOAT/DOUBLE** |
| BR-WGT-02 | UI tự đổi đơn vị thông minh: hiển thị `900g` thay vì `0.9kg`, `19kg` |
| BR-WGT-03 | Cân thủ công trên cân độc lập, **gõ tay** kg/gram vào form (không đấu nối cân) |
| BR-SPL-01 | Cân gộp (Split-Bag): bao dùng dở không đủ định mức → lấy hết phần còn lại bao trước (VD 6kg bao 01) → trạng thái `CONSUMED` → hệ thống mở yêu cầu quét bao kế tiếp cân bù (VD 13kg bao 02) — **trong 1 transaction ACID** |
| BR-PRD-03 | Đủ 4 NL cho 1 lô → chuyển trạng thái **Khâu phụ** → **Đóng gói** → cấp mã lô thành phẩm liên kết với toàn bộ lịch sử NL đã xuất |

## E. Dashboard & truy xuất (Nhóm 5)
| ID | Quy tắc |
|----|---------|
| BR-DSH-01 | Tổng quan tồn **vật lý**; cảnh báo 3 mức **Đỏ / Cam / Vàng** |
| BR-TRC-01 | Truy xuất 2 chiều: mã lô thành phẩm → từng bao NL → chứng từ nhập cảng ban đầu (xuôi) và ngược lại |

## F. Ngoài phạm vi (KHÔNG làm)
Giá vốn, công nợ, đơn giá, dòng tiền, định giá tồn kho; Figma sáng tạo cầu kỳ; đấu nối cân điện tử RS232/USB/Bluetooth.

## G. Ghi chú cần làm rõ với Bên Đặt hàng (đã phát hiện khi đọc WBS)
1. WBS không có hạng mục **3.2** (nhảy 3.1 → "In tem" không số → 3.3). Dự án đánh số lại: **3.2 = In tem nhiệt**.
2. Ngưỡng cận hạn `< 90 ngày` áp dụng cho toàn bộ NL hay theo từng loại?
3. "Tem Vàng/Xanh/Đỏ" là tem vật lý in lại hay chỉ trạng thái màu trên hệ thống/UI?
4. Dung sai cân: theo % hay tuyệt đối (gram)? Có khác nhau theo từng NL?
5. Thành phẩm: 1 lệnh = 20 lô → 20 mã lô TP hay 1 mã lô TP chung?
6. Bao "hỏng": ai gắn cờ và ở bước nào?
7. Đợt thanh toán: 20% + 20% + 25% + 20% + 15% = **100%** ✔ (đã kiểm tra).
