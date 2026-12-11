# 07 — Git workflow

## Branch
- `main`: luôn deploy được. Chỉ merge qua PR.
- `develop`: tích hợp.
- `feature/<wbs-id>-<mo-ta>`: ví dụ `feature/3.5-fefo-validation`
- `fix/<mo-ta>`, `hotfix/<mo-ta>`
- `release/m1` … `release/m5` — cắt theo **5 mốc nghiệm thu**.

## Commit (Conventional Commits)
```
<type>(<scope>): <mô tả ngắn>

feat(inventory): sinh QR theo định dạng [LOT]-[SEQ]/[TOTAL]-[HASH]
fix(production): sửa trừ khối lượng khi cân gộp
docs(design-system): cập nhật vị trí nút Tablet
```
type: `feat, fix, docs, refactor, test, chore, perf, build, ci`. scope = tên module.

## Pull Request
- 1 PR ≈ 1 hạng mục WBS (hoặc nhỏ hơn). Gắn ID WBS trong tiêu đề.
- Tối thiểu **1 reviewer**; thay đổi `inventory/rules`, `production` (cân gộp), `audit` cần **tech lead** duyệt.
- CI pass: lint, test, build.
- Dùng checklist ở `04-coding-rules.md` mục 13.

## Tag & phát hành
- Tag theo mốc: `v0.1.0-m1` … `v0.5.0-m5`, `v1.0.0` (Go-live).
- Mỗi mốc kèm `CHANGELOG.md` + biên bản nghiệm thu.
- Bàn giao: **100% source code** trong Git repository thuộc sở hữu Bên Đặt hàng (WBS 4.2) → nên đặt repo ở tổ chức của Bên Đặt hàng ngay từ đầu hoặc mirror định kỳ.
