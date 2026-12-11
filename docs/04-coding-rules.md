# 04 — Rule code (bắt buộc)

## 1. Nguyên tắc vàng
1. **Đúng nghiệp vụ > nhanh.** Đây là hệ thống GSP/GMP; sai số lượng/khối lượng là sự cố chất lượng.
2. Docs là nguồn sự thật. Đổi hành vi → đổi docs cùng PR.
3. Một việc – một chỗ: logic nghiệp vụ nằm ở service/rule, không ở controller/entity/UI.
4. Không "tối ưu sớm", không thư viện mới khi chưa có ADR.

## 2. TypeScript
- `strict: true`. **Cấm `any`** (dùng `unknown` + type guard). ESLint chặn `@typescript-eslint/no-explicit-any`.
- Không `@ts-ignore`; nếu bắt buộc dùng `@ts-expect-error` kèm lý do.
- Hàm công khai khai báo kiểu trả về tường minh.
- Ưu tiên `readonly`, `const`, immutable.
- Không `console.log`; dùng `Logger` của Nest.

## 3. Đặt tên
| Loại | Quy ước | Ví dụ |
|------|---------|-------|
| File | kebab-case + hậu tố | `lot-split.service.ts` |
| Class | PascalCase | `LotSplitService`, `CreateReceiptDto` |
| Biến/hàm | camelCase, động từ cho hàm | `calculateRemaining()` |
| Hằng số | UPPER_SNAKE | `OCR_CONFIDENCE_THRESHOLD` |
| Enum | PascalCase, member UPPER_SNAKE | `BagStatus.IN_USE` |
| Bảng/cột DB | snake_case | `remaining_weight_g` |
| Cột khối lượng | hậu tố `_g` (gram) | `taken_weight_g` |
| Route | kebab-case, danh từ số nhiều | `/stock-bags`, `/production-orders` |
| Biến boolean | `is/has/can` | `isOpened` |

## 4. Khối lượng & số (QUAN TRỌNG)
- **Mọi khối lượng là số nguyên gram** trong code, DB, API. Không dùng `number` lẻ kg.
- Chuyển đổi **chỉ** qua `@common/utils/weight.util.ts`: `parseWeight()`, `formatWeight()`, `kgToGram()`.
- `formatWeight(900)` → `"900 g"`; `formatWeight(19000)` → `"19 kg"`; `formatWeight(1500)` → `"1,5 kg"`.
- Cấm phép tính dấu phẩy động trên khối lượng. Không `parseFloat` rải rác.
- API nhận/trả khối lượng dạng **gram (integer)**; UI quy đổi hiển thị.

## 5. NestJS
- Controller **mỏng**: nhận DTO → gọi service → trả kết quả. Không query DB, không if-else nghiệp vụ.
- DTO: `class-validator` + `class-transformer`; `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- Không trả entity thô ra API; map sang Response DTO.
- Inject qua constructor; không `new` service thủ công.
- Provider scope mặc định (singleton). Không giữ state người dùng trong service.
- Mọi endpoint (trừ login, health) **phải** có `@UseGuards(JwtAuthGuard, RolesGuard)` — cấu hình global, endpoint public đánh `@Public()`.
- Phân quyền bằng `@Roles(Role.TRUONG_KHO, ...)`; không kiểm role bằng `if` trong service trừ nghiệp vụ đặc biệt.

## 6. Database & Transaction
- Thao tác **nhiều bước thay đổi dữ liệu** phải trong **một transaction** (`DataSource.transaction` hoặc `QueryRunner`). Bắt buộc cho: cân gộp, chốt lô, xuất kho, QC đổi trạng thái, bóc tách bao.
- Chống đua (race): khóa bi quan `SELECT ... FOR UPDATE` trên bao/lô khi trừ khối lượng.
- Cấm `repository.delete()` / `remove()`; chỉ `softDelete()` / `softRemove()`.
- Cấm `synchronize: true` ở staging/prod.
- Không viết SQL nối chuỗi; dùng tham số hóa.
- Mọi đổi trạng thái qua `StateMachine` helper.

## 7. Audit
- Hành vi Thêm/Sửa/Đổi trạng thái/Override **phải** có audit (tự động qua subscriber/interceptor; không tự tay ghi rải rác).
- Hành động `@Audit('OVERRIDE')` gắn lên handler duyệt ngoại lệ.
- Audit không chứa mật khẩu/token (redact danh sách `SENSITIVE_FIELDS`).

## 8. Lỗi & log
- Ném `AppException(ErrorCode.X, message, details?)` — không `throw new Error()` trần cho lỗi nghiệp vụ.
- Mã lỗi định nghĩa ở `common/constants/error-codes.ts`, **ổn định** (client dựa vào `code`).
- Không nuốt lỗi (`catch {}` rỗng). Log kèm `requestId`.

## 9. Test
| Loại | Yêu cầu |
|------|---------|
| Unit | Mọi `rules/` và `*.util.ts` phải có test (FEFO, split-bag, validate NSX/HSD, weight util) |
| Integration | Transaction cân gộp, state machine |
| e2e | Luồng: nhập 2 lớp → bóc tách → QC → xuất FEFO → cân → đóng gói → truy xuất |
- Coverage tối thiểu cho `rules/` + `utils/`: **90%**; toàn dự án: **70%**.
- Test đặt cạnh file (`*.spec.ts`).

## 10. Format & Lint
- Prettier: single quote, semi, `printWidth: 100`, `trailingComma: all`.
- ESLint: cấu hình trong repo; CI fail nếu lỗi lint.
- Pre-commit (husky + lint-staged): lint + prettier trên file đổi.

## 11. Comment & tài liệu
- Comment giải thích **vì sao**, không lặp lại code.
- Rule nghiệp vụ gắn ID: `// BR-FEFO-01: ưu tiên bao dùng dở`.
- Hàm công khai phức tạp có JSDoc ngắn.

## 12. Bảo mật
- Không commit secrets. `.env` trong `.gitignore`; cập nhật `.env.example` khi thêm biến.
- Không log mật khẩu, token, API key, dữ liệu OCR thô chứa thông tin nhạy cảm ở mức INFO.
- Mọi input ngoài (DTO, query, file upload) đều validate. Upload: kiểm MIME + kích thước qua presigned policy.

## 13. Checklist PR (copy vào mô tả PR)
- [ ] Chạy `npm run lint && npm run test && npm run build` pass
- [ ] Rule nghiệp vụ có ID và test
- [ ] Không `any`, không `console.log`, không xóa vật lý
- [ ] Nhiều bước ghi DB → có transaction
- [ ] Khối lượng dùng gram + `weight.util`
- [ ] Migration kèm theo (nếu đổi schema), không sửa migration cũ
- [ ] Cập nhật `docs/` nếu đổi hành vi/API/schema
- [ ] UI tuân thủ `docs/design-system/`
