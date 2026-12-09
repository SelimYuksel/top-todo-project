// Small inline SVG icons. Markup is static (no user data), so parsing it is safe.
const SVG = {
  notebook: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <rect x="5" y="2.5" width="15" height="19" rx="2.2" fill="currentColor" fill-opacity="0.14"/>
    <path d="M9.5 2.5v19"/>
    <path d="M3 7h4M3 12h4M3 17h4"/>
    <path d="M13 8h4M13 11.5h3"/>
  </svg>`,
  inbox: `<svg viewBox="0 0 24 24">
    <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="currentColor"/>
    <path d="M7 12.5v3.5h10v-3.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
};

export function icon(name, className = "") {
  const template = document.createElement("template");
  template.innerHTML = SVG[name].trim();
  const svg = template.content.firstElementChild;
  svg.setAttribute("class", `icon icon-${name} ${className}`.trim());
  svg.setAttribute("aria-hidden", "true");
  return svg;
}
