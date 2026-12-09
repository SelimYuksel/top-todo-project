export const PRIORITIES = ["low", "medium", "high"];

const createId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

const normalizePriority = (priority) =>
  PRIORITIES.includes(priority) ? priority : "medium";

const normalizeChecklist = (checklist) =>
  Array.isArray(checklist)
    ? checklist
        .filter((item) => item && typeof item.text === "string")
        .map((item) => ({
          id: item.id || createId(),
          text: item.text,
          done: Boolean(item.done),
        }))
    : [];

export default class Todo {
  constructor({
    id = createId(),
    title = "Untitled",
    description = "",
    dueDate = "",
    priority = "medium",
    notes = "",
    checklist = [],
    completed = false,
  } = {}) {
    this.id = id;
    this.title = String(title).trim() || "Untitled";
    this.description = String(description);
    this.dueDate = String(dueDate || "");
    this.priority = normalizePriority(priority);
    this.notes = String(notes);
    this.checklist = normalizeChecklist(checklist);
    this.completed = Boolean(completed);
  }

  update(fields = {}) {
    const allowed = ["title", "description", "dueDate", "priority", "notes"];
    allowed.forEach((key) => {
      if (fields[key] !== undefined) this[key] = String(fields[key]);
    });
    this.title = this.title.trim() || "Untitled";
    this.priority = normalizePriority(this.priority);
    if (fields.checklist !== undefined) {
      this.checklist = normalizeChecklist(fields.checklist);
    }
    if (fields.completed !== undefined) this.completed = Boolean(fields.completed);
  }

  toggleComplete() {
    this.completed = !this.completed;
  }

  addChecklistItem(text) {
    const trimmed = String(text).trim();
    if (!trimmed) return null;
    const item = { id: createId(), text: trimmed, done: false };
    this.checklist.push(item);
    return item;
  }

  toggleChecklistItem(itemId) {
    const item = this.checklist.find((i) => i.id === itemId);
    if (item) item.done = !item.done;
  }

  removeChecklistItem(itemId) {
    this.checklist = this.checklist.filter((i) => i.id !== itemId);
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      dueDate: this.dueDate,
      priority: this.priority,
      notes: this.notes,
      checklist: this.checklist.map((item) => ({ ...item })),
      completed: this.completed,
    };
  }

  static fromJSON(data) {
    return new Todo(data && typeof data === "object" ? data : {});
  }
}

export { createId };
