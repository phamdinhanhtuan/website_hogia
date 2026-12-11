import { ValueTransformer } from 'typeorm';

/**
 * Postgres BIGINT trả về string. Khối lượng gram luôn nằm trong vùng số nguyên an toàn của JS
 * (≈ 9.007.199 tấn), nên chuyển sang number.
 */
export const bigintGramTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) => (value === null || value === undefined ? value : Number(value)),
};
