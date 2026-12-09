import { el, clear } from "./dom.js";
import { PRIORITIES } from "../models/Todo.js";

// Controls the <dialog> used both to create a todo and to view/edit one.
// It edits a working copy and hands the result back through onSave.
export default class TodoDetailView {
  constructor(dialog) {
    this.dialog = dialog;
    this.form = dialog.querySelector("form");
    this.heading = dialog.querySelector(".dialog-heading");
    this.projectSelect = this.form.elements.projectId;
    this.prioritySelect = this.form.elements.priority;
    this.checklistEl = dialog.querySelector(".checklist");
    this.checklistInput = dialog.querySelector(".checklist-input");
    this.deleteBtn = dialog.querySelector(".dialog-delete");
    this.handlers = {};
    this.checklist = [];

    PRIORITIES.forEach((p) =>
      this.prioritySelect.append(el("option", { text: p[0].toUpperCase() + p.slice(1), attrs: { value: p } })),
    );

    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handlers.onSave?.(this.readForm());
      this.close();
    });
    dialog.querySelector(".dialog-cancel").addEventListener("click", () => this.close());
    this.deleteBtn.addEventListener("click", async () => {
      const deleted = await this.handlers.onDelete?.();
      if (deleted) this.close();
    });
    dialog.querySelector(".checklist-add").addEventListener("click", () => this.addChecklistItem());
    this.checklistInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        this.addChecklistItem();
      }
    });
  }

  open({ todo = null, projects, projectId, onSave, onDelete }) {
    this.handlers = { onSave, onDelete };
    const isNew = !todo;
    this.heading.textContent = isNew ? "New todo" : "Todo details";
    this.deleteBtn.hidden = isNew;

    const f = this.form.elements;
    f.title.value = todo?.title ?? "";
    f.description.value = todo?.description ?? "";
    f.dueDate.value = todo?.dueDate ?? "";
    f.priority.value = todo?.priority ?? "medium";
    f.notes.value = todo?.notes ?? "";
    f.completed.checked = todo?.completed ?? false;

    clear(this.projectSelect);
    projects.forEach((p) =>
      this.projectSelect.append(el("option", { text: p.name, attrs: { value: p.id } })),
    );
    this.projectSelect.value = projectId;

    this.checklist = (todo?.checklist ?? []).map((item) => ({ ...item }));
    this.checklistInput.value = "";
    this.renderChecklist();

    this.dialog.showModal();
    f.title.focus();
  }

  close() {
    this.dialog.close();
  }

  addChecklistItem() {
    const text = this.checklistInput.value.trim();
    if (!text) return;
    this.checklist.push({ text, done: false });
    this.checklistInput.value = "";
    this.renderChecklist();
    this.checklistInput.focus();
  }

  renderChecklist() {
    clear(this.checklistEl);
    this.checklist.forEach((item, index) => {
      this.checklistEl.append(
        el("li", { className: item.done ? "done" : "" }, [
          el("label", {}, [
            el("input", {
              attrs: { type: "checkbox", checked: item.done },
              on: {
                change: (e) => {
                  item.done = e.target.checked;
                  this.renderChecklist();
                },
              },
            }),
            el("span", { text: item.text }),
          ]),
          el("button", {
            className: "icon-btn",
            text: "×",
            attrs: { type: "button", "aria-label": `Remove "${item.text}"` },
            on: {
              click: () => {
                this.checklist.splice(index, 1);
                this.renderChecklist();
              },
            },
          }),
        ]),
      );
    });
  }

  readForm() {
    const f = this.form.elements;
    return {
      projectId: f.projectId.value,
      fields: {
        title: f.title.value,
        description: f.description.value,
        dueDate: f.dueDate.value,
        priority: f.priority.value,
        notes: f.notes.value,
        completed: f.completed.checked,
        checklist: this.checklist,
      },
    };
  }
}
