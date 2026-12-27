/* CONTENIDO. Es público: no escribas aquí datos médicos. */
export const MISIONES = [
  { k: "f", n: "Flexiones", ico: "f" }, { k: "e", n: "Estiramientos", ico: "e" }, { k: "p", n: "Movimiento", ico: "p" }, { k: "a", n: "Actividad", ico: "a" }, { k: "h", n: "Autocuidado", ico: "h" }, { k: "l", n: "Lectura", ico: "l" }
];
/* Cada rango es una etapa del ascenso, con su entorno en la escena. */
export const RANGOS = [
  { d: 1, n: "Despierto", l: "El abismo", x: "Una chispa ha abierto los ojos dentro de su crisálida." },
  { d: 8, n: "Forjado", l: "La fragua", x: "La crisálida se agrieta. Dentro ya hay forma." },
  { d: 18, n: "Templado", l: "La cumbre helada", x: "Los brazos se separan del cuerpo. La luz empieza a correr." },
  { d: 28, n: "Indómito", l: "La tormenta", x: "Se yergue y se abre. Ya no tiene grietas." },
  { d: 38, n: "Trascendido", l: "El mar de nubes", x: "Ha dejado de tocar el suelo." },
  { d: 50, n: "Ascendido", l: "El firmamento", x: "Luz entera. Y aun así, sigue subiendo." }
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
/* Tus rutinas de siempre, como guía opcional dentro de Actividad. */
export const RUTINAS = [
  ["Fuerza A, torso y cuádriceps", ["Remo con mancuerna, 4 × 10–12", "Press de hombros, 2 × 10–12", "Elevaciones laterales, 3 × 12–15", "Curl de bíceps, 2 × 10–12", "Isométrico de muslo, 3 × 20–30 s", "Elevación de pierna estirada, 2 × 10–12"]],
  ["Fuerza B, piernas y estabilidad", ["Peso muerto rumano, 3 × 10–12", "Puente de glúteos, 3 × 12–15", "Elevación lateral de pierna, 2 × 12–15", "Elevación de talones, 3 × 12–15", "Bird-dog, 2 × 8–10", "Plancha lateral con rodillas, 2 × 15–25 s"]],
  ["Fuerza C, cuerpo completo", ["Remo con mancuerna, 3 × 10–12", "Press de pecho en el suelo, 2 × 10–12", "Elevaciones laterales, 2 × 12–15", "Puente de glúteos, 2 × 12–15", "Dead bug, 2 × 8–10", "Elevación de talones, 2 × 12–15"]]
];
export const FRASES = ["Cada paso es una ascensión.", "No busques ser perfecto. Busca evolucionar.", "Hoy ya no eres quien empezó.", "Un paso más arriba.", "Lo que cumples, te construye.", "La montaña no se mueve. Tú sí."];

