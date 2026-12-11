import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  SoftRemoveEvent,
  UpdateEvent,
} from 'typeorm';
import { AuditAction } from '../../common/enums';
import { requestContext } from '../../common/context/request-context';
import { AuditLog } from './entities/audit-log.entity';

/** Trường nhạy cảm — KHÔNG ghi vào audit (docs/04 §7). */
const SENSITIVE_FIELDS = new Set(['passwordHash', 'password', 'token', 'keyHash', 'apiKey']);

function sanitize(obj: object | undefined | null): Record<string, unknown> | null {
  if (!obj) return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_FIELDS.has(k)) continue;
    if (typeof v === 'function') continue;
    out[k] = v;
  }
  return out;
}

/**
 * Tự động ghi audit mọi Thêm / Sửa / Đổi trạng thái / Xóa mềm (ADR-04).
 * Không rải ghi audit trong service. OVERRIDE ghi tường minh qua AuditService.
 * Lấy user/IP/thiết bị từ AsyncLocalStorage (request-context).
 */
@EventSubscriber()
export class AuditSubscriber implements EntitySubscriberInterface {
  private shouldSkip(target: unknown): boolean {
    return target === AuditLog || (typeof target === 'function' && target.name === 'AuditLog');
  }

  private base(entityName: string, entityId: string | null) {
    const ctx = requestContext.get();
    return {
      userId: ctx?.userId ?? null,
      ip: ctx?.ip ?? null,
      device: ctx?.device?.slice(0, 255) ?? null,
      requestId: ctx?.requestId ?? null,
      entity: entityName,
      entityId,
    };
  }

  async afterInsert(event: InsertEvent<{ id?: string }>): Promise<void> {
    if (this.shouldSkip(event.metadata.target)) return;
    await event.manager.insert(AuditLog, {
      ...this.base(event.metadata.tableName, event.entity?.id ?? null),
      action: AuditAction.CREATE,
      oldData: null,
      newData: sanitize(event.entity),
    });
  }

  async afterUpdate(event: UpdateEvent<{ id?: string }>): Promise<void> {
    if (this.shouldSkip(event.metadata.target) || !event.entity) return;
    const changed = event.updatedColumns.map((c) => c.propertyName).filter((p) => p !== 'updatedAt');
    if (changed.length === 0) return;

    const oldData: Record<string, unknown> = {};
    const newData: Record<string, unknown> = {};
    const dbEntity = (event.databaseEntity ?? {}) as Record<string, unknown>;
    const entity = event.entity as Record<string, unknown>;
    for (const p of changed) {
      if (SENSITIVE_FIELDS.has(p)) continue;
      oldData[p] = dbEntity[p];
      newData[p] = entity[p];
    }
    await event.manager.insert(AuditLog, {
      ...this.base(event.metadata.tableName, (event.entity.id ?? dbEntity.id ?? null) as string | null),
      action: changed.includes('status') ? AuditAction.STATE_CHANGE : AuditAction.UPDATE,
      oldData,
      newData,
    });
  }

  async afterSoftRemove(event: SoftRemoveEvent<{ id?: string }>): Promise<void> {
    if (this.shouldSkip(event.metadata.target)) return;
    await event.manager.insert(AuditLog, {
      ...this.base(event.metadata.tableName, event.entity?.id ?? null),
      action: AuditAction.SOFT_DELETE,
      oldData: sanitize(event.databaseEntity),
      newData: null,
    });
  }
}
