# 02 — Typography, spacing, bo góc

## Font
- Họ chữ: **Inter** (hỗ trợ tiếng Việt đầy đủ), fallback `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`.
- Số liệu khối lượng/mã lô: **`font-variant-numeric: tabular-nums`** (số thẳng hàng); mã lô/QR dùng `ui-monospace`.

## Cỡ chữ
| Token | Tablet | PC | Dùng cho |
|-------|--------|----|----------|
| `text-display` | 40px / 700 | 32px | Số khối lượng đang cân |
| `text-h1` | 28px / 700 | 24px | Tiêu đề màn hình |
| `text-h2` | 22px / 600 | 18px | Tiêu đề khối |
| `text-body` | **18px** / 400 | 14px | Nội dung |
| `text-label` | 16px / 600 | 13px | Nhãn field |
| `text-caption` | 14px | 12px | Chú thích (không dùng cho thông tin quan trọng) |
> Tablet: **không có chữ < 14px**; thông tin quan trọng ≥ 18px.

## Spacing (lưới 4px)
`4, 8, 12, 16, 24, 32, 48`. Khoảng cách giữa 2 nút trên Tablet **≥ 16px** (tránh bấm nhầm khi đeo găng).

## Kích thước chạm
| Thành phần | Tablet | PC |
|-----------|--------|----|
| Nút | cao **56px** (nút chính 64px), rộng tối thiểu 120px | cao 36px |
| Input | cao **56px** | 36px |
| Vùng chạm tối thiểu | **48×48px** | — |
| Hàng danh sách bấm được | cao ≥ 64px | 40px |

## Bo góc / viền / bóng
| Token | Giá trị |
|-------|---------|
| `radius-sm` | 6px (input PC) |
| `radius-md` | 10px (nút, input Tablet) |
| `radius-lg` | 16px (card, dialog) |
| Viền | 1px `--color-border`; focus **3px** `--color-primary-500` |
| Bóng | chỉ `shadow-card` nhẹ và `shadow-dialog`; không bóng chồng |

## Tương phản & trạng thái focus
- Chữ thường ≥ 4.5:1; chữ lớn/icon ≥ 3:1.
- Focus luôn thấy rõ (viền 3px) — hỗ trợ cả bàn phím trên PC.

## Breakpoint
| Tên | Rộng | Thiết bị |
|-----|------|----------|
| `tablet` | 768–1279px | Tablet (landscape ưu tiên 1024×768 / 1280×800) |
| `desktop` | ≥ 1280px | PC |
> Tablet thiết kế **landscape trước**, portrait vẫn dùng được (cột đơn).
