/* REGISTRO: tres cifras y el calendario. Nada más. */
import { S, hoy, dia, desde, totales, prologo, ndia } from "./estado.js";
import { ACTIVIDADES, MISIONES } from "./contenido.js";
import * as M from "./motor.js";
import { btn } from "./comun.js";
import { icono, num, fecha, mes } from "./util.js";
export const R = { mes: null, sel: null };
export function registro() {
  const t = totales();
  return `<div class="cifras"><div><b>${t.plenos}</b><span>${t.plenos === 1 ? "día completo" : "días completos"}</span></div><div><b>${num(t.mis)}</b><span>${t.mis === 1 ? "misión cumplida" : "misiones cumplidas"}</span></div><div><b>${t.pc}<small> %</small></b><span>cumplimiento</span></div></div>
  <div class="cal">${calendario()}</div><button type="button" class="sistema" data-a="sistema" data-v="">${icono("ajustes")}<span>Sistema</span></button>`;
}
const ARCOS = Array.from({ length: 6 }, (_, i) => { const a = (i * 60 + 6 - 90) * Math.PI / 180, b = ((i + 1) * 60 - 6 - 90) * Math.PI / 180, p = x => `${(20 + 16.5 * Math.cos(x)).toFixed(2)} ${(20 + 16.5 * Math.sin(x)).toFixed(2)}`; return `M${p(a)}A16.5 16.5 0 0 1 ${p(b)}`; });
const anillo = D => { const q = M.progreso(D); return `<svg viewBox="0 0 40 40" aria-hidden="true">${ARCOS.map((d, i) => `<path class="${q[i] >= 1 ? "k" + i : "no"}" d="${d}"/>`).join("")}</svg>`; };
function calendario() {
  const h = hoy(), d0 = desde(), m = R.mes ?? h.slice(0, 7), ini = m + "-01", hueco = M.diaSem(ini), sig = M.sumar(ini, 32).slice(0, 7), ant = M.sumar(ini, -1).slice(0, 7), n = M.dif(ini, sig + "-01"), cel = [];
  for (let i = 0; i < n; i++) { const f = M.sumar(ini, i), fut = f > h, no = fut || (f < d0 && !S.dias[f]), D = S.dias[f] && dia(f), k = M.hechas(D); cel.push(`<button type="button" class="d${k === 6 ? " pleno" : ""}${f === h ? " hoy" : ""}${R.sel === f ? " sel" : ""}" data-a="selDia" data-v="${f}" ${no ? "disabled" : ""} aria-label="${fecha(f)}: ${fut ? "por llegar" : `${k} de 6`}">${no ? "" : anillo(D)}<span>${i + 1}</span></button>`); }
  const s = R.sel?.startsWith(m) ? R.sel : null;
  return `<div class="mes-c">${btn("mes", icono("izq"), { v: ant, c: "red", l: "Mes anterior", d: ini <= (S.creado ?? d0) && ini <= d0 })}<h2>${mes(ini)}</h2>${btn("mes", icono("der"), { v: sig, c: "red", l: "Mes siguiente", d: sig > h.slice(0, 7) })}</div><div class="sem" aria-hidden="true">${[..."LMXJVSD"].map(x => `<span>${x}</span>`).join("")}</div><div class="mes h${hueco}">${cel.join("")}</div>${s ? detalle(s) : ""}`;
}
function detalle(f) {
  const D = dia(f), q = M.progreso(D), tx = [`${M.reps(D)} de ${D.m.f}${D.al ? ", la mitad" : ""}`, D.et ? "Hechos" : "Sin hacer", num(D.p ?? 0), (D.a ?? []).map(a => `${ACTIVIDADES.find(x => x[0] === a.t)[1]}, ${a.m} min`).join(". ") || "Nada anotado", `${(D.h ?? []).filter(x => D.m.h.includes(x)).length} de ${D.m.h.length}`, `${D.l ?? 0} de ${D.m.l}`];
  return `<div class="detalle"><h3>${fecha(f)}</h3><p class="nota">${f < S.ini ? "Prólogo" : `Día ${ndia(f)}`}. ${M.hechas(D)} de 6 misiones, ${M.xpDia(D)} XP.</p><ul>${MISIONES.map((m, i) => `<li class="c${i}${q[i] >= 1 ? " si" : ""}">${icono(m.ico)}<b>${m.n}</b><span>${tx[i]}</span></li>`).join("")}</ul>${f < desde() ? "" : btn("corregir", f === hoy() ? "Ir a las misiones de hoy" : "Corregir este día", { v: f, c: "sec ancho" })}</div>`;
}
