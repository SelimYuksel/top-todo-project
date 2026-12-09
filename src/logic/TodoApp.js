import Project from "../models/Project.js";
import Todo from "../models/Todo.js";

const DEFAULT_PROJECT_NAME = "Default";

// Pure application state + rules. Knows nothing about the DOM.
// `storage` is any object with a save(app) method (dependency inversion).
export default class TodoApp {
  constructor(storage = { save() {} }, projects = []) {
    this.storage = storage;
    this.projects = projects;
    this.ensureDefaultProject();
  }

  ensureDefaultProject() {
    if (!this.projects.length) {
      this.projects.push(new Project({ name: DEFAULT_PROJECT_NAME }));
    }
  }

  get defaultProject() {
    return this.projects[0];
  }

  isDefaultProject(projectId) {
    return this.defaultProject.id === projectId;
  }

  persist() {
    this.storage.save(this);
  }

  // ---- projects ----
  getProjects() {
    return [...this.projects];
  }

  getProject(projectId) {
    return this.projects.find((p) => p.id === projectId) || null;
  }

  createProject(name) {
    const project = new Project({ name });
    this.projects.push(project);
    this.persist();
    return project;
  }

  renameProject(projectId, name) {
    const project = this.getProject(projectId);
    if (!project) return;
    project.rename(name);
    this.persist();
  }

  deleteProject(projectId) {
    if (this.isDefaultProject(projectId)) return false;
    const before = this.projects.length;
    this.projects = this.projects.filter((p) => p.id !== projectId);
    if (this.projects.length === before) return false;
    this.persist();
    return true;
  }

  // ---- todos ----
  findTodo(todoId) {
    for (const project of this.projects) {
      const todo = project.getTodo(todoId);
      if (todo) return { project, todo };
    }
    return null;
  }

  addTodo(projectId, data) {
    const project = this.getProject(projectId) || this.defaultProject;
    const todo = project.addTodo(new Todo(data));
    this.persist();
    return todo;
  }

  updateTodo(todoId, fields) {
    const found = this.findTodo(todoId);
    if (!found) return null;
    found.todo.update(fields);
    this.persist();
    return found.todo;
  }

  toggleTodoComplete(todoId) {
    const found = this.findTodo(todoId);
    if (!found) return;
    found.todo.toggleComplete();
    this.persist();
  }

  moveTodo(todoId, targetProjectId) {
    const found = this.findTodo(todoId);
    const target = this.getProject(targetProjectId);
    if (!found || !target || found.project === target) return;
    found.project.removeTodo(todoId);
    target.addTodo(found.todo);
    this.persist();
  }

  deleteTodo(todoId) {
    const found = this.findTodo(todoId);
    if (!found) return false;
    found.project.removeTodo(todoId);
    this.persist();
    return true;
  }

  // ---- serialization ----
  toJSON() {
    return { projects: this.projects.map((p) => p.toJSON()) };
  }

  static fromJSON(data, storage) {
    const projects =
      data && Array.isArray(data.projects)
        ? data.projects.map(Project.fromJSON)
        : [];
    return new TodoApp(storage, projects);
  }
}
