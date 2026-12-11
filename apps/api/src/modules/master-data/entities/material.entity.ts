import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base/base.entity';

/** Danh mục nguyên liệu. Không có giá/đơn giá (ngoài phạm vi — chỉ quản lý số lượng & khối lượng). */
@Entity('materials')
@Index('uq_materials_code', ['code'], { unique: true, where: '"deleted_at" IS NULL' })
export class Material extends BaseEntity {
  @Column({ type: 'varchar', length: 64 })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  packagingSpec: string | null;
}
