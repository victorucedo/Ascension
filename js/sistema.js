/* SISTEMA: lo justo, en una sola hoja. Se aplica al momento. */
import * as E from "./estado.js";
import { S } from "./estado.js";
import * as M from "./motor.js";
import { A, V, btn, pulsa, paso, pon, dar } from "./comun.js";
import { $, icono, avisar, num, fecha } from "./util.js";
let app; const alojado = !!self.claude;
const PASOS = { max: [3, 100, 1, ""], pasos: [1000, 40000, 500, ""], act: [5, 120, 5, " min"], lec: [1, 200, 5, ""] };
const p = (k, t, x = "") => `<div class="fila"><span class="et">${t}${x ? `<small>${x}</small>` : ""}</span>${paso("conf", t, num(S.conf[k]) + PASOS[k][3], `${k}|-1`, `${k}|1`)}</div>`;
export function sistema() {
  pon($("#hoja"), `<div class="hoja-c"><div class="hoja-h"><h2>Sistema</h2>${btn("cierra", icono("x"), { c: "red", l: "Cerrar" })}</div>
  <section><h3>Objetivos</h3>${p("max", "Flexiones seguidas", "Las que te salen bien. Reparte las series")}${p("pasos", "Pasos")}${p("act", "Actividad mínima")}${p("lec", "Lectura")}<div class="seg" role="group" aria-label="Medir la lectura en">${pulsa("lecU", "min", S.conf.lecU === "min", "Minutos")}${pulsa("lecU", "pág", S.conf.lecU !== "min", "Páginas")}</div></section>
  <section><h3>Reto</h3><label class="cam"><span>Primer día</span><input id="ini" type="date" value="${S.ini}"></label>${btn("evolucion", "Ver hasta dónde llega tu ser", { c: "sec ancho" })}</section>
  <section><h3>Efectos</h3><div class="seg" role="group" aria-label="Efectos">${[["completos", "Completos"], ["suaves", "Suaves"], ["minimos", "Sin animación"]].map(([k, t]) => pulsa("efectos", k, S.conf.efectos === k, t)).join("")}</div><button type="button" class="fila sw" role="switch" aria-checked="${S.conf.sonido}" data-a="sonido"><span class="et">Sonido</span><i></i></button></section>
  <section><h3>Tus datos</h3>${alojado ? `<p class="nota">Esta es la vista previa. La copia de seguridad está en tu versión publicada.</p>` : `<p class="nota">Se guardan solo en este dispositivo. ${S.exp ? `Última copia: ${fecha(S.exp, 0)}.` : "Aún no has hecho ninguna copia."}</p><form data-f="copia"><label class="cam"><span>Contraseña de la copia, 8 caracteres o más</span><input id="clave" type="password" minlength="8" autocomplete="new-password"></label><div class="fila tres"><button class="btn pri" value="crear">Guardar copia</button><button class="btn sec" value="abrir">Recuperar copia</button></div><input id="archivo" type="file" accept=".json,application/json" hidden></form>`}${btn("borrar", "Borrar todo", { c: "txt mal" })}</section></div>`);
}
const listo = () => { E.guardar(); sistema(); app.pinta(); };
export function iniciar(x) { app = x; const d = $("#hoja"); d.addEventListener("click", e => { if (e.target === d) d.close(); });
  d.addEventListener("change", e => { const v = e.target.value; if (e.target.id === "ini" && M.esFecha(v)) { S.ini = v; if (S.empezado && v > E.hoy()) S.empezado = null; V.f = null; listo(); } if (e.target.id === "archivo") recuperar(e.target.files[0]); }); }
Object.assign(A, {
  sistema: () => { sistema(); const d = $("#hoja"); if (!d.open) d.showModal(); d.scrollTop = 0; }, cierra: () => $("#hoja").close(),
  conf: v => { const [k, s] = v.split("|"), [a, b, d] = PASOS[k]; let n = S.conf[k] + s * d; if (k === "lec" && S.conf.lec === 1 && s > 0) n = 5; S.conf[k] = Math.max(a, Math.min(b, n)); listo(); },
  sonido: () => { S.conf.sonido = !S.conf.sonido; listo(); }, efectos: k => { S.conf.efectos = k; app.efectos(); listo(); }, lecU: k => { S.conf.lecU = k; listo(); },
  evolucion: () => { $("#hoja").close(); app.evolucion(); },
  borrar: (v, el) => { if (!el.dataset.si) { el.dataset.si = 1; el.textContent = "Toca otra vez para borrarlo todo. No se puede deshacer"; return; } E.borrarTodo().then(() => location.reload()); }
});
export const FORM = {
  copia: async (f, b) => { const c = $("#clave").value; if (c.length < 8) return avisar("La contraseña necesita 8 caracteres o más"); if (b?.value === "abrir") return $("#archivo").click(); b.disabled = true; try { const t = await E.crearCopia(c); if (await dar(`ascension-${E.hoy()}.json`, t, "application/json")) { S.exp = E.hoy(); E.guardar(); avisar("Copia guardada. Sin la contraseña no se puede abrir"); } } finally { b.disabled = false; } sistema(); }
};
async function recuperar(f) { if (!f) return; try { const d = await E.abrirCopia(await f.text(), $("#clave").value), a = JSON.stringify(S); E.reemplazar(d); app.todo(); sistema(); avisar("Copia recuperada", () => { E.reemplazar(E.validar(JSON.parse(a))); app.todo(); sistema(); }); } catch (e) { avisar(e.message); } }
