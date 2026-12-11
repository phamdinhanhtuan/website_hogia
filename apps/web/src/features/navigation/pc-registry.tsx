'use client';

import type { ComponentType } from 'react';
import { P5ApiKeys } from '@/features/admin/p5-api-keys';
import { P5AuditLog } from '@/features/admin/p5-audit-log';
import { P5Sessions } from '@/features/admin/p5-sessions';
import { P5Users } from '@/features/admin/p5-users';
import { P3Approvals } from '@/features/approval/p3-approvals';
import { P1Inventory } from '@/features/inventory/p1-inventory';
import { P4Orders } from '@/features/production/p4-orders';
import { P2Trace } from '@/features/trace/p2-trace';

/** Chưa có trong docs/05 §5 — cần BA/Backend định nghĩa, KHÔNG tự đặt đường dẫn. */
const MISSING = '(chưa có trong docs/05)';

/** Màn PC đã triển khai + endpoint Backend tương ứng (docs/05 §5) — chế độ API thật liệt kê endpoint còn thiếu. */
export const PC_IMPL: Record<string, { component: ComponentType; endpoints: string[] }> = {
  'ton-kho': { component: P1Inventory, endpoints: ['GET /dashboard/inventory', 'GET /public/v1/export/stock-movements?format=xlsx|csv'] },
  'truy-xuat': { component: P2Trace, endpoints: ['GET /trace/backward/:fgLotCode', 'GET /trace/forward/:rawLotOrBagQr'] },
  'phe-duyet': {
    component: P3Approvals,
    endpoints: ['GET /lots/pending-approval', 'POST /lots/:id/approve-quarantine', 'POST /overrides/:id/approve', 'POST /overrides/:id/reject', `${MISSING} danh sách yêu cầu ngoại lệ chờ duyệt / lịch sử`, 'WS /realtime override.requested'],
  },
  'lenh-san-xuat': { component: P4Orders, endpoints: ['POST /production-orders', 'GET /production-orders/:id', `${MISSING} danh sách lệnh, sửa nháp, phát hành lệnh`] },
  'nguoi-dung': { component: P5Users, endpoints: [`${MISSING} API quản lý người dùng & vai trò`] },
  'phien-lam-viec': { component: P5Sessions, endpoints: [`${MISSING} API xem & đóng phiên làm việc (BR-AUTH-02)`] },
  'api-key': { component: P5ApiKeys, endpoints: [`${MISSING} API tạo / thu hồi API Key (BR-API-01)`] },
  'audit-log': { component: P5AuditLog, endpoints: [`${MISSING} API đọc audit log có lọc (BR-AUDIT-01)`] },
};
