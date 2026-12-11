import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base/base.entity';
import { SessionStatus } from '../../../common/enums';

/**
 * Phiên làm việc. Mỗi user chỉ 1 phiên ACTIVE (BR-AUTH-02) — ràng buộc bằng unique index partial.
 */
@Entity('work_sessions')
@Index('uq_active_session', ['userId'], { unique: true, where: `"status" = 'ACTIVE'` })
export class WorkSession extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 16, default: SessionStatus.ACTIVE })
  status: SessionStatus;

  @Column({ type: 'varchar', length: 64, nullable: true })
  ip: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  device: string | null;

  @Column({ type: 'timestamptz' })
  lastActivityAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  closedAt: Date | null;
}
