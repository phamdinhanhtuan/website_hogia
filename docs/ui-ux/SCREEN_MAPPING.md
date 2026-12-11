# Mapping màn hình ↔ tài liệu nguồn

> Mỗi phần tử giao diện truy về **nguồn**: `05/06-screens-*` (design-system), `docs/06` (BR-*), DOCX BA (UC01–UC25), WBS.
> Không có nguồn → không làm, hoặc làm tạm và ghi vào [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md) (cột "Q").
> Code: `apps/web/src/features/**`. Registry: `features/navigation/tablet-registry.tsx`, `pc-registry.tsx`.

Ký hiệu nút: P = Primary, C = Confirm, D = Danger, W = Warning, S = Secondary, G = Ghost (03-buttons).

---

## T0 — Đăng nhập · khóa phiên (`app/(auth)/login`, `features/auth/*`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Form tài khoản + mật khẩu, chọn nguồn dữ liệu Demo / API thật (nhãn DEMO) | 05-screens-tablet T0 | UC01 | BR-AUTH-01 | |
| Dialog "Phiên cũ sẽ bị đóng" khi tài khoản đang có phiên khác | 05 T0 | UC01 | BR-AUTH-02 | |
| Màn "Đã đăng nhập ở nơi khác" / "Quản trị viên đã đóng phiên" | 05 T0 | UC01 | BR-AUTH-02 | Q-UI-12 |
| Khóa màn hình sau 15 phút không thao tác (không đăng xuất) | 05 T0 | UC01 | BR-AUTH-03 | |
| Token Backend hết hạn → màn mở khóa, không đá về đăng nhập | — | UC01 | BR-AUTH-03 | §D |

## T1 — Kiểm hàng tại cảng (`features/receiving/t1-port-check.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Chụp nhiều ảnh 4 loại chứng từ trong 1 phiên, nén ≤ 1920px JPEG 0.8 | 05 T1 | UC06 | BR-RCV-01 | |
| Form đối soát các trường OCR, viền đỏ/vàng khi độ tin cậy thấp | 05 T1 | UC07 | BR-RCV-02, BR-RCV-03 | Q-UI-01 |
| Quét QR nhà cung cấp / nhập tay | 05 T1 | UC07 | BR-RCV-04 | Q-UI-04 |
| Chặn lưu khi NSX > hôm nay hoặc HSD ≤ NSX | 05 T1 | UC07 | BR-RCV-05 | |
| [Chốt phiên kiểm (C)] → thông tin đóng băng | 05 T1, 04 §1 | UC08 | BR-RCV-06 | |

## T2 — Xác nhận nhập kho lần 2 (`t2-warehouse-confirm.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Thông tin lớp 1 chỉ đọc (khóa) | 05 T2 | UC09 | BR-RCV-06 | |
| Dự kiến vs Thực tế (−/+ hoặc gõ số), chênh lệch tô màu | 05 T2 | UC09 | BR-RCV-07 | |
| [Xác nhận nhập kho (C)] khóa khi chênh lệch ≠ 0, có lý do | 03 §3 | UC09 | BR-RCV-07 | Q-DOCX-03 |
| [Lập biên bản sai lệch (D)]: ghi chú ≥ 10 ký tự + ≥ 1 ảnh | 05 T2 | UC09 | BR-RCV-07 | |

## T3 — Bóc tách lô & in tem (`features/warehouse/t3-split-label.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Bước 1 Bóc tách → N bao 01/N…N/N, mã QR | 05 T3 | UC10 | BR-QR-01, BR-QR-02 | |
| Bước 2 In tem hàng loạt (`@page`, 1 tem/trang: QR, Bao NN/N, NL, quy cách, lô, HSD) | 05 T3 | UC11 | BR-QR-03 | Q-UI-02 |
| Bước 3 Xác nhận dán tem + ảnh minh chứng (theo cấu hình) | 05 T3 | UC12 | BR-QR-04 | Q-UI-03 |

## T4 — Quét QR kiểm chéo (`t4-cross-check.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Camera quét liên tục + [Nhập tay] | 05 T4 | UC13 | BR-QR-04 | |
| Phản hồi: hợp lệ (xanh) / đã quét (thông tin) / sai lô, sai mã (đỏ) + rung | 05 T4, 07 | UC13 | BR-QR-02 | |
| Bộ đếm lớn x/N + lưới bao | 05 T4 | UC13 | BR-QR-04 | |
| [Hoàn tất kiểm chéo (C)]; thiếu bao → lý do ≥ 20 ký tự | 05 T4 | UC13 | — | Q-UI-06 |

