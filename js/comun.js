/* Piezas compartidas de interfaz: qué se está viendo, botones, sonido y avisos al sistema. */
import { S, hoy } from "./estado.js";
import { esc, icono } from "./util.js";
export const A = {};                                   // acciones: data-a → función(valor, elemento)
export const V = { f: null, m: null, sec: null, act: { t: null, m: 30, i: "moderada", n: "" }, rep: null, est: null, desc: null, previa: null };
/** Día que se está viendo o corrigiendo. */
export const vista = () => V.f ?? hoy();
export const btn = (a, t, { v = "", c = "", d = 0, l = "" } = {}) => `<button type="button" class="btn ${c}" data-a="${a}" data-v="${esc(v)}"${d ? " disabled" : ""}${l ? ` aria-label="${esc(l)}"` : ""}>${t}</button>`;
export const pulsa = (a, v, si, t, c = "") => `<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!si}">${t}</button>`;
export const paso = (a, t, valor, menos, mas) => `<span class="paso">${btn(a, icono("menos"), { v: menos, c: "red", l: `Menos: ${t}` })}<output>${valor}</output>${btn(a, icono("mas"), { v: mas, c: "red", l: `Más: ${t}` })}</span>`;
export const crono = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** Aplica anchos y altos medidos: la política de seguridad no admite estilos dentro del texto. */
export function medidas(el) { for (const e of el.querySelectorAll("[data-w]")) e.style.width = e.dataset.w + "%"; for (const e of el.querySelectorAll("[data-h]")) e.style.height = e.dataset.h + "%"; }
/** Cambia el contenido y conserva el foco en el mismo control. */
export function pon(el, html) {
  const f = el.contains(document.activeElement) ? document.activeElement : null, q = f?.id ? "#" + f.id : f?.dataset?.a && `[data-a="${f.dataset.a}"][data-v="${CSS.escape(f.dataset.v ?? "")}"]`;
  el.innerHTML = html; medidas(el); if (q) { const n = el.querySelector(q) ?? (f.dataset.a && el.querySelector(`[data-a="${f.dataset.a}"]`)); n?.focus({ preventScroll: true }); }
}
let au, bloqueo;
const TON = { f: [[82, "triangle", .5], [55, "sine", .7]], e: [[392, "sine", 1.1], [523, "sine", 1.3], [659, "sine", 1.5]], p: [[330, "sine", .3], [440, "sine", .3], [587, "sine", .3], [880, "sine", .5]], a: [[110, "sawtooth", .35], [220, "triangle", .6], [330, "triangle", .7]], h: [[1047, "sine", 1.2], [1319, "sine", 1.2], [1568, "sine", 1.5]], l: [[440, "sine", .9], [554, "sine", 1], [659, "sine", 1.3]], dia: [[131, "triangle", 2], [262, "sine", 2], [392, "sine", 2.2], [523, "sine", 2.4], [784, "sine", 2.8]], toque: [[660, "sine", .09]], fin: [[880, "sine", .25], [1175, "sine", .4]] };
export function sonar(k) {
  if (!S.conf.sonido) return; try { au ??= new AudioContext(); au.resume(); } catch { return; }
  TON[k].forEach(([hz, tipo, d], i) => { const t = au.currentTime + i * (k === "f" ? .02 : .1), o = au.createOscillator(), g = au.createGain(); o.type = tipo; o.frequency.setValueAtTime(hz * (k === "f" ? 2 : 1), t); if (k === "f") o.frequency.exponentialRampToValueAtTime(hz, t + .09); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(k === "toque" ? .04 : tipo === "sawtooth" ? .05 : .13, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(au.destination); o.start(t); o.stop(t + d + .05); });
}
export function despierto(si) { if (si && S.conf.pantalla && !bloqueo) { bloqueo = 1; navigator.wakeLock?.request("screen").then(b => { if (bloqueo) { bloqueo = b; b.addEventListener("release", () => { bloqueo = null; }); } else b.release(); }, () => { bloqueo = null; }); } else if (!si && bloqueo) { bloqueo.release?.().catch(() => {}); bloqueo = null; } }
/** Entrega un archivo: hoja de compartir en el móvil, descarga en el ordenador. */
export async function dar(nombre, texto, tipo) {
  const f = new File([texto], nombre, { type: tipo });
  if (navigator.canShare?.({ files: [f] }) && /iPhone|iPad|Android/.test(navigator.userAgent)) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === "AbortError") return false; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
}
/** Emblema de cada rango: gana una pieza en cada ascenso. */
export function sigilo(r, c = "") {
  const p = ["M50 8 88 50 50 92 12 50z", "M30 60 50 38l20 22"]; if (r > 0) p.push("M34 72 50 55l16 17"); if (r > 1) p.push("M4 34v32M96 34v32"); if (r > 2) p.push("M36 47 50 28l14 19"); if (r > 3) p.push("M24 20A41 41 0 0 1 76 20M24 80a41 41 0 0 0 52 0"); if (r > 4) p.push("M50 1v13M50 86v13M42 16l8-10 8 10M22 28l-9-9M78 28l9-9");
  return `<svg class="sigilo ${c}" viewBox="0 0 100 100" aria-hidden="true">${p.map((d, i) => `<path class="t${i}" pathLength="1" d="${d}"/>`).join("")}</svg>`;
}
