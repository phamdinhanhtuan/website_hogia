import { Check, Column, Entity, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/base/base.entity';
import { LotStatus } from '../../../common/enums';
import { Material } from '../../master-data/entities/material.entity';

/** Lô kho — sinh ra sau khi Thủ kho xác nhận lớp 2 (BR-RCV-07). */
@Entity('stock_lots')
@Index('uq_stock_lots_code', ['lotCode'], { unique: true, where: '"deleted_at" IS NULL' })
@Check('ck_lot_dates', '"exp_date" > "mfg_date"')
export class StockLot extends BaseEntity {
  @Column({ type: 'varchar', length: 64 })
  lotCode: string;

  @Column({ type: 'uuid' })
  materialId: string;

  @ManyToOne(() => Material, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'material_id' })
  material?: Material;

  @Column({ type: 'uuid', nullable: true })
  receiptId: string | null;

  @Column({ type: 'int' })
  totalBags: number;

  @Column({ type: 'date' })
  mfgDate: string;

  @Column({ type: 'date' })
  expDate: string;

  @Column({ type: 'varchar', length: 24, default: LotStatus.CREATED })
  status: LotStatus;

  /** Cờ do cron 00:00 gắn (BR-JOB-02/03) */
  @Column({ type: 'boolean', default: false })
  isNearExpiry: boolean;

  @Column({ type: 'boolean', default: false })
  isQcOverdue: boolean;
}
