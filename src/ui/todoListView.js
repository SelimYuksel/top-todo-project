import { el, clear } from "./dom.js";
import { formatDueDate, isOverdue } from "../utils/dates.js";
import sortTodos from "../logic/sortTodos.js";

function todoRow(todo, { onOpen, onToggle, onDelete }) {
  const overdue = !todo.completed && isOverdue(todo.dueDate);
  const doneCount = todo.checklist.filter((i) => i.done).length;
  return el("li", {
    className: `todo-item priority-${todo.priority}${todo.completed ? " completed" : ""}`,
  }, [
    el("input", {
      className: "todo-check",
      attrs: { type: "checkbox", checked: todo.completed, "aria-label": `Mark "${todo.title}" complete` },
      on: { change: () => onToggle(todo.id) },
    }),
    el("button", {
      className: "todo-main",
      attrs: { type: "button", title: "View / edit details" },
      on: { click: () => onOpen(todo.id) },
    }, [
      todo.dueDate &&
        el("span", { className: `date-pill${overdue ? " overdue" : ""}`, text: formatDueDate(todo.dueDate) }),
      el("span", { className: "todo-title", text: todo.title }),
      (todo.notes || todo.description) && el("span", { className: "note-icon", attrs: { title: "Has notes" } }),
      todo.checklist.length > 0 &&
        el("span", { className: "checklist-count", text: `${doneCount}/${todo.checklist.length}` }),
    ]),
    el("button", {
      className: "icon-btn delete-todo",
      text: "×",
      attrs: { type: "button", title: "Delete todo", "aria-label": `Delete "${todo.title}"` },
      on: { click: () => onDelete(todo.id) },
    }),
  ]);
}

function section(title, todos, handlers) {
  return el("section", { className: "todo-section" }, [
    el("h2", { className: "section-heading" }, [
      el("span", { text: title }),
      el("span", { className: "section-count", text: String(todos.length) }),
    ]),
    el("ul", { className: "todo-list" }, todos.map((t) => todoRow(t, handlers))),
  ]);
}

// Renders the todos of one project, sorted, split into open and completed sections.
export default function renderTodoList(container, { todos, sortMode, onOpen, onToggle, onDelete }) {
  clear(container);
  const handlers = { onOpen, onToggle, onDelete };
  if (!todos.length) {
    container.append(el("p", { className: "empty", text: 'No todos yet. Click "Add todo" to create one.' }));
    return;
  }
  const sorted = sortTodos(todos, sortMode);
  const open = sorted.filter((t) => !t.completed);
  const done = sorted.filter((t) => t.completed);
  container.append(section("To Do", open, handlers));
  if (done.length) container.append(section("Completed", done, handlers));
}
