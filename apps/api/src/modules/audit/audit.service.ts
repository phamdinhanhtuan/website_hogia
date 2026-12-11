import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { requestContext } from '../../common/context/request-context';
import { AuditAction } from '../../common/enums';
import { AuditLog } from './entities/audit-log.entity';

export interface AuditEntry {
  action: AuditAction;
  entity: string;
  entityId?: string;
  oldData?: Record<string, unknown>;
  newData?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  constructor(@InjectRepository(AuditLog) private readonly repo: Repository<AuditLog>) {}

  /**
   * Ghi audit tường minh (VD: OVERRIDE). Truyền `manager` để ghi CÙNG transaction với nghiệp vụ.
   * Audit chỉ INSERT — không có hàm sửa/xóa.
   */
  async log(entry: AuditEntry, manager?: EntityManager): Promise<void> {
    const ctx = requestContext.get();
    const repo = manager ? manager.getRepository(AuditLog) : this.repo;
    await repo.insert({
      userId: ctx?.userId ?? null,
      ip: ctx?.ip ?? null,
      device: ctx?.device?.slice(0, 255) ?? null,
      requestId: ctx?.requestId ?? null,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId ?? null,
      oldData: entry.oldData ?? null,
      newData: entry.newData ?? null,
    });
  }
}
