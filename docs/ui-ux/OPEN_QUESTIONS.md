# OPEN QUESTIONS — Frontend HOGIA WMS

> Các điểm **chưa có trong tài liệu nguồn** (docs/06, DOCX BA, WBS) hoặc **mâu thuẫn giữa các nguồn**.
> Frontend KHÔNG tự chốt nghiệp vụ: chỗ nào phải chạy được để demo thì dùng giải pháp tạm, **ghi rõ ở đây** và đánh dấu trong code.
> Trạng thái: `OPEN` (chờ BA/Bên đặt hàng) · `PROPOSED` (đang dùng tạm theo đề xuất có nguồn) · `CLOSED`.
>
> Từ 11/12/2026 giao diện không còn hiện nhãn PROPOSED, mã rule `BR-*`, "DOCX §…" hay mã WBS/GĐ: bản trình diễn cho khách hàng phải gọn như bản hoàn chỉnh. Trạng thái `OPEN`/`PROPOSED` của từng câu hỏi **vẫn giữ nguyên** trong bảng dưới. Câu nào chưa `CLOSED` thì hành vi tương ứng trên giao diện vẫn chỉ là cách hiểu tạm, chưa được xác nhận.
>
> Cập nhật: 10/12/2026 · Người lập: đội Frontend.

## A. Kế thừa từ docs/06 §G và DOCX §10 (chưa được trả lời)

| ID | Câu hỏi | Nguồn | Frontend đang làm tạm | Trạng thái |
|----|---------|-------|------------------------|-----------|
| Q-G-02 | Ngưỡng cận hạn `< 90 ngày` áp dụng chung hay theo từng nguyên liệu? | docs/06 §G.2 | Dùng chung 90 ngày (`NEAR_EXPIRY_DAYS`) | OPEN |
| Q-G-03 | Tem Vàng/Xanh/Đỏ là tem vật lý in lại hay chỉ là trạng thái màu trên hệ thống? | docs/06 §G.3 | Chỉ hiển thị huy hiệu màu trên UI, không in lại tem | OPEN |
| Q-G-04 | Dung sai cân theo % hay giá trị tuyệt đối (gram)? Có khác theo từng nguyên liệu? | docs/06 §G.4, DOCX §10 | P4 nhập **trực tiếp min/max theo gram** cho từng nguyên liệu | OPEN |
| Q-G-05 | 1 lệnh = 20 lô → 20 mã lô thành phẩm hay 1 mã chung? | docs/06 §G.5 | Mỗi lô pha chế 1 mã TP (`TP2026-012-06`) | OPEN |
| Q-G-06 | Bao "hỏng": ai gắn cờ, ở bước nào? | docs/06 §G.6 | Chưa có màn gắn cờ; FEFO chỉ bỏ qua bao đã có trạng thái `DAMAGED` | OPEN |
| Q-DOCX-01 | Định dạng chính xác của mã lô thành phẩm và mã lệnh sản xuất | DOCX §10 | Demo dùng `LSX-2026-NNN`, `TP2026-<lệnh>-<lô>` | OPEN |
| Q-DSH-01 | Điều kiện từng mức cảnh báo Đỏ/Cam/Vàng của dashboard | DOCX §10 (đề xuất), BR-DSH-01 | Dùng **đúng đề xuất DOCX §10**: Đỏ = hết hạn hoặc QC Không đạt · Cam = HSD < 30 ngày · Vàng = HSD < 90 ngày hoặc chờ QC > 7 ngày (`DSH_ORANGE_EXPIRY_DAYS`) | PROPOSED |
| Q-DOCX-03 | Lệch số lượng ở bước xác nhận lần 2: cho nhập kho một phần hay giữ lô đến khi xử lý biên bản? | DOCX §10 | T2 **khóa** "Xác nhận nhập kho" khi chênh lệch ≠ 0; chỉ cho "Lập biên bản sai lệch" | OPEN |
| Q-DOCX-05 | Xử lý bao đã cân dở khi lệnh sản xuất bị hủy | DOCX §10 | Chưa có chức năng hủy lệnh | OPEN |
| Q-DOCX-06 | Có cho hoàn tác 1 lần cân nhập sai không? Ai được quyền? | DOCX §10 | Không có hoàn tác; cân xong là chốt | OPEN |

## B. Phát hiện khi dựng giao diện

