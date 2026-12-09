"use strict";

const STORAGE_KEY = "zadachnik.tasks.v1";
const FILTER_KEY = "zadachnik.filter.v1";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const addBtn = document.getElementById("add-task");
const searchInput = document.getElementById("search-input");
const listEl = document.getElementById("task-list");
const emptyEl = document.getElementById("empty");
const counterEl = document.getElementById("counter");
const errorEl = document.getElementById("error");
const clearBtn = document.getElementById("clear-done");
const filterButtons = document.querySelectorAll("[data-filter]");

const { tasks: initialTasks, error: storageError = "" } = load();
let tasks = initialTasks;
let currentFilter = loadFilter();

function load() {
  const error = "Не удалось прочитать все сохранённые задачи. Список доступен только для просмотра.";
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { tasks: [] };

    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return { tasks: [], error };

    const readableTasks = data.filter(task =>
      typeof task?.id === "string" && typeof task.text === "string" && typeof task.done === "boolean");
    return readableTasks.length === data.length
      ? { tasks: readableTasks }
      : { tasks: readableTasks, error };
  } catch {
    return { tasks: [], error };
  }
}

function save(nextTasks) {
  if (storageError) return false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks));
  } catch {
    showError("Не удалось сохранить изменения. Попробуйте ещё раз.");
    return false;
  }
  tasks = nextTasks;
  showError("");
  render();
  return true;
}

function loadFilter() {
  try {
    const filter = localStorage.getItem(FILTER_KEY);
    return ["all", "active", "done"].includes(filter) ? filter : "all";
  } catch {
    return "all";
  }
}

function saveFilter() {
  try {
    localStorage.setItem(FILTER_KEY, currentFilter);
  } catch {
    showError("Не удалось сохранить выбранный фильтр.");
  }
}

function showError(text) {
  errorEl.textContent = text;
  errorEl.hidden = !text;
}

function render() {
  listEl.replaceChildren();
  const visibleTasks = selectVisibleTasks(tasks, currentFilter, searchInput.value);

  for (const task of visibleTasks) {
    const li = document.createElement("li");
    li.className = "item" + (task.done ? " done" : "");

    const box = document.createElement("input");
    box.type = "checkbox";
    box.id = "t-" + task.id;
    box.checked = task.done;
    box.disabled = Boolean(storageError);
    box.addEventListener("change", () => {
      const hadFocus = document.activeElement === box;
      if (!toggle(task.id)) {
        box.checked = task.done;
    box.disabled = Boolean(storageError);
        return;
      }
      if (hadFocus) {
        const nextFocus = document.getElementById(box.id) ?? searchInput;
        nextFocus.focus();
      }
    });

    const label = document.createElement("label");
    label.htmlFor = box.id;
    label.textContent = task.text; // textContent защищает от HTML-инъекций

    const del = document.createElement("button");
    del.type = "button";
    del.disabled = Boolean(storageError);
    del.className = "del";
    del.textContent = "×";
    del.setAttribute("aria-label", "Удалить задачу: " + task.text);
    del.addEventListener("click", () => remove(task.id));

    li.append(box, label, del);
    listEl.append(li);
  }

  const left = tasks.filter(t => !t.done).length;
  counterEl.textContent = tasks.length ? `Осталось: ${left} из ${tasks.length}` : "";
  emptyEl.textContent = tasks.length
    ? (searchInput.value.trim() ? "По вашему запросу задач не найдено." : "В этом разделе задач пока нет.")
    : (storageError ? "Нет задач, доступных для просмотра." : "Список пуст. Введите первую задачу выше.");
  emptyEl.hidden = visibleTasks.length > 0;
  clearBtn.hidden = Boolean(storageError) || !tasks.some(task => task.done);

  for (const button of filterButtons) {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", selected.toString());
  }
}

function add(text) {
  const task = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, done: false };
  return save([...tasks, task]);
}

function toggle(id) {
  return save(tasks.map(task => task.id === id ? { ...task, done: !task.done } : task));
}

function remove(id) {
  save(tasks.filter(task => task.id !== id));
}

form.addEventListener("submit", e => {
  e.preventDefault();
  if (storageError) return;
  const text = input.value.trim();
  if (!text) { showError("Введите текст задачи."); return; }
  if (!add(text)) return;
  input.value = "";
  input.focus();
});

clearBtn.addEventListener("click", () => {
  save(tasks.filter(task => !task.done));
});

searchInput.addEventListener("input", render);

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    if (!storageError) saveFilter();
    render();
  });
}

if (storageError) {
  input.disabled = true;
  addBtn.disabled = true;
  showError(storageError);
}
render();