## T5 — Duyệt đối soát & chuyển biệt trữ (`features/approval/t5-approval.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Bảng đối soát Cảng / Thủ kho 1 / Thủ kho 2 / chênh lệch | 05 T5 | UC14 | BR-QC-01 | |
| Ghi chú thiếu bao từ kiểm chéo | — | UC14 | — | Q-UI-06 |
| [Duyệt chuyển biệt trữ QC (C)] → Tem Vàng | 05 T5 | UC14 | BR-QC-01 | Q-UI-07 |
| Banner realtime xin ngoại lệ + dialog [Từ chối (D)] [Duyệt (C)] | 05 T5, 07 | UC17 | BR-FEFO-03 | |

## T6 — Kiểm nghiệm QC (`features/qc/t6-qc.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Hàng đợi lô biệt trữ, cờ cam "Chờ QC > 7 ngày" | 05 T6 | UC15, UC18 | BR-JOB-03 | |
| [QC Không đạt (D)] … cách ≥ 48px … [QC Đạt (C)] | 04 §1.4 | UC15 | BR-QC-02, BR-QC-03 | |
| Tem Xanh / Tem Đỏ (khóa vĩnh viễn) | 01-colors §7 | UC15 | BR-QC-02, BR-QC-03 | Q-G-03 |

## T7 — Xuất kho FEFO (`features/issue/t7-fefo-issue.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Thẻ gợi ý bao + lý do (dùng dở / FEFO / FIFO), 3 bao kế tiếp | 05 T7 | UC16 | BR-FEFO-01, BR-FEFO-02 | |
| Quét bao sai thứ tự → báo đỏ + [Xin duyệt ngoại lệ (W)] | 05 T7 | UC17 | BR-FEFO-01 | |
| Dialog lý do ≥ 20 ký tự, gửi realtime, chờ quyết định | 05 T7 | UC17 | BR-FEFO-03 | |
| Được duyệt → [Xác nhận xuất bao ngoại lệ (C)] gắn `overrideId` | 05 T7 | UC17 | BR-FEFO-03, BR-AUDIT-01 | |

## T8 — Cân pha chế (`features/production/t8-weighing.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Tiến độ Lệnh → Lô x/20 → NL i/4 | 05 T8 | UC21 | BR-PRD-01 | Q-UI-08 |
| Ô nhập khối lượng số lớn, chọn g/kg, lưu số nguyên gram, hiển thị 900 g / 19 kg | 05 T8, 07 | UC21 | BR-WGT-01, BR-WGT-02, BR-WGT-03 | |
| Báo ngoài khoảng [min, max] | 05 T8 | UC21 | BR-PRD-02 | Q-G-04 |
| Kế hoạch lấy bao: ưu tiên bao đã xuất ở T7, cân gộp khi bao dùng dở không đủ | 05 T8 | UC22 | BR-SPL-01, BR-FEFO-01 | Q-UI-05 |
| [Chuyển Khâu phụ] / [Hoàn tất đóng gói & cấp mã lô TP] | 05 T8 | UC23 | BR-PRD-03 | Q-G-05, Q-DOCX-01 |

## T9 — Truy xuất nhanh (`features/trace/t9-trace.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Ô mã + [Quét] + [Tra cứu]; nhận diện mã TP / mã lô / mã bao | 05 T9 | UC25 | BR-TRC-01 | |
| Cây truy xuất mở rộng (TP → NL → bao → lô kho → phiếu nhập cảng) | 05 T9 | UC25 | BR-TRC-01 | Q-UI-09 |

---

## P0 — Tổng quan (`app/(desktop)/pc/page.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| 4 KPI: tổng tồn vật lý, lô cận hạn, lô quá hạn, chờ QC > 7 ngày | 06-screens-pc P1 | UC24 | BR-DSH-01, BR-JOB-01/02/03 | |
| Bảng "Lô cần chú ý" theo mức Đỏ/Cam/Vàng | 06 P1 | UC24 | BR-DSH-01 | Q-DSH-01 |
| Loading skeleton / rỗng / lỗi + Thử lại (kịch bản `?demo=empty|error`) | 07 | — | — | |

