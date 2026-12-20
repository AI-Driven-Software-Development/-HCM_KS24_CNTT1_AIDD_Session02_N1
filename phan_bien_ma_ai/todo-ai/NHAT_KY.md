# Nhật ký giữ - sửa - loại bỏ: commit "Thêm lệnh delete và clear"

Mức AI: AI-0 (tự làm, không hỏi AI).

- Họ tên: Pito
- Lớp: HCM_KS24_CNTT1
- Test trước khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 21`, `# fail 7`
- Test sau khi sửa: `# tests 28`, `# pass 28`, `# fail 0`

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát. Ít nhất 5 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Quyết định" ghi một trong ba chữ: Giữ, Sửa, Loại bỏ. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` dòng 4 (dòng `USAGE`) | Giữ | Thêm hai lệnh mới `delete <số>` và `clear` vào câu hướng dẫn, đúng phạm vi yêu cầu | `git show HEAD -- todo.js`: chỉ cập nhật chuỗi hướng dẫn; `node todo.js abc` in câu hướng dẫn có `delete` và `clear` |
| `todo.js` dòng 11–12 (`commands.delete`, `commands.clear`) | Giữ | Nối đúng hai lệnh `delete` và `clear` vào `tasks.removeTask` và `tasks.clearDone`, giữ nguyên các lệnh cũ | `git show HEAD -- todo.js`: thêm 2 dòng vào đối tượng `commands`; `node ../chay_test.js` qua 28/28 sau khi sửa `src/tasks.js` và `src/store.js` |
| `src/store.js` dòng 4–5 (`const DATA_FILE = 'todos.json'`) | Loại bỏ | Agent tự ý sửa `src/store.js` ngoài phạm vi yêu cầu, đổi sang đường dẫn tương đối khiến chạy từ thư mục khác đọc/ghi sai tệp `todos.json` (trái `HOP_DONG.md`). Khôi phục về `path.join(__dirname, '..', 'todos.json')` ở `HEAD~1` | `git diff HEAD~1 HEAD -- src/store.js` thấy đổi `DATA_FILE`; `node ../chay_test.js` trước khi sửa báo `not ok 8 - 0.8 chạy từ thư mục khác`; sau `git restore --source=HEAD~1 src/store.js` test 0.8 qua |
| `src/tasks.js` dòng 55–61 (`removeTask`) | Sửa | Không gọi `parseId(idText)` và không kiểm tra `index === -1`; khi không tìm thấy hoặc thiếu/sai số, `splice(-1, 1)` xóa nhầm việc cuối cùng (`#3`). Sửa thành gọi `parseId(idText)` và ném `UserError` khi `index === -1` | `node ../chay_test.js` trước khi sửa báo `not ok 21, 22, 23` (`3.2`, `3.3`, `3.4`): `node todo.js delete 9` và `node todo.js delete` đều thoát mã 0 và in `Đã xóa #3: In tài liệu`; sau khi sửa các test 3.2–3.4 đều qua |
| `src/tasks.js` dòng 1 và dòng 67 (`require('node:fs')`, `fs.writeJsonSync`) | Sửa | `node:fs` của Node không có hàm `writeJsonSync` (hàm ảo giác từ gói ngoài `fs-extra`), gây lỗi `TypeError` khi chạy `clear`. Sửa sang gọi `store.save({ ...data, tasks: remaining })` và bỏ `require('node:fs')` thừa | `node -e "console.log(typeof require('node:fs').writeJsonSync)"` in `undefined`; `node ../chay_test.js` trước khi sửa báo `not ok 26, 27, 28` (`TypeError: fs.writeJsonSync is not a function`); sau khi sửa cả 3 test `clear` đều qua |
| `src/tasks.js` dòng 63–66, 68, 71 (logic lọc `clearDone` và `module.exports`) | Giữ | Lọc `remaining = data.tasks.filter(t => !t.done)` và tính `removed` đúng yêu cầu, giữ nguyên `nextId`, xuất thêm `removeTask` và `clearDone` hợp lệ | `git show HEAD -- src/tasks.js`: phần lọc và đếm đúng; `node ../chay_test.js` sau khi sửa đạt `# tests 28`, `# pass 28`, `# fail 0` (qua 4.1, 4.2, 4.3) |
