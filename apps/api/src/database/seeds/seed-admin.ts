/**
 * Tạo tài khoản ADMIN đầu tiên:  npm run seed:admin
 * Đọc SEED_ADMIN_USERNAME / SEED_ADMIN_PASSWORD từ .env. Chạy sau khi đã `migration:run`.
 */
import 'dotenv/config';
import { randomBytes, scrypt as scryptCb } from 'node:crypto';
import { promisify } from 'node:util';
import dataSource from '../data-source';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

async function main(): Promise<void> {
  const username = process.env.SEED_ADMIN_USERNAME ?? 'admin';
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error('SEED_ADMIN_PASSWORD bắt buộc và tối thiểu 12 ký tự');
  }
  await dataSource.initialize();
  const exists = await dataSource.query('SELECT 1 FROM users WHERE username = $1 AND deleted_at IS NULL', [username]);
  if (exists.length > 0) {
    process.stdout.write(`User "${username}" đã tồn tại — bỏ qua.\n`);
  } else {
    const salt = randomBytes(16);
    const hash = `scrypt$${salt.toString('hex')}$${(await scrypt(password, salt, 64)).toString('hex')}`;
    await dataSource.query(
      `INSERT INTO users (username, password_hash, full_name, roles, is_active) VALUES ($1, $2, $3, $4, true)`,
      [username, hash, 'Quản trị hệ thống', ['ADMIN']],
    );
    process.stdout.write(`Đã tạo ADMIN "${username}".\n`);
  }
  await dataSource.destroy();
}

main().catch((e: unknown) => {
  process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`);
  process.exit(1);
});
