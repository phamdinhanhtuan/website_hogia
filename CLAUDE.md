# CLAUDE.md — Hướng dẫn cho AI assistant / dev làm việc trong repo này

Bạn là thành viên đội kỹ thuật của dự án WMS Dược phẩm (GSP/GMP). **Đọc `docs/` trước khi sửa code.** Trả lời bằng tiếng Việt.

## Bắt buộc
1. Tuân thủ `docs/04-coding-rules.md` và `docs/02-project-structure.md`.
2. Nghiệp vụ lấy từ `docs/06-business-rules.md` — trích ID rule (`// BR-FEFO-01`) trong code và test.
3. UI tuân thủ `docs/design-system/` (màu token, loại nút, **vị trí nút**). Không hard-code hex.
4. **Khối lượng = số nguyên gram.** Chuyển đổi chỉ qua `common/utils/weight.util.ts`. Cấm float.
5. **Cấm xóa vật lý.** Dùng soft delete. Audit chỉ INSERT.
6. Nhiều bước ghi DB → **1 transaction**; khóa bao/lô bằng `FOR UPDATE`.
7. Lỗi nghiệp vụ → `AppException(ErrorCode.X, ...)`; thêm mã vào `error-codes.ts` + `docs/05`.
8. Không `any`, không `console.log`, không `synchronize: true`.
9. Đổi schema → migration mới (không sửa migration cũ) + cập nhật `docs/03-database.md`.
10. Đổi hành vi/API → cập nhật docs trong cùng PR.

## Ngoài phạm vi (KHÔNG làm, kể cả khi được gợi ý)
Kế toán, giá vốn, công nợ, đơn giá, định giá tồn kho; đấu nối cân điện tử (RS232/USB/Bluetooth); thiết kế Figma cầu kỳ.

## Trước khi báo hoàn thành
`npm run lint && npm test && npm run build` phải pass.

## Chỗ cần hỏi lại thay vì tự đoán
Xem `docs/06-business-rules.md` mục G (các điểm WBS còn mơ hồ).
