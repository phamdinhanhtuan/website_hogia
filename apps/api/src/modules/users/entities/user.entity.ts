import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base/base.entity';
import { Role } from '../../../common/constants/roles';

@Entity('users')
@Index('uq_users_username', ['username'], { unique: true, where: '"deleted_at" IS NULL' })
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 64 })
  username: string;

  @Column({ type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({ type: 'varchar', length: 128 })
  fullName: string;

  /** Một user có thể có nhiều role. Lưu dạng mảng varchar (đủ cho 6–7 role). */
  @Column({ type: 'varchar', array: true, default: '{}' })
  roles: Role[];

  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
