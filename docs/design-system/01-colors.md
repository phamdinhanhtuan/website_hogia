# 01 — Bảng màu chuẩn

Phong cách: **đen trắng, sạch, tin cậy** (đổi 12/2026 theo yêu cầu Bên đặt hàng). Nền trắng, chữ và nút chính màu đen, màu ngữ nghĩa trầm (đọc rõ trong kho nhiều ánh sáng). Tất cả cặp chữ/nền đạt **WCAG AA (≥ 4.5:1)**; chữ trên nút đạt ≥ 4.5:1.

## 1. Màu thương hiệu (Primary — Đen)
| Token | Hex | Dùng cho |
|-------|-----|----------|
| `--color-primary-50` | `#F5F5F5` | Nền nhẹ, hàng được chọn |
| `--color-primary-100` | `#E5E5E5` | Hover nền nhẹ |
| `--color-primary-500` | `#525252` | Viền focus, link |
| **`--color-primary-600`** | **`#171717`** | **Nút chính (Primary)** |
| `--color-primary-700` | `#262626` | Hover/pressed nút chính |
| `--color-primary-900` | `#0A0A0A` | Sidebar PC (đen) |

## 2. Màu trung tính (Neutral — Xám trung tính)
| Token | Hex | Dùng cho |
|-------|-----|----------|
| `--color-bg` | `#FAFAFA` | Nền trang |
| `--color-surface` | `#FFFFFF` | Card, bảng, dialog |
| `--color-border` | `#D4D4D4` | Viền |
| `--color-border-strong` | `#A3A3A3` | Viền input |
| `--color-text-muted` | `#525252` | Chữ phụ (≥ 16px) |
| `--color-text` | `#0A0A0A` | Chữ chính |
| `--color-text-inverse` | `#FFFFFF` | Chữ trên nền đậm |
| `--color-disabled-bg` | `#E5E5E5` | Nền vô hiệu |
| `--color-disabled-text` | `#A3A3A3` | Chữ vô hiệu |

## 3. Màu ngữ nghĩa (Semantic)
| Ý nghĩa | Token | Nền đậm (nút/badge đặc) | Nền nhạt (alert) | Chữ trên nền nhạt |
|---------|-------|-------------------------|------------------|-------------------|
| **Thành công / Xác nhận / Đạt** | `success` | `#166534` | `#DCFCE7` | `#14532D` |
| **Nguy hiểm / Lỗi / Không đạt** | `danger` | `#991B1B` | `#FEE2E2` | `#7F1D1D` |
| **Cảnh báo** | `warning` | `#92400E` | `#FEF3C7` | `#78350F` |
| **Thông tin** | `info` | `#075985` | `#E0F2FE` | `#0C4A6E` |

## 4. Màu TEM QC (ngữ nghĩa nghiệp vụ — BẤT BIẾN)
Khớp với tem vật lý/trạng thái bao. **Chỉ dùng để biểu thị trạng thái QC**, không dùng làm màu trang trí.

| Tem | Trạng thái | Hex nền | Chữ | Ý nghĩa |
|-----|-----------|---------|-----|---------|
| **Tem Vàng** | `QUARANTINE` Biệt trữ | `#FACC15` | `#422006` | Khóa xuất cứng, chờ QC |
| **Tem Xanh** | `AVAILABLE` Đạt | `#15803D` | `#FFFFFF` | Mở khóa remaining_weight |
| **Tem Đỏ** | `REJECTED` Không đạt | `#DC2626` | `#FFFFFF` | Khóa vĩnh viễn |

Token: `--tag-vang`, `--tag-xanh`, `--tag-do` (+ `-fg`).

## 5. Thang cảnh báo Dashboard (3 mức)
| Mức | Màu | Hex | Dùng khi |
|-----|-----|-----|----------|
| **Đỏ — Nghiêm trọng** | `alert-red` | `#B91C1C` | Quá hạn (EXPIRED), không đạt QC, vượt dung sai |
| **Cam — Cần xử lý sớm** | `alert-orange` | `#C2410C` | Cận hạn (< 90 ngày), chờ QC > 7 ngày |
| **Vàng — Lưu ý** | `alert-yellow` | `#A16207` | Tồn thấp / cần theo dõi |
> Cam/Vàng của dashboard **khác** màu Tem Vàng (tem là màu vật lý). Luôn kèm icon + nhãn.

## 6. Màu cảnh báo OCR (confidence)
| Điều kiện | Hiển thị |
|-----------|----------|
| `confidence ≥ 0.85` | Bình thường |
| `0.70 ≤ confidence < 0.85` | Viền + nền **vàng** (`warning` nhạt), icon ⚠, chữ "Cần kiểm tra" |
| `confidence < 0.70` | Viền + nền **đỏ** (`danger` nhạt), icon ⛔, chữ "Độ tin cậy thấp — nhập lại" |
> Ngưỡng 0.85 là cứng (BR-RCV-03). Mốc 0.70 để chia đỏ/vàng — chốt với Bên Đặt hàng.

## 7. Trạng thái bao / lô → màu badge
| Trạng thái | Badge |
|-----------|-------|
| CREATED / LABELED / CROSS_CHECKED | Xám (`neutral`) |
| QUARANTINE | Tem Vàng |
| AVAILABLE | Tem Xanh |
| IN_USE (dùng dở) | Xanh dương nhạt (`info` nhạt) |
| CONSUMED | Xám đậm |
| EXPIRED | Đỏ đặc |
| REJECTED | Tem Đỏ |
| DAMAGED | Cam |

## 8. Quy tắc dùng màu
- ✅ Tối đa **1 nút Primary** mỗi vùng hành động.
- ✅ Màu ngữ nghĩa (đỏ/xanh lá/vàng) luôn đi kèm **icon + chữ**.
- ❌ Cấm dùng đỏ cho nút không mang tính hủy/nguy hiểm.
- ❌ Cấm dùng Tem Vàng/Xanh/Đỏ làm màu nút thông thường.
- ❌ Cấm hard-code hex trong component; dùng token.
- ❌ Cấm gradient, bóng đổ nặng, animation nhấp nháy (ngoại trừ cảnh báo realtime — xem 07).
