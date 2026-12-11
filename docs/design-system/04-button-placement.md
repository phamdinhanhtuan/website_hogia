# 04 — Vị trí nút (Button Placement)

> Quy tắc duy nhất: **Hành động tích cực/đi tiếp ở PHẢI. Hành động lùi/hủy ở TRÁI. Nguy hiểm tách riêng.** Mọi màn hình tuân theo, không ngoại lệ trừ khi ghi ở đây.

## 1. Tablet (landscape 1024×768)

### 1.1 Khung màn hình
```
┌───────────────────────────────────────────────────────────────┐
│ TOP BAR (72px): [← Quay lại]   Tiêu đề màn hình    [👤 User ⏻] │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│                  VÙNG NỘI DUNG (cuộn dọc)                     │
│              form / danh sách / khung camera                  │
│                                                               │
├───────────────────────────────────────────────────────────────┤
│ ACTION BAR dính đáy (96px, nền trắng, viền trên, shadow nhẹ)  │
│ [Hủy]  [Nút phụ]                 [Nút Warning/Danger] [PRIMARY]│
│  trái     trái                              giữa-phải    phải │
└───────────────────────────────────────────────────────────────┘
```

### 1.2 Quy tắc Action Bar (thanh hành động đáy)
| Vị trí | Nút | Ghi chú |
|--------|-----|---------|
| **Cực trái** | Ghost: **Hủy / Quay lại** | Luôn có nếu màn hình có thể thoát |
| Trái-giữa | Secondary: Nhập tay, Chụp thêm ảnh, In lại | Hành động phụ |
| Phải-giữa | Warning/Danger: Xin ngoại lệ, Lập biên bản, QC Không đạt | Cách nút chính **≥ 24px**, thấp hơn mức nhấn |
| **Cực phải** | **Primary / Confirm (1 nút duy nhất, lg 64px)** | Vùng ngón cái phải, dễ bấm nhất |
- Action Bar **luôn dính đáy**, không bị bàn phím ảo che (dùng `env(safe-area-inset-bottom)` + dịch lên khi bàn phím mở).
- Tối đa **4 nút** trong Action Bar. Nhiều hơn → gom vào "Thêm ▾" (menu), không để đầy.
- Thuận tay trái: có tuỳ chọn **Lật bố cục** trong Cài đặt (đảo Action Bar trái↔phải) — mặc định thuận tay phải.

### 1.3 Nút ngoài Action Bar
| Loại | Vị trí |
|------|--------|
| Nút quay lại cấp trên | Top bar **trái** |
| Đăng xuất / thông tin user | Top bar **phải** |
| Nút hành động trong thẻ/hàng (VD: "Quét", "Xem") | **Cuối bên phải** của thẻ/hàng, cỡ `sm` 48px |
| Nút nổi (FAB) | **Không dùng** (dễ chạm nhầm) |
| Nút Chụp ảnh | **Giữa đáy** khung camera, tròn 80px |
| Nút Bật đèn/Đổi camera (quét QR) | Góc **trên phải** khung camera |

### 1.4 Màn hình quét QR / chụp ảnh (full-screen)
```
┌─────────────────────────────────────────┐
│ [✕ Hủy]                    [🔦] [🔄]    │  ← trên: Hủy trái; đèn/đổi cam phải
│                                         │
│            ┌───────────┐                │
│            │ KHUNG QUÉT│                │
│            └───────────┘                │
│        Đưa mã QR vào khung              │
│                                         │
│ [Nhập tay]                  [Xong ▶]    │  ← dưới: Nhập tay trái, Xong phải
└─────────────────────────────────────────┘
```

### 1.5 Dialog xác nhận (Tablet)
```
┌──────────────────────────────────┐
│ ⚠ Tiêu đề (icon theo ngữ nghĩa)  │
│ Mô tả hậu quả rõ ràng            │
│                                  │
│ [ Hủy ]          [ Hành động ▶ ] │
└──────────────────────────────────┘
```
- Căn giữa màn hình, rộng ≤ 560px. **Hủy trái – hành động phải.** Hành động có màu theo ngữ nghĩa (Confirm/Danger).
- Bấm ra ngoài **không** đóng dialog quan trọng.

