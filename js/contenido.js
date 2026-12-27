/* CONTENIDO. Es público: no escribas aquí datos médicos. */
export const MISIONES = [
  { k: "f", n: "Flexiones", ico: "f" }, { k: "e", n: "Estiramientos", ico: "e" }, { k: "p", n: "Movimiento", ico: "p" }, { k: "a", n: "Actividad", ico: "a" }, { k: "h", n: "Autocuidado", ico: "h" }, { k: "l", n: "Lectura", ico: "l" }
];
/* Cada rango es una etapa del ascenso, con su entorno en la escena. */
export const RANGOS = [
  { d: 1, n: "Despierto", l: "El abismo", x: "Has abierto los ojos. Todo queda por encima." },
  { d: 8, n: "Forjado", l: "La fragua", x: "El calor ya no te detiene. Te da forma." },
  { d: 18, n: "Templado", l: "La cumbre helada", x: "Lo que antes costaba, ahora te sostiene." },
  { d: 28, n: "Indómito", l: "La tormenta", x: "No esperas a que amaine. Avanzas." },
  { d: 38, n: "Trascendido", l: "El mar de nubes", x: "El abismo queda tan abajo que ya no se ve." },
  { d: 50, n: "Ascendido", l: "El firmamento", x: "No has llegado a la cima. Te has convertido en alguien que sube." }
];
/* Al llegar al techo de repeticiones no se acumulan más: cambia la variante y se vuelve a empezar. */
export const VARIANTES = [
  { n: "Clásica", x: "Manos algo más abiertas que los hombros y cuerpo en línea recta. Baja el pecho con control y empuja hasta estirar los brazos." },
  { n: "Bajada lenta", x: "La misma flexión, bajando en tres segundos. Sube a ritmo normal." },
  { n: "Con pausa", x: "Baja en dos segundos y mantén uno abajo, sin apoyar el pecho. Sube sin impulso." },
  { n: "Manos juntas", x: "Manos a la anchura de los hombros y codos pegados al cuerpo. Trabaja más el tríceps." },
  { n: "Pies elevados", x: "Pies sobre un escalón bajo y firme. Mantén el abdomen apretado para que la espalda no se hunda." }
];
export const TECNICA = ["Hombros, cadera y talones en línea.", "Codos a unos 45 grados del cuerpo, no en cruz.", "Termina cada serie pudiendo hacer dos o tres más.", "Si algo duele, para. Si persiste, consúltalo con un profesional."];
export const ACTIVIDADES = [["fuerza", "Fuerza"], ["natacion", "Natación"], ["bici", "Bicicleta"], ["caminar", "Caminar"], ["movilidad", "Movilidad"], ["otra", "Otra"]];
export const INTENSIDAD = [["ligera", "Ligera", "Podrías hablar sin parar"], ["moderada", "Moderada", "Hablas a frases cortas"], ["intensa", "Intensa", "Casi no puedes hablar"]];
export const HIGIENE = [{ id: "bucal", n: "Higiene bucal", ob: 1 }, { id: "ducha", n: "Ducha o higiene corporal", ob: 1 }, { id: "facial", n: "Cuidado facial", ob: 1 }, { id: "manana", n: "Rutina de mañana", ob: 0 }, { id: "noche", n: "Rutina de noche", ob: 0 }];
/* Tus rutinas de siempre, como guía opcional dentro de Actividad. */
export const RUTINAS = [
  ["Fuerza A, torso y cuádriceps", ["Remo con mancuerna, 4 × 10–12", "Press de hombros, 2 × 10–12", "Elevaciones laterales, 3 × 12–15", "Curl de bíceps, 2 × 10–12", "Isométrico de muslo, 3 × 20–30 s", "Elevación de pierna estirada, 2 × 10–12"]],
  ["Fuerza B, piernas y estabilidad", ["Peso muerto rumano, 3 × 10–12", "Puente de glúteos, 3 × 12–15", "Elevación lateral de pierna, 2 × 12–15", "Elevación de talones, 3 × 12–15", "Bird-dog, 2 × 8–10", "Plancha lateral con rodillas, 2 × 15–25 s"]],
  ["Fuerza C, cuerpo completo", ["Remo con mancuerna, 3 × 10–12", "Press de pecho en el suelo, 2 × 10–12", "Elevaciones laterales, 2 × 12–15", "Puente de glúteos, 2 × 12–15", "Dead bug, 2 × 8–10", "Elevación de talones, 2 × 12–15"]]
];
export const FRASES = ["Cada paso es una ascensión.", "No busques ser perfecto. Busca evolucionar.", "Hoy ya no eres quien empezó.", "Un paso más arriba.", "Lo que cumples, te construye.", "La montaña no se mueve. Tú sí."];

