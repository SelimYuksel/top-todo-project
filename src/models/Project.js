import Todo, { createId } from "./Todo.js";

export default class Project {
  constructor({ id = createId(), name = "Untitled project", todos = [] } = {}) {
    this.id = id;
    this.name = String(name).trim() || "Untitled project";
    this.todos = todos;
  }

  addTodo(todo) {
    this.todos.push(todo);
    return todo;
  }

  removeTodo(todoId) {
    const index = this.todos.findIndex((t) => t.id === todoId);
    if (index === -1) return null;
    return this.todos.splice(index, 1)[0];
  }

  getTodo(todoId) {
    return this.todos.find((t) => t.id === todoId) || null;
  }

  rename(name) {
    this.name = String(name).trim() || this.name;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      todos: this.todos.map((t) => t.toJSON()),
    };
  }

  static fromJSON(data) {
    const safe = data && typeof data === "object" ? data : {};
    const todos = Array.isArray(safe.todos) ? safe.todos.map(Todo.fromJSON) : [];
    return new Project({ id: safe.id, name: safe.name, todos });
  }
}
