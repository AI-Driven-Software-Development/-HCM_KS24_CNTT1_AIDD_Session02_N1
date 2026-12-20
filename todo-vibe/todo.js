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

function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (cmd === 'add') {
    const title = args[1];
    if (typeof title !== 'string' || title.trim() === '') {
      fail('Tên việc không được rỗng.');
    }
    const cleanTitle = title.trim();
    const data = loadData();
    const task = { id: data.nextId, title: cleanTitle, done: false };
    data.nextId += 1;
    data.tasks.push(task);
    saveData(data);
    console.log(`Đã thêm #${task.id}: ${task.title}`);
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
      console.log(`#${t.id} ${mark} ${t.title}`);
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

  fail('Lệnh không hợp lệ. Cách dùng: node todo.js <add|list|done|rename> [tham số]');
}

main();
