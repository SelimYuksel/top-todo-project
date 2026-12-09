// Small helper to build elements declaratively.
export function el(tag, { className, text, attrs = {}, on = {} } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  Object.entries(attrs).forEach(([key, value]) => {
    if (value === false || value === null || value === undefined) return;
    if (value === true) node.setAttribute(key, "");
    else node.setAttribute(key, value);
  });
  Object.entries(on).forEach(([event, handler]) => node.addEventListener(event, handler));
  children.filter(Boolean).forEach((child) => node.append(child));
  return node;
}

export function clear(node) {
  node.replaceChildren();
}
