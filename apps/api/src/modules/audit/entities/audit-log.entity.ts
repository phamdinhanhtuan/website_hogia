import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { AuditAction } from '../../../common/enums';

/**
 * Audit trail BẤT BIẾN (BR-AUDIT-01, ADR-03): chỉ INSERT.
 * Không kế thừa BaseEntity (không updated_at/deleted_at). Ở DB: REVOKE UPDATE, DELETE.
 */
@Entity('audit_logs')
@Index('ix_audit_entity', ['entity', 'entityId'])
@Index('ix_audit_user_time', ['userId', 'createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  userId: string | null;

  @Column({ type: 'varchar', length: 24 })
  action: AuditAction;

  @Column({ type: 'varchar', length: 64 })
  entity: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  entityId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  oldData: object | null;

  @Column({ type: 'jsonb', nullable: true })
  newData: object | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  ip: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  device: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  requestId: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
