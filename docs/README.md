# Tài liệu dự án — Hệ thống WMS & Sản xuất Dược phẩm (GSP/GMP)

Chủ đầu tư: CÔNG TY TNHH CÔNG NGHỆ VÀ THƯƠNG MẠI HỒ GIA
Dự án: Web App (PWA) Quản lý Kho Nguyên liệu & Sản xuất Dược phẩm (PC + Tablet)
Thời gian: 12/2026 – 06/2027 (5 mốc nghiệm thu)

> Thư mục `docs/` là **nguồn sự thật duy nhất** (single source of truth).
> Mọi thành viên (dev, tester, AI assistant) phải đọc trước khi code.
> Nếu code và docs mâu thuẫn → sửa docs trong cùng PR, không để lệch.

## Mục lục

| # | File | Nội dung |
|---|------|----------|
| 01 | [architecture.md](01-architecture.md) | Kiến trúc tổng thể, tech stack, quyết định kỹ thuật (ADR) |
| 02 | [project-structure.md](02-project-structure.md) | Cấu trúc thư mục, quy tắc đặt module/file |
| 03 | [database.md](03-database.md) | Schema, state machine, validation logic |
| 04 | [coding-rules.md](04-coding-rules.md) | Rule code, đặt tên, lint, test |
| 05 | [api-conventions.md](05-api-conventions.md) | REST, response/error format, WebSocket, API Key |
| 06 | [business-rules.md](06-business-rules.md) | Quy tắc nghiệp vụ bắt buộc (FEFO, 2 lớp, biệt trữ, cân gộp) |
| 07 | [git-workflow.md](07-git-workflow.md) | Branch, commit, PR, release theo 5 mốc |
| 08 | [wbs-mapping.md](08-wbs-mapping.md) | Ánh xạ WBS → module → đợt thanh toán |
| — | [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) | Lý do chọn stack, hiện trạng theo WBS, môi trường triển khai (Vercel) |
| — | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Lựa chọn nền tảng giao diện, bản đồ quy chuẩn |
| — | [design-system/](design-system/README.md) | Bảng màu, nút, vị trí nút, layout Tablet/PC |
| — | [ui-ux/](ui-ux/README.md) | Frontend: kiến trúc `apps/web`, mapping màn ↔ UC/BR, câu hỏi mở cho BA |
| — | [FINAL_REPORT.md](FINAL_REPORT.md) | Báo cáo hoàn thiện: kiểm thử, deploy, GitHub |

## Thứ tự đọc cho người mới
1. `01-architecture` → 2. `02-project-structure` → 3. `06-business-rules` → 4. `03-database` → 5. `04-coding-rules` → 6. `design-system/`

## Phạm vi (nhắc lại)
- **Có:** quản lý số lượng & khối lượng vật lý (nhập, xuất, tồn, hao hụt), OCR chứng từ, QR, biệt trữ QC, FEFO, sản xuất 20 lô × 4 NL, truy xuất 2 chiều.
- **Không:** kế toán/giá vốn/công nợ/giá trị tồn kho; Figma sáng tạo; đấu nối cân điện tử (RS232/USB/Bluetooth) — nhập tay kg/gram.
- **Có sẵn từ Bên Đặt hàng:** BA, SOP, DB schema lõi, state machine, validation logic, wireframe duyệt.
