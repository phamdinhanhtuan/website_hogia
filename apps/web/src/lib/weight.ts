/**
 * Khối lượng = SỐ NGUYÊN GRAM (BR-WGT-01). Frontend KHÔNG tự viết lại phép đổi đơn vị:
 * dùng chung đúng file của backend (CLAUDE.md quy tắc 4 — "chỉ qua weight.util.ts").
 */
export {
  assertWeightGram,
  formatWeight,
  isWithinTolerance,
  kgToGram,
  parseWeight,
} from '../../../api/src/common/utils/weight.util';
