(() => {
  "use strict";

  const STORAGE_KEY = "codomax_todo_tasks_v1";
  const THEME_KEY = "codomax_todo_theme_v1";

  // DOM References
  const dateLabel = document.getElementById("dateLabel");
  const themeToggle = document.getElementById("themeToggle");
  const progressText = document.getElementById("progressText");
  const progressPercent = document.getElementById("progressPercent");
  const progressBar = document.getElementById("progressBar");
  const progressFill = document.getElementById("progressFill");
  const taskForm = document.getElementById("taskForm");
  const inputWrapper = taskForm.querySelector(".input-wrapper");
  const taskInput = document.getElementById("taskInput");
  const formFeedback = document.getElementById("formFeedback");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const countAll = document.getElementById("countAll");
  const countActive = document.getElementById("countActive");
  const countCompleted = document.getElementById("countCompleted");
  const clearCompletedBtn = document.getElementById("clearCompletedBtn");
  const taskList = document.getElementById("taskList");
  const emptyState = document.getElementById("emptyState");
  const emptyTitle = document.getElementById("emptyTitle");
  const emptySubtitle = document.getElementById("emptySubtitle");
  const itemsLeft = document.getElementById("itemsLeft");

  // Application State
  let tasks = loadTasks();
  let currentFilter = "all";
  let editingId = null;

  // ---------- Persistence Helpers ----------

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          typeof item.completed === "boolean"
      );
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      showFeedback("Unable to save tasks (browser storage may be full).");
    }
  }

  function loadTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      // Ignore storage errors
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }

  // ---------- Utility Helpers ----------

  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function formatToday() {
    return new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    }).format(new Date());
  }

  function showFeedback(message) {
    formFeedback.textContent = message;
    inputWrapper.classList.remove("is-invalid");
    void inputWrapper.offsetWidth; // restart animation
    inputWrapper.classList.add("is-invalid");
  }

  function clearFeedback() {
    formFeedback.textContent = "";
    inputWrapper.classList.remove("is-invalid");
  }

  function getFilteredTasks() {
    if (currentFilter === "active") {
      return tasks.filter((t) => !t.completed);
    }
    if (currentFilter === "completed") {
      return tasks.filter((t) => t.completed);
    }
    return tasks;
  }

  // ---------- Core Task Actions ----------

  function addTask(rawText) {
    const text = rawText.trim();
    if (!text) {
      showFeedback("Please enter a task before adding.");
      taskInput.focus();
      return;
    }

    clearFeedback();
    const newTask = {
      id: generateId(),
      text,
      completed: false,
      createdAt: Date.now(),
    };

    tasks.unshift(newTask);
    saveTasks();
    taskInput.value = "";

    // If user is on "Done" tab, switch back to "All" so the new task is visible
    if (currentFilter === "completed") {
      setFilter("all");
    } else {
      render();
    }
    taskInput.focus();
  }

  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    saveTasks();
    render();
  }

  function deleteTask(id, listItem) {
    const removeFromState = () => {
      tasks = tasks.filter((t) => t.id !== id);
      if (editingId === id) editingId = null;
      saveTasks();
      render();
    };

    if (listItem) {
      listItem.classList.add("is-removing");
      listItem.addEventListener("transitionend", removeFromState, { once: true });
      // Fallback in case transition is skipped (e.g., reduced motion)
      setTimeout(() => {
        if (tasks.some((t) => t.id === id)) removeFromState();
      }, 220);
    } else {
      removeFromState();
    }
  }

  function startEdit(id) {
    editingId = id;
    render();
  }

  function commitEdit(id, newText) {
    const trimmed = newText.trim();
    if (trimmed) {
      const task = tasks.find((t) => t.id === id);
      if (task) {
        task.text = trimmed;
        saveTasks();
      }
    }
    editingId = null;
    render();
  }

  function cancelEdit() {
    editingId = null;
    render();
  }

  function clearCompleted() {
    const hasCompleted = tasks.some((t) => t.completed);
    if (!hasCompleted) return;
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    render();
  }

  function setFilter(filter) {
    currentFilter = filter;
    filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === filter;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
    render();
  }

  // ---------- Rendering ----------

  function createIconSvg(paths) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    paths.forEach((d) => {
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });
    return svg;
  }

  function buildTaskElement(task) {
    const li = document.createElement("li");
    li.className = `task-item${task.completed ? " is-completed" : ""}`;
    li.dataset.id = task.id;

    // Checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute(
      "aria-label",
      task.completed
        ? `Mark "${task.text}" as incomplete`
        : `Mark "${task.text}" as complete`
    );
    checkbox.addEventListener("change", () => toggleTask(task.id));
    li.appendChild(checkbox);

    // Inline Edit Input OR Task Label
    if (editingId === task.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "task-edit-input";
      editInput.value = task.text;
      editInput.maxLength = 140;
      editInput.setAttribute("aria-label", "Edit task text");

      let finished = false;
      const finish = (save) => {
        if (finished) return;
        finished = true;
        if (save) {
          commitEdit(task.id, editInput.value);
        } else {
          cancelEdit();
        }
      };

      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") finish(true);
        if (e.key === "Escape") finish(false);
      });
      editInput.addEventListener("blur", () => finish(true));

      li.appendChild(editInput);
      requestAnimationFrame(() => {
        editInput.focus();
        editInput.setSelectionRange(editInput.value.length, editInput.value.length);
      });
    } else {
      const label = document.createElement("span");
      label.className = "task-text";
      label.textContent = task.text;
      label.title = "Click to toggle complete · Double-click to edit";
      label.addEventListener("click", () => toggleTask(task.id));
      label.addEventListener("dblclick", () => startEdit(task.id));
      li.appendChild(label);
    }

    // Action Buttons
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-btn edit-btn";
    editBtn.setAttribute("aria-label", `Edit "${task.text}"`);
    editBtn.title = "Edit task";
    editBtn.appendChild(
      createIconSvg([
        "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7",
        "M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
      ])
    );
    editBtn.addEventListener("click", () => startEdit(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "icon-btn delete-btn";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteBtn.title = "Delete task";
    deleteBtn.appendChild(
      createIconSvg([
        "M3 6h18",
        "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6",
        "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
        "M10 11v6",
        "M14 11v6",
      ])
    );
    deleteBtn.addEventListener("mousedown", (e) => {
      if (editingId === task.id) e.preventDefault();
    });
    deleteBtn.addEventListener("click", () => deleteTask(task.id, li));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    li.appendChild(actions);

    return li;
  }

  function updateSummary() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    countAll.textContent = String(total);
    countActive.textContent = String(active);
    countCompleted.textContent = String(completed);

    progressText.textContent = `${completed} of ${total} completed`;
    progressPercent.textContent = `${percent}%`;
    progressFill.style.width = `${percent}%`;
    progressBar.setAttribute("aria-valuenow", String(percent));

    itemsLeft.textContent = `${active} ${active === 1 ? "task" : "tasks"} remaining`;
    clearCompletedBtn.disabled = completed === 0;
  }

  function updateEmptyState(visibleCount) {
    if (visibleCount > 0) {
      emptyState.hidden = true;
      return;
    }

    emptyState.hidden = false;
    if (tasks.length === 0) {
      emptyTitle.textContent = "No tasks yet";
      emptySubtitle.textContent = "Add your first task above to get started.";
    } else if (currentFilter === "active") {
      emptyTitle.textContent = "All caught up!";
      emptySubtitle.textContent = "You have no active tasks left.";
    } else {
      emptyTitle.textContent = "No completed tasks";
      emptySubtitle.textContent = "Finish a task to see it appear here.";
    }
  }

  function render() {
    const visible = getFilteredTasks();
    const fragment = document.createDocumentFragment();
    visible.forEach((task) => fragment.appendChild(buildTaskElement(task)));

    taskList.innerHTML = "";
    taskList.appendChild(fragment);

    updateSummary();
    updateEmptyState(visible.length);
  }

  // ---------- Event Listeners ----------

  taskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    addTask(taskInput.value);
  });

  taskInput.addEventListener("input", () => {
    if (formFeedback.textContent) clearFeedback();
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => setFilter(btn.dataset.filter));
  });

  clearCompletedBtn.addEventListener("click", clearCompleted);

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // ---------- Initialize ----------

  dateLabel.textContent = formatToday();
  applyTheme(loadTheme());
  render();
})();
