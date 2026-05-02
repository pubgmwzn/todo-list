/* ─── State ──────────────────────────────────────────────── */
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
let currentFilter = 'all';

/* ─── Init ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  setDate();
  renderTasks();

  // Enter key adds task
  document.getElementById('taskInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
  });
});

/* ─── Set Date Badge ─────────────────────────────────────── */
function setDate() {
  const now = new Date();
  const opts = { weekday: 'short', month: 'short', day: 'numeric' };
  document.getElementById('dateBadge').textContent =
    now.toLocaleDateString('en-US', opts).toUpperCase();
}

/* ─── Add Task ───────────────────────────────────────────── */
function addTask() {
  const input = document.getElementById('taskInput');
  const priority = document.getElementById('prioritySelect').value;
  const text = input.value.trim();

  if (!text) {
    shakeInput(input);
    return;
  }

  const task = {
    id: Date.now(),
    text,
    priority,
    done: false,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(task);
  saveTasks();
  input.value = '';
  renderTasks();
}

/* ─── Toggle Task Done ───────────────────────────────────── */
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.done = !task.done;
    saveTasks();
    renderTasks();
  }
}

/* ─── Delete Task ────────────────────────────────────────── */
function deleteTask(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.classList.add('removing');
    item.addEventListener('animationend', () => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      renderTasks();
    }, { once: true });
  }
}

/* ─── Set Filter ─────────────────────────────────────────── */
function setFilter(btn, filter) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
}

/* ─── Clear Completed ────────────────────────────────────── */
function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  renderTasks();
}

/* ─── Render Tasks ───────────────────────────────────────── */
function renderTasks() {
  const list = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');

  let filtered = tasks;
  if (currentFilter === 'pending') filtered = tasks.filter(t => !t.done);
  if (currentFilter === 'done')    filtered = tasks.filter(t => t.done);

  // Remove all task items (keep empty state)
  Array.from(list.children).forEach(child => {
    if (!child.classList.contains('empty-state')) child.remove();
  });

  if (filtered.length === 0) {
    emptyState.style.display = 'flex';
  } else {
    emptyState.style.display = 'none';
    filtered.forEach(task => {
      const li = createTaskElement(task);
      list.appendChild(li);
    });
  }

  updateStats();
}

/* ─── Create Task Element ────────────────────────────────── */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item priority-${task.priority}${task.done ? ' done' : ''}`;
  li.dataset.id = task.id;

  li.innerHTML = `
    <div class="task-check ${task.done ? 'checked' : ''}" onclick="toggleTask(${task.id})"></div>
    <span class="task-text">${escapeHtml(task.text)}</span>
    <span class="priority-pill ${task.priority}">${task.priority}</span>
    <button class="delete-btn" onclick="deleteTask(${task.id})" title="Delete task">✕</button>
  `;

  return li;
}

/* ─── Update Stats ───────────────────────────────────────── */
function updateStats() {
  const total   = tasks.length;
  const done    = tasks.filter(t => t.done).length;
  const pending = total - done;
  const pct     = total > 0 ? Math.round((done / total) * 100) : 0;

  document.getElementById('totalCount').textContent   = total;
  document.getElementById('doneCount').textContent    = done;
  document.getElementById('pendingCount').textContent = pending;
  document.getElementById('progressBar').style.width  = pct + '%';
}

/* ─── Save to localStorage ───────────────────────────────── */
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

/* ─── Shake Input Animation ──────────────────────────────── */
function shakeInput(el) {
  el.style.borderColor = '#ef4444';
  el.style.animation = 'shake 0.4s ease';
  el.style.boxShadow = '0 0 0 4px rgba(239,68,68,0.15)';

  // Inject shake keyframes if not already present
  if (!document.getElementById('shakeStyle')) {
    const style = document.createElement('style');
    style.id = 'shakeStyle';
    style.textContent = `@keyframes shake {
      0%,100% { transform: translateX(0); }
      20%      { transform: translateX(-6px); }
      40%      { transform: translateX(6px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }`;
    document.head.appendChild(style);
  }

  setTimeout(() => {
    el.style.borderColor = '';
    el.style.animation = '';
    el.style.boxShadow = '';
  }, 600);

  el.focus();
}

/* ─── Escape HTML ────────────────────────────────────────── */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