/* ---------- Estiramientos: catálogo con figura ---------- */
const P = p => p.map(q => q.join()).join(" "), l = (...p) => `<polyline points="${P(p)}"/>`, t = (...p) => `<polyline class="tr" points="${P(p)}"/>`, f = (...p) => `<polyline class="fo" points="${P(p)}"/>`, c = (x, y) => `<circle class="ca" cx="${x}" cy="${y}" r="8"/>`, o = d => `<path class="ap" d="${d}"/>`;
const fig = (fin, ini = "", ap = "") => `<svg class="figura" viewBox="0 0 200 118" aria-hidden="true"><path class="su" d="M12 110h176"/>${ap}<g class="in">${ini}</g><g class="fi">${fin}</g></svg>`;
const pies = l([100, 74], [93, 90], [91, 106]) + l([100, 74], [107, 90], [109, 106]);
export const ESTIRAMIENTOS = {
  cuello: { n: "Cuello", s: 25, lado: 1, x: "Lleva la oreja hacia el hombro y ayuda con la mano, sin tirar.", fig: fig(c(109, 23) + t([100, 43], [100, 73]) + pies + l([91, 44], [84, 60], [86, 74]) + f([109, 44], [128, 32], [116, 16]), `<circle class="ca" cx="100" cy="21" r="8"/>`) },
  pecho: { n: "Pecho en la pared", s: 30, lado: 1, x: "Antebrazo en la pared, codo a la altura del hombro. Gira el cuerpo hacia el lado contrario.", fig: fig(c(106, 21) + t([102, 41], [98, 72]) + l([98, 72], [88, 88], [82, 106]) + l([98, 72], [108, 88], [112, 106]) + f([102, 45], [122, 45], [122, 24]), "", o("M127 6v103")) },
  dorsal: { n: "Espalda en la mesa", s: 40, x: "Manos en una mesa firme y cadera atrás. Deja caer el pecho con la espalda larga.", fig: fig(c(72, 66) + t([84, 58], [128, 58]) + l([128, 58], [131, 82], [128, 106]) + f([84, 57], [64, 54], [44, 53]), "", o("M16 57h36M22 57v52M46 57v52")) },
  costado: { n: "Costado", s: 25, lado: 1, x: "Sube un brazo e inclínate hacia el lado contrario, sin echarte adelante.", fig: fig(c(88, 27) + t([95, 46], [100, 74]) + pies + f([101, 45], [92, 22], [70, 8]) + l([90, 47], [82, 62], [92, 72]), l([100, 42], [100, 74])) },
  rotacion: { n: "Apertura de espalda", s: 30, lado: 1, x: "Tumbado de lado, rodillas juntas en el suelo. Abre el brazo de arriba y síguelo con la mirada.", fig: fig(c(52, 96) + t([68, 101], [112, 102]) + l([112, 102], [136, 90], [152, 104]) + f([72, 98], [58, 78], [38, 66]), l([72, 98], [92, 90], [114, 88]), o("M40 64A46 46 0 0 1 110 84")) },
  isquios: { n: "Parte trasera del muslo", s: 30, lado: 1, x: "Boca arriba, sube una pierna con una toalla tras el pie. Llega hasta notar tensión, nunca dolor.", fig: fig(c(40, 98) + t([56, 103], [100, 103]) + l([100, 103], [138, 105], [172, 106]) + l([60, 101], [82, 88], [104, 76]) + f([100, 103], [112, 70], [120, 36]), "", o("M104 76 120 36")) },
  gluteo: { n: "Glúteo", s: 30, lado: 1, x: "Boca arriba, cruza un tobillo sobre el muslo contrario y deja que la rodilla se abra.", fig: fig(c(40, 98) + t([56, 103], [100, 103]) + l([100, 103], [124, 74], [144, 105]) + f([100, 103], [138, 78], [116, 82]) + l([60, 101], [76, 92], [92, 90])) },
  giro: { n: "Rodillas de lado a lado", s: 40, x: "Boca arriba, lleva las rodillas juntas a un lado y al otro, despacio.", fig: fig(c(40, 98) + t([56, 103], [100, 103]) + f([100, 103], [130, 90], [148, 105]) + l([62, 103], [76, 106], [92, 106]), l([100, 103], [122, 74], [142, 104])) },
  cadera: { n: "Parte delantera de la cadera", s: 30, lado: 1, x: "De pie, un paso atrás corto. Aprieta el glúteo de esa pierna y lleva la cadera adelante.", fig: fig(c(98, 19) + t([98, 39], [101, 69]) + l([101, 69], [86, 86], [84, 106]) + f([101, 69], [120, 87], [138, 106]) + l([98, 43], [114, 55], [103, 66])) },
  gemelo: { n: "Gemelo", s: 30, lado: 1, x: "Manos en la pared y una pierna atrás, con el talón pegado al suelo.", fig: fig(c(74, 31) + t([82, 48], [102, 73]) + l([102, 73], [90, 88], [86, 106]) + l([82, 50], [66, 47], [50, 45]) + f([102, 73], [124, 90], [146, 106]), "", o("M45 8v101")) },
  munecas: { n: "Muñecas", s: 25, lado: 1, x: "Brazo estirado, palma al frente. Con la otra mano, lleva los dedos hacia ti con suavidad.", fig: fig(c(80, 21) + t([80, 41], [80, 72]) + l([80, 72], [74, 90], [72, 106]) + l([80, 72], [87, 90], [90, 106]) + f([80, 45], [106, 46], [130, 46], [130, 32]) + l([80, 47], [102, 58], [126, 40])) },
  calma: { n: "Respirar tumbado", s: 60, x: "Piernas sobre una silla. Inhala cuatro segundos y suelta en seis.", fig: fig(c(40, 98) + t([56, 103], [104, 103]) + f([104, 103], [108, 68], [150, 68]) + l([60, 102], [74, 94], [86, 100]), "", o("M104 73h54M110 73v36M152 73v36M156 73V40")) }
};
export const ESTIR_BASE = ["cuello", "pecho", "dorsal", "rotacion", "isquios", "gluteo", "cadera", "gemelo"];
