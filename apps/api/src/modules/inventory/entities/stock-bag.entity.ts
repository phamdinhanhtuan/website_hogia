import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/base/base.entity';
import { BagStatus } from '../../../common/enums';
import { bigintGramTransformer } from '../../../common/utils/transformers';
import { StockLot } from './stock-lot.entity';

/**
 * Bao lẻ (mỗi bao 1 QR). Khối lượng BIGINT GRAM — cấm float (BR-WGT-01).
 * Chỉ xuất được khi status ∈ {AVAILABLE, IN_USE} (QC đạt).
 */
@Entity('stock_bags')
@Index('uq_stock_bags_qr', ['qrCode'], { unique: true, where: '"deleted_at" IS NULL' })
@Index('uq_stock_bags_lot_seq', ['lotId', 'seqNo'], { unique: true, where: '"deleted_at" IS NULL' })
@Index('ix_bags_fefo', ['status', 'seqNo'])
@Check('ck_bag_remaining_nonneg', '"remaining_weight_g" >= 0')
export class StockBag extends BaseEntity {
  @Column({ type: 'uuid' })
  lotId: string;

  @ManyToOne(() => StockLot, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'lot_id' })
  lot?: StockLot;

  /** Số thứ tự bao 1..N (BR-QR-01) */
  @Column({ type: 'int' })
  seqNo: number;

  @Column({ type: 'int' })
  totalBags: number;

  @Column({ type: 'varchar', length: 128 })
  qrCode: string;

  @Column({ type: 'bigint', transformer: bigintGramTransformer })
  initialWeightG: number;

  @Column({ type: 'bigint', transformer: bigintGramTransformer })
  remainingWeightG: number;

  @Column({ type: 'varchar', length: 24, default: BagStatus.CREATED })
  status: BagStatus;

  /** Bao đã mở / dùng dở → được ưu tiên xuất trước (BR-FEFO-01 tầng 1) */
  @Column({ type: 'boolean', default: false })
  isOpened: boolean;

  @Column({ type: 'uuid', nullable: true })
  labelConfirmedBy: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  labelConfirmedAt: Date | null;

  @Column({ type: 'uuid', nullable: true })
  crossCheckedBy: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  crossCheckedAt: Date | null;
}
