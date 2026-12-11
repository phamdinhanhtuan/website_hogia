# 08 — Ánh xạ WBS → Module → Đợt thanh toán

| WBS | Hạng mục | Module (`src/modules/`) | Mốc |
|-----|----------|------------------------|-----|
| 1.1 | Setup Web App/PWA, DB & Storage | (root), `storage`, `database/` | Đợt 1→2 |
| 1.2 | Auth, RBAC 6 vai trò, Work Sessions | `auth`, `users` | Đợt 2 |
| 1.3 | Audit Trail bất biến & Soft Delete | `audit`, `common/base` | Đợt 2 |
| 1.4 | Cổng API Read-only & Export Excel/CSV | `public-api` | Đợt 2 |
| 2.1 | Tablet chụp & upload đa ảnh | `receiving`, `storage` | Đợt 2 |
| 2.2 | AI Vision API (Structured Outputs) | `receiving/ocr` | Đợt 2 |
| 2.3 | Form đối soát OCR, nhập tay, QR NCC | `receiving` | Đợt 2 |
| 2.4 | Luồng xác nhận chéo 2 lớp Cảng–Kho | `receiving` | Đợt 2 |
| 3.1 | Bóc tách lô → bao lẻ & sinh QR | `inventory` | Đợt 3 |
| 3.2* | In tem nhiệt mã vạch/QR hàng loạt | `labeling` | Đợt 3 |
| 3.3 | Màn hình Tablet Thủ kho 1 & 2 | `inventory` + web | Đợt 3 |
| 3.4 | Trưởng kho duyệt & luồng Biệt trữ QC | `qc`, `inventory` | Đợt 3 |
| 3.5 | Validation xuất kho 3 tầng & Override realtime | `inventory/rules`, `realtime` | Đợt 3 |
| 3.6 | Cronjob 00:00 hàng ngày | `jobs` | Đợt 3 |
| 4.1 | Lệnh SX, 20 lô pha chế, BOM | `production`, `master-data` | Đợt 4 |
| 4.2 | Màn hình cân bóc tách lẻ (kg/gram) | `production` + web | Đợt 4 |
| 4.3 | Logic cân gộp đa bao (Split-Bag ACID) | `production` | Đợt 4 |
| 4.4 | Chuyển Khâu phụ → Đóng gói & dán nhãn TP | `production` | Đợt 4 |
| 5.1 | Dashboard PC & Truy xuất 2 chiều | `dashboard`, `tracing` | Đợt 5 |
| 5.2 | UAT, sửa lỗi, Deploy Production | — | Đợt 5 |

\* Số 3.2 không in trên tài liệu gốc (xem `06-business-rules.md` mục G).

## Thanh toán (tổng 100%)
| Đợt | % | Điều kiện |
|-----|---|-----------|
| 1 | 20% | Ký thỏa thuận, thống nhất cấu trúc CSDL chi tiết, duyệt **Wireframe UI Tablet** |
| 2 | 20% | Nghiệm thu Nhóm 1 + Nhóm 2 |
| 3 | 25% | Nghiệm thu Nhóm 3 |
| 4 | 20% | Nghiệm thu Nhóm 4 |
| 5 | 15% | Nhóm 5 + UAT + bàn giao source/tài liệu + Go-live |

Bảo hành: tối thiểu **06 tháng** từ Go-live; phản hồi sự cố khẩn **≤ 04 giờ làm việc**.