| ID | Câu hỏi | Màn | Frontend đang làm tạm | Trạng thái |
|----|---------|-----|------------------------|-----------|
| Q-UI-01 | OCR: ngưỡng chia **đỏ/vàng** dưới 0.85 là bao nhiêu? (BR-RCV-03 chỉ nói "đỏ/vàng") | T1 | `< 0.70` đỏ, `0.70–0.85` vàng (`OCR_CONFIDENCE_DANGER_THRESHOLD`, Backend cũng ghi "cần chốt với BA") | PROPOSED |
| Q-UI-02 | Khổ tem nhiệt | T3 | `@page 70mm × 50mm`, 1 tem/trang (`LABEL_SIZE_MM`) | OPEN |
| Q-UI-03 | Cấu hình "bắt buộc chụp ảnh minh chứng dán tem" đặt ở đâu, ai bật/tắt? (BR-QR-04) | T3 | Biến môi trường `NEXT_PUBLIC_LABEL_PHOTO_REQUIRED` (mặc định bắt buộc) | OPEN |
| Q-UI-04 | Định dạng QR của **nhà cung cấp** (BR-RCV-04) | T1 | Quét được thì điền vào trường mã lô; không phân tích cấu trúc | OPEN |
| Q-UI-05 | T7 (xuất kho) có bắt buộc **trước** T8 (cân pha chế) không? | T7, T8 | Không chặn; T8 **ưu tiên** bao đã xuất ở T7 cho đúng lệnh/lô/NL, còn lại theo FEFO | OPEN |
| Q-UI-06 | Hoàn tất kiểm chéo khi **thiếu bao** có được phép không? | T4 | Cho phép nếu nhập lý do ≥ 20 ký tự; ghi `crossCheckNote`, hiện cho Trưởng kho ở T5/P3 | OPEN |
| Q-UI-07 | Trưởng kho có được **từ chối** duyệt biệt trữ không, và lô đi về đâu? | T5, P3 | Nút "Từ chối" **khóa** kèm lý do "chưa có quy tắc" | OPEN |
| Q-UI-08 | Nhiều lệnh sản xuất cùng phát hành: Thủ kho cân lệnh nào trước? | T8 | Lệnh phát hành **sớm nhất** trước | OPEN |
| Q-UI-09 | T9/P2: mỗi nút truy xuất cần hiện **ảnh chứng từ** (thumbnail) không? | T9, P2 | Chỉ liệt kê loại ảnh (vận đơn, packing list…), chưa hiện ảnh | OPEN |
| Q-UI-10 | Ma trận phân quyền màn hình (DOCX §8) đang là **đề xuất** — QC có xem P1 Tồn kho không? UC24 chỉ ghi Trưởng kho, Admin | P1, P2 | Theo DOCX §8: P1 cho Trưởng kho, QC, Admin | PROPOSED |
| Q-UI-11 | Xuất **Excel (.xlsx)**: cần thêm thư viện (VD SheetJS/ExcelJS) — được phép cài? | P1 | Nút Excel khóa kèm lý do; **CSV** chạy được (UTF-8 BOM) | OPEN |
| Q-UI-12 | Câu chữ thông báo khi phiên bị đóng: do **đăng nhập nơi khác** và do **Admin đóng phiên** | T0, P5 | 2 thông điệp riêng: "Tài khoản đã đăng nhập ở nơi khác" / "Phiên làm việc đã bị Quản trị viên đóng" | PROPOSED |
| Q-UI-13 | Lưu nháp lệnh sản xuất khi BOM **chưa đủ 4 dòng** có được không? | P4 | Cho lưu nháp nếu các dòng đã nhập hợp lệ; **Phát hành** bắt buộc đủ 4 dòng | PROPOSED |
| Q-UI-14 | Tem Xanh trong 01-colors (`#16A34A`, chữ trắng) chỉ đạt **3,29:1**, trái quy định "mọi cặp chữ/nền ≥ 4,5:1" của chính tài liệu (đo bằng axe-core). Giữ hex gốc (đổi chữ sang tối) hay dùng sắc đậm hơn? | T6, P1, P3 | Dùng `#15803D` (= màu `success`, 5,0:1 với chữ trắng); đã cập nhật tokens.css + 01-colors | PROPOSED |
| Q-UI-15 | Quy cách đóng gói bắt buộc dạng **"N kg/bao"** hoặc **"N g/bao"**? (khối lượng/bao được đóng băng khi chốt lớp 1, BR-RCV-06) | T1, T2 | Đọc số + đơn vị từ quy cách; không đọc được thì **chặn chốt** kèm lỗi. Lô kho dùng khối lượng/bao đã đóng băng, không dùng số từ phiếu | PROPOSED |
| Q-UI-16 | Chạy lại OCR sau khi đã lưu nháp: kết quả mới **thay** bản nháp (mất phần sửa tay) hay giữ bản nháp? | T1 | OCR mới thay bản nháp (form hiện kết quả mới + viền độ tin cậy mới) | PROPOSED |
| Q-UI-17 | Nhiều tab của **cùng một lần đăng nhập** (VD Ctrl+click mở tab mới) có tính là 1 phiên theo BR-AUTH-02 không? | Mọi màn | Cho phép (tab mới dùng chung phiên). Chưa chặn tab trùng — chặn sẽ đá người dùng PC mở nhiều tab | OPEN |
| Q-UI-18 | Admin có được **duyệt** lô/ngoại lệ không? Ma trận §8 (đề xuất) cho Admin xem P3, nhưng docs/05 ghi quyền TRUONG_KHO | P3 | Theo docs/05: Admin chỉ xem (nút khóa kèm lý do), demo-db trả `FORBIDDEN_ROLE` | PROPOSED |
| Q-UI-19 | Bản production (`NEXT_PUBLIC_DATA_MODE=api`) **không** có chế độ Dữ liệu demo và trang /dev — đúng ý Bên đặt hàng? | T0 | Đúng như mô tả; bản demo nội bộ build với `mock` | PROPOSED |

