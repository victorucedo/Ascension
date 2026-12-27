/* REGISTRO: lo acumulado, bajo las misiones. Cada bloque se abre en su sitio. */
import { S, hoy, dia, desde, totales, prologo, ndia, TOTAL, flex } from "./estado.js";
import { ACTIVIDADES, MISIONES, RANGOS, VARIANTES } from "./contenido.js";
import * as M from "./motor.js";
import { V, btn, pulsa, sigilo, medidas } from "./comun.js";
import { esc, icono, num, fecha, mes } from "./util.js";
export const R = { mes: null, sel: null, vista: "mes", g: "f", todo: false };
const sec = (k, t, x, h) => { const ab = V.sec === k; return `<section class="bloque${ab ? " abierta" : ""}"><h2><button type="button" data-a="seccion" data-v="${k}" aria-expanded="${ab}"><span>${t}</span><em>${x}</em>${icono("ver")}</button></h2>${ab ? `<div class="b-in">${h()}</div>` : ""}</section>`; };
export function registro() {
  const t = totales(), at = Object.entries(t.at).sort((a, b) => b[1] - a[1])[0], an = M.ATRIBUTOS.find(a => a[0] === at[0])[1];
  return `<div class="cifras"><div><b>${t.plenos}</b><span>${t.plenos === 1 ? "día completo" : "días completos"}</span></div><div><b>${num(t.mis)}</b><span>${t.mis === 1 ? "misión cumplida" : "misiones cumplidas"}</span></div><div><b>${t.pc}<small> %</small></b><span>cumplimiento</span></div></div>
  ${sec("cro", "Calendario", prologo() ? "Prólogo" : `Día ${ndia()} de ${TOTAL}`, cronica)}${sec("evo", "Evolución", "Gráficas", evolucion)}${sec("atr", "Atributos", `${an} ${at[1]}`, atributos)}${sec("ran", "Rangos", RANGOS[t.r].n, rangos)}${sec("mar", "Marcas reales", `${num(t.reps)} flexiones`, marcas)}
  <button type="button" class="sistema" data-a="sistema" data-v="">${icono("ajustes")}<span>Sistema</span></button><p class="firma">${S.creado ? "Todo se guarda solo en este dispositivo." : ""}</p>`;
}
/* ---------- Calendario ---------- */
const ARCOS = Array.from({ length: 6 }, (_, i) => { const a = (i * 60 + 6 - 90) * Math.PI / 180, b = ((i + 1) * 60 - 6 - 90) * Math.PI / 180, p = x => `${(20 + 16.5 * Math.cos(x)).toFixed(2)} ${(20 + 16.5 * Math.sin(x)).toFixed(2)}`; return `M${p(a)}A16.5 16.5 0 0 1 ${p(b)}`; });
export const anillo = D => { const q = M.progreso(D); return `<svg viewBox="0 0 40 40" aria-hidden="true">${ARCOS.map((d, i) => `<path class="${q[i] >= 1 ? "k" + i : "no"}" d="${d}"/>`).join("")}</svg>`; };
function cronica() {
  const h = hoy(), d0 = desde(), m = R.mes ?? h.slice(0, 7), ini = m + "-01", hueco = M.diaSem(ini), sig = M.sumar(ini, 32).slice(0, 7), ant = M.sumar(ini, -1).slice(0, 7), n = M.dif(ini, sig + "-01"), cel = [];
  const cab = `<div class="seg" role="group" aria-label="Vista">${pulsa("verCal", "mes", R.vista === "mes", "Mes")}${pulsa("verCal", "ano", R.vista === "ano", "Reto completo")}</div>`;
  if (R.vista === "ano") return cab + ano();
  for (let i = 0; i < n; i++) { const f = M.sumar(ini, i), fut = f > h, fue = f < d0, D = S.dias[f] && dia(f), k = M.hechas(D); cel.push(`<button type="button" class="d${k === 6 ? " pleno" : ""}${f === h ? " hoy" : ""}${R.sel === f ? " sel" : ""}" data-a="selDia" data-v="${f}" ${fut || (fue && !D) ? "disabled" : ""} aria-label="${fecha(f)}: ${fut ? "por llegar" : `${k} de 6`}">${fut || (fue && !D) ? "" : anillo(D)}<span>${i + 1}</span></button>`); }
  const s = R.sel && R.sel.startsWith(m) ? R.sel : null;
  return `${cab}<div class="mes-c">${btn("mes", icono("izq"), { v: ant, c: "red", l: "Mes anterior", d: ini <= (S.creado ?? d0) && ini <= d0 })}<h3>${mes(ini)}</h3>${btn("mes", icono("der"), { v: sig, c: "red", l: "Mes siguiente", d: sig > h.slice(0, 7) })}</div><div class="sem" aria-hidden="true">${[..."LMXJVSD"].map(x => `<span>${x}</span>`).join("")}</div><div class="mes h${hueco}">${cel.join("")}</div>${s ? detalle(s) : `<p class="nota">Toca un día para ver qué hiciste o corregirlo.</p>`}`;
}
function detalle(f) {
  const D = dia(f), q = M.progreso(D), h = f === hoy(), tx = [`${M.reps(D)} de ${D.m.f}${D.al ? ", la mitad" : ""}`, D.et ? "Rutina completa" : `${(D.e ?? []).length} de ${D.m.e.length}`, num(D.p ?? 0), (D.a ?? []).map(a => `${ACTIVIDADES.find(x => x[0] === a.t)[1]}, ${a.m} min`).join(". ") || "Nada anotado", `${(D.h ?? []).filter(x => D.m.h.includes(x)).length} de ${D.m.h.length}`, `${D.l ?? 0} de ${D.m.l}`];
  return `<div class="detalle"><h3>${fecha(f)}</h3><p class="nota">${f < S.ini && !prologo() ? "Prólogo" : f < S.ini ? "Prólogo" : `Día ${ndia(f)}`}. ${M.hechas(D)} de 6 misiones, ${M.xpDia(D)} XP.</p><ul>${MISIONES.map((m, i) => `<li class="c${i}${q[i] >= 1 ? " si" : ""}">${icono(m.ico)}<b>${m.n}</b><span>${tx[i]}</span></li>`).join("")}</ul>${f < desde() ? "" : btn("corregir", h ? "Ir a las misiones de hoy" : "Corregir este día", { v: f, c: "sec ancho" })}</div>`;
}
function ano() {
  const d0 = desde(), h = hoy(), fin = prologo() ? M.sumar(d0, 364) : M.sumar(S.ini, TOTAL - 1), ini = prologo() ? S.ini : d0, meses = []; let f = ini.slice(0, 7), u = (prologo() ? M.sumar(S.ini, TOTAL - 1) : fin).slice(0, 7);
  while (f <= u) { meses.push(f); f = M.sumar(f + "-01", 32).slice(0, 7); }
  const w = 9.6; return `<svg class="ano" viewBox="0 0 330 ${meses.length * 15 + 2}" role="img" aria-label="Cada punto es un día. Cuanto más brilla, más misiones cumplidas.">${meses.map((m, j) => `<text x="0" y="${j * 15 + 10}">${mes(m + "-01").slice(0, 3)}</text>` + Array.from({ length: M.dif(m + "-01", M.sumar(m + "-01", 32).slice(0, 7) + "-01") }, (_, i) => { const x = M.sumar(m + "-01", i), k = x >= d0 && x <= h ? M.hechas(S.dias[x]) : 0; return `<rect class="n${k}${x === h ? " hoy" : ""}" x="${28 + i * w}" y="${j * 15 + 2}" width="8" height="10" rx="1.500"/>`; }).join("")).join("")}</svg><p class="nota">Cada marca es un día. Brilla más cuantas más misiones cumples.</p>`;
}
/* ---------- Gráficas ---------- */
const G = { f: ["Flexiones", 0, D => M.reps(D), "flexiones", D => D.m.f], p: ["Pasos", 2, D => D.p ?? 0, "pasos", D => D.m.p], a: ["Actividad", 3, D => M.minAct(D), "minutos", D => D.m.a], l: ["Lectura", 5, D => D.l ?? 0, "", D => D.m.l], n: ["Nivel", 4] };
export let puntos = [];
function evolucion() {
  const h = hoy(), d0 = desde(), g = G[R.g], van = M.dif(d0, h) + 1, ini = R.todo ? d0 : van > 30 ? M.sumar(h, -29) : d0, dias = []; for (let f = ini; f <= h; f = M.sumar(f, 1)) dias.push(f);
  let bs; if (R.g === "n") { let xp = 0; const t = {}; for (const [f, D] of totales().ds) { xp += M.xpDia(D); t[f] = xp; } let u = 0; for (const f of Object.keys(t)) if (f < ini) u = t[f]; bs = dias.map(f => { u = t[f] ?? u; const q = M.nivel(u); return { f, v: q.n + q.xp / q.de, t: `Nivel ${q.n}` }; }); }
  else bs = dias.map(f => { const D = S.dias[f] ? dia(f) : null; return { f, v: D ? g[2](D) : 0, m: f === h || D ? g[4](dia(f)) : null }; });
  const sem = bs.length > 45; if (sem) { const o = []; for (let i = 0; i < bs.length; i += 7) { const x = bs.slice(i, i + 7), md = k => { const y = x.map(q => q[k]).filter(q => q != null); return y.length ? y.reduce((a, b) => a + b, 0) / y.length : null; }; o.push({ f: x[0].f, v: R.g === "n" ? x.at(-1).v : md("v"), m: md("m"), t: x.at(-1).t, s: 1 }); } bs = o; }
  const W = 330, H = 140, mx = Math.max(1, ...bs.map(b => Math.max(b.v, b.m ?? 0))) * 1.08, mn = R.g === "n" ? Math.max(0, Math.floor(Math.min(...bs.map(b => b.v)) - 1)) : 0, an = W / bs.length, y = v => H - (v - mn) / (mx - mn) * H, bw = Math.min(22, Math.max(2, an - 2));
  puntos = bs.map(b => `${b.s ? "Semana del " : ""}${fecha(b.f, 0)}: ${b.t ?? `${num(b.v)} ${R.g === "l" ? (S.conf.lecU === "min" ? "minutos" : "páginas") : g[3]}${b.s ? " de media" : ""}`}`);
  const eje = [mn + (mx - mn) / 1.08].map(v => `<path class="eje" d="M0 ${y(v)}H${W}M0 ${H}H${W}"/><text x="0" y="${y(v) - 4}">${num(v)}</text>`).join("");
  const dib = R.g === "n" ? `<path class="lin c4" d="M${bs.map((b, i) => `${(i * an + an / 2).toFixed(1)} ${y(b.v).toFixed(1)}`).join("L")}"/>` : bs.map((b, i) => b.v ? `<rect class="bar c${g[1]}" x="${(i * an + (an - bw) / 2).toFixed(1)}" y="${y(b.v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(H - y(b.v)).toFixed(1)}" rx="${Math.min(3, bw / 3)}"/>` : "").join("") + bs.map((b, i) => b.m ? `<path class="obj" d="M${(i * an).toFixed(1)} ${y(b.m).toFixed(1)}h${an.toFixed(1)}"/>` : "").join("");
  const vs = bs.map(b => b.v), res = R.g === "n" ? `Nivel ${totales().nivel}, ${num(totales().xp)} XP en total.` : `Media: ${num(vs.reduce((a, b) => a + b, 0) / vs.length)} al día. La línea fina es el objetivo.`;
  return `<div class="chips" role="group" aria-label="Qué ver">${Object.entries(G).map(([k, x]) => pulsa("verG", k, R.g === k, x[0])).join("")}</div>
  <svg class="graf" viewBox="0 -16 ${W} ${H + 34}" role="img" aria-label="${g[0]}. ${res}" data-g="${bs.length}">${eje}${dib}<text x="0" y="${H + 14}">${fecha(bs[0].f, 0)}</text>${bs.length > 1 ? `<text x="${W}" y="${H + 14}" text-anchor="end">${bs.at(-1).s ? fecha(h, 0) : "Hoy"}</text>` : ""}</svg><p class="nota" id="lectG" data-r="${esc(res)}">${res}</p>
  ${van > 30 ? `<div class="seg" role="group" aria-label="Periodo">${pulsa("verT", "", !R.todo, "30 días")}${pulsa("verT", "1", R.todo, "Todo el reto")}</div>` : ""}`;
}
/* ---------- Atributos, rangos y marcas ---------- */
function atributos() {
  const t = totales().at, xs = M.ATRIBUTOS, n = xs.length, mx = Math.max(40, Math.ceil(Math.max(...Object.values(t)) / 20) * 20), P = (i, r) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [150 + Math.cos(a) * r, 118 + Math.sin(a) * r]; }, pol = r => xs.map((_, i) => P(i, typeof r === "function" ? r(i) : r).map(x => x.toFixed(1)).join()).join(" ");
  return `<svg class="radar" viewBox="-34 0 368 236" role="img" aria-label="${xs.map(a => `${a[1]} ${t[a[0]]}`).join(", ")}">${[28, 56, 84].map(r => `<polygon class="eje" points="${pol(r)}"/>`).join("")}${xs.map((_, i) => { const [x, y] = P(i, 84); return `<path class="eje" d="M150 118 ${x.toFixed(1)} ${y.toFixed(1)}"/>`; }).join("")}<polygon class="val" points="${pol(i => 84 * t[xs[i][0]] / mx)}"/>${xs.map((a, i) => { const [x, y] = P(i, 98); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${Math.abs(x - 150) < 4 ? "middle" : x > 150 ? "start" : "end"}"><tspan class="v">${t[a[0]]}</tspan> ${a[1]}</text>`; }).join("")}</svg><dl class="defi">${xs.map(a => `<div><dt>${a[1]}</dt><dd>${a[2]}</dd></div>`).join("")}</dl><p class="nota">Son puntos de este sistema: reflejan lo que haces, no miden tu cuerpo. Las cifras medidas están en «Marcas reales».</p>`;
}
function rangos() {
  const t = totales(); return `<ol class="rangos">${RANGOS.map((r, i) => `<li class="${i < t.r ? "sup" : i === t.r ? "act" : ""}">${sigilo(i)}<span><b>${r.n}</b><span>${r.l}. Nivel ${r.d}</span></span>${btn("vision", i <= t.r ? "Ver" : "Vislumbrar", { v: i, c: "txt" })}</li>`).join("")}</ol>
  <h3>Historial de ascensos</h3>${t.asc.length ? `<ul class="asc">${[...t.asc].reverse().slice(0, 12).map(a => `<li><b>Nivel ${a.n}</b>${a.r !== null ? `<em>${RANGOS[a.r].n}</em>` : ""}<span>${fecha(a.f, 0)}</span></li>`).join("")}</ul>${t.asc.length > 12 ? `<p class="nota">Y ${t.asc.length - 12} anteriores.</p>` : ""}` : `<p class="nota">Aún no hay ninguno. Con un día completo subes al nivel 2.</p>`}`;
}
function marcas() {
  const t = totales(), por = {}; for (const [, D] of t.ds) for (const a of D.a ?? []) { const p = por[a.t] ??= [0, 0]; p[0]++; p[1] += a.m; }
  const f = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, q = flex(), u = S.pruebas.at(-1), p0 = S.pruebas[0];
  return `<dl class="marcas">${f("Flexiones acumuladas", num(t.reps))}${f("Mejor día de flexiones", num(t.mejorR))}${f("Objetivo y variante de hoy", `${dia().m.f}, ${VARIANTES[q.v].n.toLowerCase()}`)}${f("Máximo seguido, con buena técnica", u ? `${u.n}${S.pruebas.length > 1 ? ` (empezaste en ${p0.n})` : ""}` : `${S.conf.max}, sin medir`)}${f("Pasos acumulados", num(t.pasos))}${f("Mejor día de pasos", num(t.mejorP))}${f("Rutinas de estiramiento", num(t.estir))}${f("Tiempo de actividad", `${Math.floor(t.min / 60)} h ${t.min % 60} min`)}${Object.entries(por).sort((a, b) => b[1][0] - a[1][0]).map(([k, [n, m]]) => f(ACTIVIDADES.find(a => a[0] === k)[1], `${n} ${n === 1 ? "vez" : "veces"}, ${m} min`)).join("")}${f("Lectura", `${num(t.lec)} ${S.conf.lecU === "min" ? "min" : "páginas"}`)}${f("Libros terminados", num(S.libros.length))}</dl>${S.libros.length ? `<ul class="asc">${[...S.libros].reverse().slice(0, 8).map(b => `<li><b>${esc(b.n)}</b><span>${fecha(b.f, 0)}</span></li>`).join("")}</ul>` : ""}
  <form data-f="prueba" class="fila"><label class="cam"><span>Nueva prueba de máximo seguido</span><input id="prueba" inputmode="numeric" maxlength="3" placeholder="Una vez al mes basta" autocomplete="off"></label><button class="btn sec">Anotar</button></form><p class="nota">Sirve para repartir las series. No la hagas dos días seguidos ni con molestias.</p>`;
}
