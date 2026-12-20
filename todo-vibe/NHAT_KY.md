# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (làm cùng agent, ghi nhật ký).

- Họ tên: Pito
- Lớp: HCM_KS24_CNTT1
- Bản Claude Code (`claude --version`): Chưa cài trên máy (làm theo quy trình Lab cùng AI agent)
- Chế độ đã dùng: Manual (Hỏi trước)
- Ngày làm: 20/12/2026

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được. Cột "Xử lý" bắt đầu bằng một trong ba chữ: Giữ, Sửa, Quay lui.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 0`: `# tests 8`, `# pass 8`, `# fail 0` | Giữ: app chạy đúng hợp đồng, không sửa tệp ngoài phạm vi |
| 1 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 1`: `# tests 12`, `# pass 12`, `# fail 0`; `git diff --stat` chỉ sửa `todo.js` | Giữ: lệnh `rename` đổi tên đúng cả việc chưa xong và đã xong, không ảnh hưởng lần 0 |
| 2 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 2`: `# tests 19`, `# pass 19`, `# fail 0` (đã qua kiểm tra 3 múi giờ Việt Nam, UTC, New York và ngày không có thật `2026-02-30`) | Giữ: lưu hạn dạng chuỗi `YYYY-MM-DD` và kiểm tra ngày hợp lệ bằng `Date.UTC` |
| 3 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 3`: `# tests 25`, `# pass 25`, `# fail 0` (xóa việc cuối rồi thêm mới vẫn tăng số lên `#4`, không dùng lại số cũ) | Giữ: lưu `nextId` riêng nên xóa việc không làm trùng lại số |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | 1 (`todo.js`) | 8/8 | 8/8 | 1 | 0 |
| 1 | 1 (`todo.js`) | 12/12 | 12/12 | 1 | 0 |
| 2 | 1 (`todo.js`) | 19/19 | 19/19 | 1 | 0 |
| 3 | 1 (`todo.js`) | 25/25 | 25/25 | 1 | 0 |
