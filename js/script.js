/* Single JS file for the project */
(() => {
  // Elements
  const form = document.getElementById('todo-form');
  const taskInput = document.getElementById('task-input');
  const dateInput = document.getElementById('date-input');
  const addBtn = document.getElementById('add-btn');
  const todoList = document.getElementById('todo-list');
  const filterSelect = document.getElementById('filter-select');
  const filterBtn = document.getElementById('filter-btn');
  const deleteAllBtn = document.getElementById('delete-all-btn');

  // Storage key
  const STORAGE_KEY = 'cc_todos_v1';

  // Load initial
  let todos = loadTodos();
  renderList(todos);

  // Form submit: add new task
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask();
  });

  // Filter
  filterBtn.addEventListener('click', () => {
    const mode = filterSelect.value;
    renderList(todos, mode);
  });

  // Delete all
  deleteAllBtn.addEventListener('click', () => {
    if (!todos.length) {
      alert('No tasks to delete.');
      return;
    }
    if (confirm('Delete all tasks? This cannot be undone.')) {
      todos = [];
      saveTodos();
      renderList(todos);
    }
  });

  // Add task function with validation
  function addTask() {
    const title = taskInput.value.trim();
    const due = dateInput.value;

    // Validation
    if (!title) {
      alert('Task cannot be empty.');
      taskInput.focus();
      return;
    }
    if (!due) {
      alert('Please choose a due date.');
      dateInput.focus();
      return;
    }

    // Create todo object
    const id = Date.now().toString();
    const todo = {
      id,
      title,
      due,
      completed: false
    };

    todos.push(todo);
    saveTodos();
    renderList(todos, filterSelect.value);

    // clear inputs
    taskInput.value = '';
    dateInput.value = '';
    taskInput.focus();
  }

  // Render list with optional filter
  function renderList(list, filter = 'all') {
    // filter copy
    let data = list.slice();

    const today = new Date();
    // filter logic
    if (filter === 'pending') {
      data = data.filter(t => !t.completed && !isOverdue(t.due));
    } else if (filter === 'completed') {
      data = data.filter(t => t.completed);
    } else if (filter === 'overdue') {
      data = data.filter(t => !t.completed && isOverdue(t.due));
    }

    // Clear table body
    todoList.innerHTML = '';

    if (!data.length) {
      const tr = document.createElement('tr');
      tr.classList.add('empty-row');
      tr.innerHTML = `<td colspan="4">No task found</td>`;
      todoList.appendChild(tr);
      return;
    }

    // Populate rows
    data.forEach(todo => {
      const tr = document.createElement('tr');

      // Task title
      const tdTask = document.createElement('td');
      tdTask.textContent = todo.title;
      if (todo.completed) tdTask.classList.add('completed');

      // due date
      const tdDue = document.createElement('td');
      tdDue.textContent = formatDateReadable(todo.due);
      if (!todo.completed && isOverdue(todo.due)) {
        tdDue.innerHTML += ' <small style="color:#ffb86b; font-weight:700"> (Overdue)</small>';
      }
      if (todo.completed) tdDue.classList.add('completed');

      // status
      const tdStatus = document.createElement('td');
      tdStatus.className = 'status-cell';
      tdStatus.textContent = todo.completed ? 'Completed' : (isOverdue(todo.due) ? 'Overdue' : 'Pending');

      // actions
      const tdActions = document.createElement('td');

      // Toggle complete button
      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'action-btn complete-toggle';
      toggleBtn.textContent = todo.completed ? 'Mark Pending' : 'Mark Done';
      toggleBtn.title = 'Toggle completion';
      toggleBtn.addEventListener('click', () => {
        todo.completed = !todo.completed;
        saveTodos();
        renderList(todos, filterSelect.value);
      });

      // Delete button
      const delBtn = document.createElement('button');
      delBtn.className = 'action-btn delete-btn';
      delBtn.textContent = 'Delete';
      delBtn.title = 'Delete task';
      delBtn.addEventListener('click', () => {
        if (confirm(`Delete "${todo.title}"?`)) {
          todos = todos.filter(t => t.id !== todo.id);
          saveTodos();
          renderList(todos, filterSelect.value);
        }
      });

      tdActions.appendChild(toggleBtn);
      tdActions.appendChild(document.createTextNode(' '));
      tdActions.appendChild(delBtn);

      tr.appendChild(tdTask);
      tr.appendChild(tdDue);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);

      todoList.appendChild(tr);
    });
  }

  // Helpers
  function isOverdue(isoDateStr) {
    if (!isoDateStr) return false;
    const due = new Date(isoDateStr);
    // set time to end of day for due date comparison
    const dueEnd = new Date(due.getFullYear(), due.getMonth(), due.getDate(), 23, 59, 59, 999);
    const now = new Date();
    return now > dueEnd;
  }

  function formatDateReadable(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    // Format: dd MMM yyyy (e.g., 13 Oct 2025)
    const opts = { day: '2-digit', month: 'short', year: 'numeric' };
    return d.toLocaleDateString(undefined, opts);
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch (err) {
      console.error('Failed to load todos:', err);
      return [];
    }
  }

  // Keyboard shortcut: Enter in task input submits
  taskInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      addTask();
    }
  });

})();