## P1 — Tồn kho & cảnh báo (`features/inventory/p1-inventory.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Bảng Mã lô / NL / Tồn còn / HSD / Trạng thái / Cảnh báo, sắp xếp, phân trang 20/50/100 | 06 P1, 06 "Bảng chuẩn" | UC24 | BR-DSH-01, BR-WGT-02 | |
| Bộ lọc NL, trạng thái, mức cảnh báo, khoảng HSD · [Xóa lọc (G)] [Áp dụng (P)] cuối phải | 06 P1, 04 §2.2 | UC24 | — | |
| [Xuất CSV (S)] — gram số nguyên, UTF-8 BOM | 06 P1 | UC05 | BR-API-01, BR-WGT-01 | |
| [Xuất Excel (S)] — chưa hiển thị trên giao diện cho tới khi duyệt thư viện Excel | 06 P1 | UC05 | BR-API-01 | Q-UI-11 |

## P2 — Truy xuất 2 chiều (`features/trace/p2-trace.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Chọn chiều Ngược / Xuôi + ô mã + [Tra cứu (P)] | 06 P2 | UC25 | BR-TRC-01 | |
| Báo mã không khớp chiều; không tìm thấy | 07 | UC25 | — | |
| Cây truy xuất; "Xem chi tiết & audit" mở Drawer | 06 P2 | UC25, UC03 | BR-TRC-01, BR-AUDIT-01 | Q-UI-09 |
| [Xuất báo cáo truy xuất (S)] (CSV) | 06 P2 | UC25 | — | |

## P3 — Phê duyệt lô & ngoại lệ (`features/approval/p3-approvals.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Tab Ngoại lệ chờ duyệt: cột cuối [Từ chối (D sm)] [Duyệt (C sm)] → dialog ghi chú tùy chọn | 06 P3, 04 §2.2 | UC17 | BR-FEFO-03, BR-AUDIT-01 | |
| Toast realtime + số trên chuông khi có yêu cầu mới | 06 P3 | UC17 | BR-FEFO-03 | |
| Tab Lô chờ duyệt biệt trữ (đối soát Cảng/TK1/TK2) | 06 P3 | UC14 | BR-QC-01 | Q-UI-07 |
| Tab Lịch sử quyết định | — | UC03 | BR-AUDIT-01 | |

## P4 — Lệnh sản xuất & BOM (`features/production/p4-orders.tsx`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Danh sách lệnh + tiến độ x/20 + [Tạo lệnh sản xuất (P)] | 06 P4 | UC20 | BR-PRD-01 | |
| Form BOM 4 nguyên liệu: định mức, min, max (gram, hiện quy đổi) | 06 P4 | UC19 | BR-PRD-02, BR-WGT-01/02 | Q-G-04 |
| Kiểm tra: đủ 4 dòng, không trùng NL, số nguyên > 0, min ≤ định mức ≤ max (kiểm cả ở "server" demo) | — | UC19 | BR-PRD-01/02 | Q-UI-13 |
| Thanh dính đáy [Hủy (G)] … [Lưu nháp (P)] [Phát hành lệnh (C)] + dialog xác nhận | 06 P4, 04 | UC20 | BR-PRD-01 | |
| Lệnh đã phát hành: chỉ xem | — | UC20 | — | |

## P5 — Quản trị (`features/admin/*`)

| Phần tử UI | Nguồn | UC | Rule | Q |
|---|---|---|---|---|
| Người dùng & vai trò (chỉ đọc) + ma trận phân quyền màn hình | 06 P5 | UC02 | BR-AUTH-01 | Q-API-04, Q-UI-10 |
| Phiên làm việc: xem, [Đóng phiên (D sm)] (không đóng phiên của mình) | 06 P5 | UC01 | BR-AUTH-02/03 | Q-API-05 |
| API Key: tạo (key hiện **1 lần**, chỉ lưu tiền tố), [Thu hồi (D sm)] | 06 P5 | UC04 | BR-API-01 | Q-API-06 |
| Audit log chỉ đọc: lọc user/đối tượng/hành động/thời gian, Drawer diff cũ/mới 2 cột, xuất CSV | 06 P5 | UC03 | BR-AUDIT-01/02 | Q-API-07 |