### 1.6 Form có nhập số (cân)
```
┌───────────────────────────────┐
│ Nguyên liệu: ABC  | Định mức: 19 kg │
│        ┌──────────────┐        │
│        │   18 900 g   │ ← text-display, nhập số bằng bàn phím số lớn │
│        └──────────────┘        │
│  Hiển thị: 18,9 kg  | Dung sai: 18,5–19,5 kg ✔ │
└───────────────────────────────┘
 Action Bar: [Hủy]            [Xác nhận khối lượng ▶]
```
Nút xác nhận **bị khóa (disabled + lý do)** khi ngoài dung sai.

## 2. PC (≥ 1280px)

### 2.1 Khung
```
┌──────────┬────────────────────────────────────────────────┐
│ SIDEBAR  │ HEADER: Breadcrumb            [🔔][👤 User ▾]   │
│ (240px)  ├────────────────────────────────────────────────┤
│ Menu     │ TIÊU ĐỀ TRANG            [Xuất Excel][+ Tạo mới]│  ← hành động trang: PHẢI trên
│ theo role│ ┌────────── Bộ lọc ─────────────────┐          │
│          │ └───────────────────────────────────┘          │
│          │ BẢNG DỮ LIỆU        (hành động hàng: cột cuối) │
│          │                                                │
│          │ Phân trang                                     │
└──────────┴────────────────────────────────────────────────┘
```

### 2.2 Quy tắc
| Vị trí | Nút |
|--------|-----|
| **Góc trên phải vùng tiêu đề trang** | Hành động cấp trang: **Tạo mới (Primary)** là nút **cuối cùng bên phải**; Secondary (Xuất Excel/CSV, In) bên trái nó |
| Bộ lọc | "Áp dụng" (Primary sm) và "Xóa lọc" (Ghost) ở **cuối bên phải** hàng lọc |
| Cột "Thao tác" của bảng | **Cuối cùng bên phải**, tối đa 2 nút/icon + menu "⋯" |
| Form dài / trang chi tiết | **Thanh hành động dính đáy** (như Tablet): Hủy trái; Lưu/Xác nhận phải |
| Dialog | Footer: **Hủy** (Ghost) trái → hành động chính **phải**; Danger đúng màu |
| Duyệt/Từ chối (Trưởng kho) | Cặp nút cạnh nhau: **Từ chối (Danger) trái – Duyệt (Confirm) phải** |

## 3. Thứ tự nút chuẩn trong 1 hàng (trái → phải)
```
[Ghost: Hủy/Quay lại] [Secondary...] ......... [Warning/Danger] [Primary/Confirm]
```

## 4. Cặp nút đối lập (cố định thứ tự toàn hệ thống)
| Cặp | Trái | Phải |
|-----|------|------|
| Hủy / Tiếp tục | Hủy (Ghost) | Tiếp tục (Primary) |
| Từ chối / Duyệt | Từ chối (Danger) | Duyệt (Confirm) |
| QC | **QC Không đạt** (Danger) | **QC Đạt** (Confirm) |
| Nhập tay / Quét | Nhập tay (Secondary) | Quét QR (Primary) |
> Riêng QC: để tránh bấm nhầm Đạt/Không đạt trên Tablet, hai nút **cách nhau ≥ 48px** và Không đạt luôn qua dialog xác nhận.

## 5. Checklist review UI (dùng khi PR có giao diện)
- [ ] Mỗi màn hình có đúng **1** nút Primary/Confirm, ở cực phải Action Bar.
- [ ] Hủy/Quay lại ở cực trái.
- [ ] Nút Danger không sát nút Confirm.
- [ ] Nhãn nút đúng bảng chuẩn (03-buttons §4).
- [ ] Nút disabled có lý do hiển thị.
- [ ] Không hard-code màu; dùng token.
- [ ] Vùng chạm ≥ 48px trên Tablet.
