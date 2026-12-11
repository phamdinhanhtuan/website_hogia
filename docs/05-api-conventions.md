# 05 — Quy ước API

## 1. Cơ bản
- Base path: `/api/v1`. Swagger: `/api/docs` (chỉ bật ở local/staging).
- JSON, UTF-8. Thời gian ISO-8601 UTC. Ngày: `YYYY-MM-DD`.
- **Khối lượng: số nguyên gram** (`"weightG": 19000`).
- Field JSON: `camelCase`. Cột DB `snake_case` — mapping ở Response DTO.
- Auth: `Authorization: Bearer <accessToken>`. Public API: header `X-API-Key`.

## 2. Response chuẩn

Thành công:
```json
{ "success": true, "data": { }, "meta": { "requestId": "..." } }
```
Danh sách phân trang:
```json
{
  "success": true,
  "data": [ ],
  "meta": { "page": 1, "pageSize": 20, "total": 134, "requestId": "..." }
}
```
Lỗi:
```json
{
  "success": false,
  "error": {
    "code": "FEFO_VIOLATION",
    "message": "Bao không đúng thứ tự FEFO. Cần bao A-LOT01-02/10.",
    "details": { "expectedBagId": "..." }
  },
  "meta": { "requestId": "..." }
}
```

## 3. HTTP status
| Status | Dùng khi |
|--------|----------|
| 200 / 201 / 204 | OK / tạo mới / không nội dung |
| 400 | Validate sai (DTO) |
| 401 | Chưa đăng nhập / phiên hết hạn (`SESSION_EXPIRED`, `SESSION_REPLACED`) |
| 403 | Không đủ quyền (`FORBIDDEN_ROLE`) |
| 404 | Không tìm thấy |
| 409 | Xung đột trạng thái (`INVALID_STATE_TRANSITION`, bao bị khóa) |
| 422 | Vi phạm quy tắc nghiệp vụ (FEFO, NSX/HSD, dung sai…) |
| 429 | Rate limit |
| 500 | Lỗi hệ thống |

## 4. Mã lỗi (ổn định — định nghĩa ở `common/constants/error-codes.ts`)
`VALIDATION_ERROR, UNAUTHORIZED, SESSION_EXPIRED, SESSION_REPLACED, FORBIDDEN_ROLE, NOT_FOUND, INVALID_STATE_TRANSITION, INVALID_DATE_RANGE (NSX/HSD), LOT_LOCKED, BAG_LOCKED, BAG_QUARANTINED, BAG_EXPIRED, FEFO_VIOLATION, OPEN_BAG_FIRST, OVERRIDE_REASON_TOO_SHORT, WEIGHT_OUT_OF_TOLERANCE, INSUFFICIENT_BAG_WEIGHT, OCR_LOW_CONFIDENCE, OCR_PROVIDER_ERROR, API_KEY_INVALID, INTERNAL_ERROR`

## 5. Danh sách endpoint (khung — mở rộng theo module)
| Nhóm | Method & Path | Role |
|------|---------------|------|
| Auth | `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh`, `POST /auth/heartbeat` | public / all |
| Storage | `POST /storage/presign` | all |
| Receiving | `POST /receipts`, `POST /receipts/:id/images`, `POST /receipts/:id/ocr`, `PATCH /receipts/:id`, `POST /receipts/:id/port-confirm`, `POST /receipts/:id/warehouse-confirm`, `POST /receipts/:id/discrepancy` | KIEM_HANG_CANG / THU_KHO |
| Inventory | `POST /lots/:id/split`, `POST /lots/:id/labels/print`, `POST /bags/:id/label-confirm`, `POST /bags/scan-verify`, `GET /bags/pick-suggestion` | THU_KHO_1/2 |
| Approval | `GET /lots/pending-approval`, `POST /lots/:id/approve-quarantine` | TRUONG_KHO |
| QC | `POST /qc/lots/:id/pass`, `POST /qc/lots/:id/fail` | QC |
| Override | `POST /overrides`, `POST /overrides/:id/approve`, `POST /overrides/:id/reject` | THU_KHO / TRUONG_KHO |
| Production | `POST /production-orders`, `GET /production-orders/:id`, `POST /batches/:id/dispense`, `POST /batches/:id/advance` | TRUONG_KHO / THU_KHO |
| Tracing | `GET /trace/forward/:rawLotOrBagQr`, `GET /trace/backward/:fgLotCode` | all |
| Dashboard | `GET /dashboard/inventory` | all |
| Public (API Key, GET only) | `GET /public/v1/materials`, `/public/v1/lots`, `/public/v1/stock-movements`, `/public/v1/inventory-summary` | API_READONLY |
| Export | `GET /public/v1/export/stock-movements?format=xlsx\|csv` | API_READONLY / ADMIN |

## 6. Phân trang / lọc / sắp xếp
`?page=1&pageSize=20&sort=expDate:asc&search=...&status=AVAILABLE`. `pageSize` tối đa 100.

## 7. Idempotency
Endpoint ghi quan trọng (cân, xác nhận lô, quét) nhận header `Idempotency-Key` để chống bấm đúp trên Tablet mạng chập chờn.

## 8. WebSocket
- Namespace `/realtime`, xác thực bằng access token.
- Room: `role:TRUONG_KHO`, `user:<id>`.
- Sự kiện:
  | Event | Hướng | Payload |
  |-------|-------|---------|
  | `override.requested` | server → Trưởng kho | `{ id, bagId, reason, requester }` |
  | `override.decided` | server → người xin | `{ id, status }` |
  | `lot.alert` | server → mọi người | cảnh báo cận hạn/chờ QC |

## 9. Versioning & tương thích
Thay đổi phá vỡ → tăng `/v2`. Thêm field không phá vỡ thì giữ `/v1`. Public API cam kết ổn định tối thiểu cho đến hết bảo hành.
