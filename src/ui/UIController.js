import renderProjects from "./projectsView.js";
import renderTodoList from "./todoListView.js";
import TodoDetailView from "./todoDetailView.js";
import confirmDialog from "./confirmDialog.js";
import { el } from "./dom.js";
import { icon } from "./icons.js";
import { SORT_OPTIONS, DEFAULT_SORT, isValidSort } from "../logic/sortTodos.js";

// Connects DOM events to TodoApp actions and re-renders after each change.
export default class UIController {
  constructor(app, preferences, root = document) {
    this.app = app;
    this.preferences = preferences;
    const savedSort = preferences.get("sort", DEFAULT_SORT);
    this.sortMode = isValidSort(savedSort) ? savedSort : DEFAULT_SORT;
    this.selectedProjectId = app.defaultProject.id;

    this.projectListEl = root.querySelector("#project-list");
    this.projectForm = root.querySelector("#project-form");
    this.projectTitleEl = root.querySelector("#project-title");
    this.projectIconEl = root.querySelector("#project-icon");
    this.projectSummaryEl = root.querySelector("#project-summary");
    this.todoListEl = root.querySelector("#todo-list");
    this.addTodoBtn = root.querySelector("#add-todo");
    this.sortSelect = root.querySelector("#sort-select");
    this.detailView = new TodoDetailView(root.querySelector("#todo-dialog"));

    this.bindEvents();
  }

  bindEvents() {
    this.projectForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = this.projectForm.elements.name;
      const name = input.value.trim();
      if (!name) return;
      const project = this.app.createProject(name);
      input.value = "";
      this.selectProject(project.id);
    });

    this.addTodoBtn.addEventListener("click", () => this.openNewTodo());

    SORT_OPTIONS.forEach(({ value, label }) =>
      this.sortSelect.append(el("option", { text: label, attrs: { value } })),
    );
    this.sortSelect.value = this.sortMode;
    this.sortSelect.addEventListener("change", () => {
      this.sortMode = this.sortSelect.value;
      this.preferences.set("sort", this.sortMode);
      this.render();
    });
  }

  get selectedProject() {
    return this.app.getProject(this.selectedProjectId) || this.app.defaultProject;
  }

  selectProject(projectId) {
    this.selectedProjectId = projectId;
    this.render();
  }

  render() {
    const project = this.selectedProject;
    this.selectedProjectId = project.id;

    renderProjects(this.projectListEl, {
      projects: this.app.getProjects(),
      selectedId: project.id,
      defaultId: this.app.defaultProject.id,
      onSelect: (id) => this.selectProject(id),
      onDelete: (id) => this.deleteProject(id),
    });

    this.projectTitleEl.textContent = project.name;
    this.projectIconEl.replaceChildren(icon(this.app.isDefaultProject(project.id) ? "inbox" : "notebook"));
    const open = project.todos.filter((t) => !t.completed).length;
    this.projectSummaryEl.textContent = project.todos.length
      ? `${open} open · ${project.todos.length - open} completed`
      : "";

    this.sortSelect.closest(".list-toolbar").hidden = project.todos.length < 2;

    renderTodoList(this.todoListEl, {
      todos: project.todos,
      sortMode: this.sortMode,
      onOpen: (id) => this.openTodo(id),
      onToggle: (id) => {
        this.app.toggleTodoComplete(id);
        this.render();
      },
      onDelete: (id) => this.deleteTodo(id),
    });
  }

  async deleteProject(projectId) {
    const project = this.app.getProject(projectId);
    if (!project) return;
    const count = project.todos.length;
    const confirmed = await confirmDialog({
      title: `Delete "${project.name}"?`,
      message: count
        ? `This project and its ${count} todo${count === 1 ? "" : "s"} will be permanently deleted.`
        : "This project will be permanently deleted.",
      confirmText: "Yes",
      cancelText: "No",
    });
    if (!confirmed) return;
    this.app.deleteProject(projectId);
    this.render();
  }

  async confirmDeleteTodo(todoId) {
    const found = this.app.findTodo(todoId);
    if (!found) return false;
    const confirmed = await confirmDialog({
      title: `Delete "${found.todo.title}"?`,
      message: "This todo will be permanently deleted.",
      confirmText: "Yes",
      cancelText: "No",
    });
    if (!confirmed) return false;
    this.app.deleteTodo(todoId);
    this.render();
    return true;
  }

  deleteTodo(todoId) {
    this.confirmDeleteTodo(todoId);
  }

  openNewTodo() {
    this.detailView.open({
      projects: this.app.getProjects(),
      projectId: this.selectedProjectId,
      onSave: ({ projectId, fields }) => {
        this.app.addTodo(projectId, fields);
        this.render();
      },
    });
  }

  openTodo(todoId) {
    const found = this.app.findTodo(todoId);
    if (!found) return;
    this.detailView.open({
      todo: found.todo,
      projects: this.app.getProjects(),
      projectId: found.project.id,
      onSave: ({ projectId, fields }) => {
        this.app.updateTodo(todoId, fields);
        this.app.moveTodo(todoId, projectId);
        this.render();
      },
      onDelete: () => this.confirmDeleteTodo(todoId),
    });
  }
}
