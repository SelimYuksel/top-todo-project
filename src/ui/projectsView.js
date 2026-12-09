import { el, clear } from "./dom.js";
import { icon } from "./icons.js";

// Renders the project sidebar. Receives plain data + callbacks only.
export default function renderProjects(container, { projects, selectedId, defaultId, onSelect, onDelete }) {
  clear(container);
  projects.forEach((project) => {
    const isDefault = project.id === defaultId;
    const openCount = project.todos.filter((t) => !t.completed).length;
    const item = el("li", {
      className: `project-item${project.id === selectedId ? " active" : ""}`,
    }, [
      el("button", {
        className: "project-name",
        attrs: { type: "button" },
        on: { click: () => onSelect(project.id) },
      }, [
        icon(isDefault ? "inbox" : "notebook"),
        el("span", { className: "project-label", text: project.name }),
        openCount > 0 && el("span", { className: "project-count", text: String(openCount) }),
      ]),
      !isDefault &&
        el("button", {
          className: "icon-btn delete-project",
          text: "×",
          attrs: { type: "button", title: `Delete "${project.name}"`, "aria-label": `Delete project ${project.name}` },
          on: { click: () => onDelete(project.id) },
        }),
    ]);
    container.append(item);
  });
}
