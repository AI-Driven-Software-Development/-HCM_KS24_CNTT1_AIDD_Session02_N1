'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { nextId: 1, tasks: [] };
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  if (Array.isArray(parsed)) {
    const maxId = parsed.reduce((m, t) => Math.max(m, t.id || 0), 0);
    return { nextId: maxId + 1, tasks: parsed };
  }
  return {
    nextId: typeof parsed.nextId === 'number' ? parsed.nextId : 1,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
  };
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function parseId(raw) {
  if (!raw || !/^[1-9]\d*$/.test(raw)) {
    fail('Số việc không hợp lệ.');
  }
  return Number(raw);
}

function isValidDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return false;
  }
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (cmd === 'add') {
    const rest = args.slice(1);
    let title = null;
    let due = null;

    for (let i = 0; i < rest.length; i++) {
      if (rest[i] === '--due') {
        const val = rest[i + 1];
        if (!val || !isValidDate(val)) {
          fail('Ngày hạn không hợp lệ. Dùng dạng YYYY-MM-DD.');
        }
        due = val;
        i += 1;
      } else if (title === null) {
        title = rest[i];
      } else {
        fail('Tham số không hợp lệ cho lệnh add.');
      }
    }

    if (typeof title !== 'string' || title.trim() === '') {
      fail('Tên việc không được rỗng.');
    }
    const cleanTitle = title.trim();
    const data = loadData();
    const task = { id: data.nextId, title: cleanTitle, done: false };
    if (due !== null) {
      task.due = due;
    }
    data.nextId += 1;
    data.tasks.push(task);
    saveData(data);
    const dueText = task.due ? ` (hạn ${task.due})` : '';
    console.log(`Đã thêm #${task.id}: ${task.title}${dueText}`);
    return;
  }

  if (cmd === 'list') {
    const data = loadData();
    if (data.tasks.length === 0) {
      console.log('Chưa có việc nào.');
      return;
    }
    const sorted = [...data.tasks].sort((a, b) => a.id - b.id);
    for (const t of sorted) {
      const mark = t.done ? '[x]' : '[ ]';
      const dueText = t.due ? ` (hạn ${t.due})` : '';
      console.log(`#${t.id} ${mark} ${t.title}${dueText}`);
    }
    return;
  }

  if (cmd === 'done') {
    const id = parseId(args[1]);
    const data = loadData();
    const task = data.tasks.find(t => t.id === id);
    if (!task) {
      fail(`Không tìm thấy việc #${id}.`);
    }
    task.done = true;
    saveData(data);
    console.log(`Đã xong #${task.id}: ${task.title}`);
    return;
  }

  if (cmd === 'rename') {
    const id = parseId(args[1]);
    const newTitle = args[2];
    if (typeof newTitle !== 'string' || newTitle.trim() === '') {
      fail('Tên việc mới không được rỗng.');
    }
    const data = loadData();
    const task = data.tasks.find(t => t.id === id);
    if (!task) {
      fail(`Không tìm thấy việc #${id}.`);
    }
    task.title = newTitle.trim();
    saveData(data);
    console.log(`Đã đổi tên #${task.id}: ${task.title}`);
    return;
  }

  if (cmd === 'delete') {
    const id = parseId(args[1]);
    const data = loadData();
    const idx = data.tasks.findIndex(t => t.id === id);
    if (idx === -1) {
      fail(`Không tìm thấy việc #${id}.`);
    }
    const [removed] = data.tasks.splice(idx, 1);
    saveData(data);
    console.log(`Đã xóa #${removed.id}: ${removed.title}`);
    return;
  }

  fail('Lệnh không hợp lệ. Cách dùng: node todo.js <add|list|done|rename|delete> [tham số]');
}

main();
