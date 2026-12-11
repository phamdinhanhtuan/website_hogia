# 03 — Database (PostgreSQL 16)

> Bên Đặt hàng đã có Database Schema chuẩn + State Machine + Validation Logic. File này là **bản khung khởi tạo** để đội dev đồng bộ. Khi nhận schema gốc, đối chiếu và **schema gốc thắng**; cập nhật lại file này.

## 1. Quy ước chung
- Tên bảng/cột: `snake_case`, bảng **số nhiều** (`stock_lots`).
- PK: `id uuid` (default `gen_random_uuid()`).
- Cột chuẩn mọi bảng (qua `BaseEntity`): `id, created_at, updated_at, created_by, updated_by, deleted_at`.
- Thời gian: `timestamptz` (UTC). Ngày hạn dùng: `date`.
- **Khối lượng: `BIGINT` đơn vị GRAM**, hậu tố cột `_g` (`remaining_weight_g`). Cấm `float/double/real`. (ADR-01)
- Enum lưu dạng `varchar` + CHECK constraint (dễ migrate hơn Postgres ENUM).
- Khóa ngoại luôn có index. `ON DELETE RESTRICT` (không cascade vì soft delete).
- Không có `DELETE` vật lý. Unique index phải là **partial**: `WHERE deleted_at IS NULL`.

## 2. Sơ đồ quan hệ (rút gọn)

```
users ─┬─< work_sessions
       └─< audit_logs (bất biến)
roles ─< user_roles >─ users

suppliers ─< inbound_receipts ─< receipt_images
                   │  └─< ocr_results
                   ▼
              stock_lots (lô kho) ─< stock_bags (bao lẻ, QR) ─< bag_movements
                   │                         ▲
                   └─< qc_records            │
                                             │
materials ─< bom_items >─ bom_formulas       │
production_orders ─< production_batches ─< batch_dispensing_items ─< dispensing_bag_usages >─┘
                              └─ finished_goods_lots
override_requests (xin duyệt ngoại lệ)
api_keys
```

## 3. Bảng & cột chính

### 3.1 Hệ thống lõi
| Bảng | Cột chính |
|------|-----------|
| `users` | username (uniq), password_hash, full_name, is_active |
| `roles` / `user_roles` | code ∈ {KIEM_HANG_CANG, THU_KHO_1, THU_KHO_2, TRUONG_KHO, QC, ADMIN} |
| `work_sessions` | user_id, status{ACTIVE,CLOSED,TIMEOUT}, ip, device, last_activity_at, expires_at. **Unique partial**: 1 ACTIVE / user |
| `audit_logs` | user_id, action{CREATE,UPDATE,STATE_CHANGE,OVERRIDE}, entity, entity_id, old_data jsonb, new_data jsonb, ip, device, created_at. **Chỉ INSERT** |
| `api_keys` | name, key_hash, scopes, last_used_at, is_active |

### 3.2 Nhập kho 2 lớp
| Bảng | Cột chính |
|------|-----------|
| `suppliers` | code, name |
| `materials` | code, name, unit_standard, packaging_spec |
| `inbound_receipts` | code, supplier_id, status (xem state machine), port_confirmed_by/at, warehouse_confirmed_by/at |
| `receipt_images` | receipt_id, image_type{VAN_DON,PACKING_LIST,TEM_BAO_BI,HIEN_TRANG}, storage_key |
| `ocr_results` | receipt_id, lot_code, material_name, bag_count, packaging_spec, mfg_date, exp_date, confidence jsonb, **raw_ocr_json jsonb** |
| `discrepancy_reports` | receipt_id, description, image_keys |

### 3.3 Kho & QC
| Bảng | Cột chính |
|------|-----------|
| `stock_lots` | lot_code (uniq), material_id, receipt_id, total_bags, mfg_date, exp_date, status |
| `stock_bags` | lot_id, seq_no, total_bags, qr_code (uniq), initial_weight_g, **remaining_weight_g**, status, label_confirmed_by/at, cross_checked_by/at, is_opened (dùng dở), flags |
| `bag_movements` | bag_id, type{IN,OUT,CONSUME,ADJUST}, weight_g, ref_type, ref_id |
| `qc_records` | lot_id, result{PASS,FAIL}, label_color{VANG,XANH,DO}, qc_by, note |
| `override_requests` | requester_id, bag_id, reason (**≥20 ký tự**), status{PENDING,APPROVED,REJECTED}, decided_by/at |

### 3.4 Sản xuất
| Bảng | Cột chính |
|------|-----------|
| `bom_formulas` / `bom_items` | formula_id, material_id, theoretical_weight_g, tolerance_min_g, tolerance_max_g |
| `production_orders` | code, formula_id, status |
| `production_batches` | order_id, batch_no (1..20), status |
| `batch_dispensing_items` | batch_id, material_id, theoretical_g, weighed_g, status (đủ 4 NL/lô) |
| `dispensing_bag_usages` | item_id, bag_id, taken_weight_g, seq (cân gộp: 6kg bao 01 + 13kg bao 02) |
| `finished_goods_lots` | batch_id, fg_lot_code (uniq), packed_at |

## 4. State machine (khung — đối chiếu với tài liệu gốc)

**inbound_receipts**
```
DRAFT → PORT_CONFIRMED (lớp 1, đóng băng) → WAREHOUSE_CONFIRMED (lớp 2, tạo lô)
                                         └→ DISCREPANCY_REPORTED
```
**stock_bags**
```
CREATED → LABELED (TK1 xác nhận dán tem) → CROSS_CHECKED (TK2 quét)
 → QUARANTINE (Tem Vàng, khóa xuất) → AVAILABLE (QC đạt, Tem Xanh)
                                   └→ REJECTED (QC không đạt, Tem Đỏ, khóa vĩnh viễn)
AVAILABLE → IN_USE (dùng dở) → CONSUMED
AVAILABLE/IN_USE → EXPIRED (cron 00:00)
* → DAMAGED (bao hỏng)
```
**production_batches**: `PLANNED → DISPENSING → DISPENSED (đủ 4 NL) → SUB_PROCESS (Khâu phụ) → PACKAGING → COMPLETED`

> Mọi chuyển trạng thái đi qua **StateMachine helper** (`common/utils/state-machine.util.ts`): khai báo bảng chuyển hợp lệ, chuyển sai → `INVALID_STATE_TRANSITION`, và ghi audit `STATE_CHANGE`.

## 5. Ràng buộc & validation ở DB (lớp bảo vệ cuối)
```sql
CHECK (remaining_weight_g >= 0)
CHECK (exp_date > mfg_date)
CHECK (mfg_date <= CURRENT_DATE)           -- BR-RCV-05 (đồng thời validate ở service)
CHECK (char_length(reason) >= 20)          -- override_requests
CREATE UNIQUE INDEX uq_active_session ON work_sessions(user_id) WHERE status = 'ACTIVE';
-- audit_logs bất biến:
REVOKE UPDATE, DELETE ON audit_logs FROM app_user;
```

## 6. Index gợi ý (FEFO)
```sql
CREATE INDEX ix_bags_fefo ON stock_bags (material_id, status, exp_date, seq_no) WHERE deleted_at IS NULL;
```
(`material_id`, `exp_date` có thể denormalize từ lot, hoặc join qua `stock_lots` — chốt khi nhận schema gốc.)

## 7. Migration
- Mọi thay đổi schema qua migration; **cấm sửa migration đã merge** — tạo migration mới.
- Lệnh: `npm run migration:generate -- src/database/migrations/<Ten>`, `npm run migration:run`, `npm run migration:revert`.
