const storageKey = 'duedesk.tasks.v1';
const priorityRank = { low: 1, medium: 2, high: 3 };
const byId = id => document.getElementById(id);
const form = byId('task-form');
const fields = { title: byId('task-title'), course: byId('task-course'), due: byId('task-due'), priority: byId('task-priority') };
let editingId = null;
let tasks = loadTasks();

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01' || value > '9999-12-31') return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function validTask(task) {
  return task && typeof task.id === 'string' && typeof task.title === 'string' && task.title.trim().length > 0 && task.title.length <= 100 && typeof task.course === 'string' && task.course.trim().length > 0 && task.course.length <= 60 && validDate(task.due) && Object.hasOwn(priorityRank, task.priority) && typeof task.done === 'boolean';
}
function warn(message) {
  byId('storage-warning').textContent = message;
  byId('storage-warning').hidden = false;
}
function loadTasks() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return [];
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved)) throw new Error('Invalid saved data');
    const seen = new Set();
    const clean = saved.filter(task => {
      if (!validTask(task) || seen.has(task.id)) return false;
      seen.add(task.id);
      return true;
    });
    if (clean.length !== saved.length) warn('Some invalid saved tasks were skipped.');
    return clean;
  } catch {
    warn('Saved assignments could not be loaded. You can still use the planner.');
    return [];
  }
}
function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    warn('Your changes are visible now but could not be saved for the next visit.');
  }
}
// Compare calendar dates rather than elapsed local hours to avoid DST errors.
function daysUntil(value) {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.parse(`${value}T00:00:00Z`) - today) / 86400000);
}
function isUrgent(task) { return !task.done && daysUntil(task.due) <= 3; }
function deadlineLabel(task) {
  const days = daysUntil(task.due);
  if (task.done) return 'Completed';
  if (days < 0) return `${-days} day${days === -1 ? '' : 's'} overdue`;
  if (days === 0) return 'Due today';
  return `Due in ${days} day${days === 1 ? '' : 's'}`;
}
function renderDashboard() {
  const done = tasks.filter(task => task.done).length;
  const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  byId('total-count').textContent = tasks.length;
  byId('done-count').textContent = done;
  byId('urgent-count').textContent = tasks.filter(isUrgent).length;
  byId('progress-percent').textContent = `${percent}%`;
  byId('progress-bar').value = percent;
  byId('progress-text').textContent = `${done} of ${tasks.length} assignments complete`;
}
function visibleTasks() {
  const search = byId('search').value.trim().toLowerCase();
  const filter = byId('status-filter').value;
  const order = byId('sort-order').value;
  return tasks.filter(task => {
    const matches = `${task.title} ${task.course}`.toLowerCase().includes(search);
    return matches && (filter === 'all' || (filter === 'pending' && !task.done) || (filter === 'done' && task.done) || (filter === 'urgent' && isUrgent(task)));
  }).sort((a, b) => (order === 'priority' ? priorityRank[b.priority] - priorityRank[a.priority] : 0) || a.due.localeCompare(b.due) || a.title.localeCompare(b.title));
}
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function actionButton(label, className, handler) {
  const button = element('button', className, label);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}
function renderList() {
  const list = byId('task-list');
  const visible = visibleTasks();
  list.replaceChildren();
  byId('list-count').textContent = `${visible.length} shown`;
  if (!visible.length) {
    const empty = element('div', 'empty');
    empty.append(element('strong', '', tasks.length ? 'No matching assignments' : 'A fresh start'), element('span', '', tasks.length ? 'Change your search or status filter.' : 'Add your first assignment using the planner above.'));
    list.append(empty);
    return;
  }
  for (const task of visible) {
    const card = element('article', `task${task.done ? ' done' : ''}`);
    const toggle = actionButton(task.done ? '✓' : '○', 'check', () => {
      task.done = !task.done;
      update(task.done ? 'Assignment completed.' : 'Assignment reopened.');
    });
    toggle.setAttribute('aria-label', `Mark ${task.title} ${task.done ? 'pending' : 'complete'}`);
    toggle.setAttribute('aria-pressed', String(task.done));
    const details = element('div');
    const meta = element('div', 'task-meta');
    meta.append(element('span', '', task.course), element('span', '', task.due), element('span', 'priority', `${task.priority[0].toUpperCase()}${task.priority.slice(1)} priority`), element('span', isUrgent(task) ? 'deadline-alert' : '', deadlineLabel(task)));
    details.append(element('h3', '', task.title), meta);
    const actions = element('div', 'task-actions');
    const edit = actionButton('Edit', '', () => startEdit(task));
    const remove = actionButton('Delete', 'delete', () => {
      tasks = tasks.filter(item => item.id !== task.id);
      if (editingId === task.id) resetForm();
      update('Assignment deleted.');
    });
    edit.setAttribute('aria-label', `Edit ${task.title}`);
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    actions.append(edit, remove);
    card.append(toggle, details, actions);
    list.append(card);
  }
}
function update(message) {
  saveTasks();
  renderDashboard();
  renderList();
  byId('status-message').textContent = message;
}
function showError(message = '') {
  byId('form-error').textContent = message;
  byId('form-error').hidden = !message;
}
function resetForm() {
  editingId = null;
  form.reset();
  byId('planner-title').textContent = 'Add an assignment';
  byId('submit-task').textContent = 'Add assignment';
  byId('cancel-edit').hidden = true;
  showError();
}
function startEdit(task) {
  editingId = task.id;
  for (const key of Object.keys(fields)) fields[key].value = task[key];
  byId('planner-title').textContent = 'Edit assignment';
  byId('submit-task').textContent = 'Save changes';
  byId('cancel-edit').hidden = false;
  showError();
  byId('planner').scrollIntoView();
  fields.title.focus({ preventScroll: true });
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const values = { title: fields.title.value.trim(), course: fields.course.value.trim(), due: fields.due.value, priority: fields.priority.value };
  const invalid = !values.title || values.title.length > 100 ? 'title' : !values.course || values.course.length > 60 ? 'course' : !validDate(values.due) ? 'due' : !Object.hasOwn(priorityRank, values.priority) ? 'priority' : null;
  if (invalid) {
    const labels = { title: 'an assignment title (1–100 characters)', course: 'a course name (1–60 characters)', due: 'a valid due date', priority: 'a priority' };
    showError(`Please enter ${labels[invalid]}.`);
    fields[invalid].focus();
    return;
  }
  const existing = tasks.find(task => task.id === editingId);
  if (existing) Object.assign(existing, values);
  else tasks.push({ id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, ...values, done: false });
  resetForm();
  update(existing ? 'Assignment updated.' : 'Assignment added.');
});
byId('cancel-edit').addEventListener('click', resetForm);
byId('search').addEventListener('input', renderList);
byId('status-filter').addEventListener('change', renderList);
byId('sort-order').addEventListener('change', renderList);
renderDashboard();
renderList();
