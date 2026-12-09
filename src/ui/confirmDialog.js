import { el } from "./dom.js";

let dialog = null;

function build() {
  const message = el("p", { className: "confirm-message" });
  const title = el("h2", { className: "confirm-title" });
  const cancelBtn = el("button", { className: "btn", text: "Cancel", attrs: { type: "button", value: "cancel" } });
  const confirmBtn = el("button", { className: "btn btn-danger-solid", attrs: { type: "button", value: "confirm" } });
  const node = el("dialog", { className: "confirm-dialog" }, [
    el("div", { className: "confirm-icon", text: "!", attrs: { "aria-hidden": "true" } }),
    title,
    message,
    el("div", { className: "confirm-actions" }, [cancelBtn, confirmBtn]),
  ]);
  node.addEventListener("click", (e) => {
    if (e.target === node) node.close("cancel"); // click on backdrop
  });
  [cancelBtn, confirmBtn].forEach((btn) =>
    btn.addEventListener("click", () => node.close(btn.value)),
  );
  document.body.append(node);
  return { node, title, message, confirmBtn, cancelBtn };
}

// Styled replacement for window.confirm. Resolves true when confirmed.
export default function confirmDialog({ title = "Are you sure?", message = "", confirmText = "Delete", cancelText = "Cancel" } = {}) {
  dialog ??= build();
  dialog.title.textContent = title;
  dialog.message.textContent = message;
  dialog.message.hidden = !message;
  dialog.confirmBtn.textContent = confirmText;
  dialog.cancelBtn.textContent = cancelText;
  dialog.node.returnValue = "cancel";

  return new Promise((resolve) => {
    dialog.node.addEventListener(
      "close",
      () => resolve(dialog.node.returnValue === "confirm"),
      { once: true },
    );
    dialog.node.showModal();
    dialog.cancelBtn.focus();
  });
}
