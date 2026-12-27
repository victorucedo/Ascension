export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const icono = (n, c = "") => `<svg class="ico ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const entre = (x, a, b) => Math.max(a, Math.min(b, x));
/** Todo texto escrito a mano pasa por aquí antes de entrar en la página. */
const ENT = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ENT[c]);
export const num = n => Math.round(n).toLocaleString("es-ES", { useGrouping: "always" });
const red = matchMedia("(prefers-reduced-motion: reduce)");
export const quieto = () => red.matches || document.documentElement.dataset.efectos === "minimos";
const F = (f, o) => new Date(f + "T12:00:00Z").toLocaleDateString("es-ES", { timeZone: "UTC", ...o });
export const fecha = (f, largo = 1) => F(f, largo ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "short" });
export const mes = f => { const t = F(f, { month: "long", year: "numeric" }); return t[0].toUpperCase() + t.slice(1); };
let reloj, caja;
export function avisar(t, accion, rot = "Deshacer") {
  const a = caja ??= $("#aviso"); a.textContent = t;
  if (accion) { const b = document.createElement("button"); b.type = "button"; b.textContent = rot; b.onclick = () => { a.classList.remove("si"); accion(); }; a.append(b); }
  ($("dialog[open]") ?? document.body).append(a); void a.offsetWidth; a.classList.add("si"); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove("si"), rot !== "Deshacer" ? 20000 : accion ? 5000 : 3200);
}
/** Lee pasos copiados desde Atajos: "8432", "8.432", "8432,5" o una lista con una cifra por línea. */
export function leerPasos(t) {
  const ns = String(t).trim().split(/\n+/).map(l => l.trim().replace(/\s?(pasos|steps|count|recuento)$/i, "").replace(/[\s\u00a0]/g, "")).filter(Boolean).map(l => /^\d{1,3}([.,]\d{3})+([.,]\d{1,2})?$/.test(l) ? (([, a, b]) => +(a.replace(/[.,]/g, "") + "." + (b ?? 0)))(l.match(/^(\d{1,3}(?:[.,]\d{3})+)(?:[.,](\d{1,2}))?$/)) : /^\d+([.,]\d+)?$/.test(l) ? +l.replace(",", ".") : NaN);
  const n = Math.round(ns.reduce((a, b) => a + b, 0)); return ns.length && n >= 0 && n <= 150000 ? n : null;
}