## C. API còn thiếu trong docs/05 (frontend KHÔNG tự đặt đường dẫn)

Chế độ "API thật" của các màn dưới đây hiển thị rõ "Backend chưa có API" và liệt kê endpoint cần có (xem `features/navigation/pc-registry.tsx`, `tablet-registry.tsx`).

| ID | Cần có | Màn dùng | Ghi chú |
|----|--------|----------|---------|
| Q-API-01 | Danh sách công việc theo vai trò (task inbox) | Trang chủ Tablet | Demo tự suy ra từ dữ liệu |
| Q-API-02 | Danh sách & lịch sử yêu cầu ngoại lệ (GET) | P3, T5 | docs/05 mới có approve/reject |
| Q-API-03 | Danh sách lệnh sản xuất, sửa nháp, phát hành lệnh | P4 | docs/05 mới có `POST /production-orders`, `GET /production-orders/:id` |
| Q-API-04 | Quản lý người dùng & vai trò (CRUD, khóa tài khoản) | P5 | UC02 |
| Q-API-05 | Xem & đóng phiên làm việc | P5 | BR-AUTH-02 |
| Q-API-06 | Tạo / thu hồi API Key | P5 | UC04, BR-API-01 |
| Q-API-07 | Đọc audit log có lọc (user/entity/thời gian) | P5 | UC03, BR-AUDIT-01 |
| Q-API-08 | Danh sách phiếu nhập chờ xác nhận, lô chờ bóc tách / kiểm chéo | T2, T3, T4 | Hàng đợi công việc kho |

## D. Rủi ro kỹ thuật đã biết (không phải câu hỏi nghiệp vụ)

- Backend chưa có migration → đăng nhập "API thật" báo lỗi bảng `users` không tồn tại. Demo dùng chế độ "Dữ liệu demo".
- Access token Backend hết hạn 15 phút; frontend **không** coi đó là "không thao tác 15 phút" (BR-AUTH-03) — khóa phiên do bộ đếm hoạt động phía client, token hết hạn chỉ chuyển sang màn mở khóa.
- ~~Frontend chưa có bộ test riêng~~ → đã có: Jest + ts-jest **cùng phiên bản Backend đang dùng** (không thêm gói mới vào monorepo). Có test đối chiếu thuật toán web ↔ Backend (FEFO, cân gộp, NSX/HSD, QR) để bản chép không lệch.
- `npm audit --omit=dev` (11/12/2026): **0 lỗ hổng** sau khi nâng Backend lên NestJS 11 (`@nestjs/*` 11.2, `@nestjs/config` 4, `@nestjs/schedule` 6) và ép `glob` ^14 cho TypeORM 0.3.31 (`overrides` ở `package.json` gốc). Trước đó: 17 lỗ hổng (7 high) trong chuỗi NestJS 10.
