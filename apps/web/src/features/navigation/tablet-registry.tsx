'use client';

import type { ComponentType } from 'react';
import { T5Approval } from '@/features/approval/t5-approval';
import { T7FefoIssue } from '@/features/issue/t7-fefo-issue';
import { T8Weighing } from '@/features/production/t8-weighing';
import { T6Qc } from '@/features/qc/t6-qc';
import { T1PortCheck } from '@/features/receiving/t1-port-check';
import { T2WarehouseConfirm } from '@/features/receiving/t2-warehouse-confirm';
import { T9Trace } from '@/features/trace/t9-trace';
import { T3SplitLabel } from '@/features/warehouse/t3-split-label';
import { T4CrossCheck } from '@/features/warehouse/t4-cross-check';

/** Màn Tablet đã triển khai + endpoint Backend tương ứng (docs/05 §5) — dùng cho chế độ API thật. */
export const TABLET_IMPL: Record<string, { component: ComponentType; endpoints: string[] }> = {
  'kiem-hang-cang': {
    component: T1PortCheck,
    endpoints: ['POST /storage/presign', 'POST /receipts', 'POST /receipts/:id/images', 'POST /receipts/:id/ocr', 'PATCH /receipts/:id', 'POST /receipts/:id/port-confirm'],
  },
  'nhap-kho': { component: T2WarehouseConfirm, endpoints: ['POST /receipts/:id/warehouse-confirm', 'POST /receipts/:id/discrepancy'] },
  'boc-tach-in-tem': { component: T3SplitLabel, endpoints: ['POST /lots/:id/split', 'POST /lots/:id/labels/print', 'POST /bags/:id/label-confirm'] },
  'kiem-cheo': { component: T4CrossCheck, endpoints: ['POST /bags/scan-verify'] },
  'duyet-biet-tru': { component: T5Approval, endpoints: ['GET /lots/pending-approval', 'POST /lots/:id/approve-quarantine', 'POST /overrides/:id/approve', 'POST /overrides/:id/reject', 'WS /realtime override.requested'] },
  'kiem-nghiem': { component: T6Qc, endpoints: ['POST /qc/lots/:id/pass', 'POST /qc/lots/:id/fail'] },
  'xuat-kho': { component: T7FefoIssue, endpoints: ['GET /bags/pick-suggestion', 'POST /overrides', 'WS /realtime override.decided'] },
  'can-pha-che': { component: T8Weighing, endpoints: ['GET /production-orders/:id', 'POST /batches/:id/dispense', 'POST /batches/:id/advance'] },
  'truy-xuat-nhanh': { component: T9Trace, endpoints: ['GET /trace/forward/:rawLotOrBagQr', 'GET /trace/backward/:fgLotCode'] },
};
