/**
 * RECOMENDACION EN MODO MANTENIMIENTO ("Hoy me apetece entrenar").
 *
 * En dias limpios / mantenimiento no hay obligacion de entrenar. Pero si hoy
 * te apetece, mira lo ultimo que hiciste de verdad (ultima carrera, ultima
 * sesion de fuerza y su tipo empuje/tiron, tenis de ayer, molestias recientes)
 * y propone lo que tiene sentido hacer hoy sin pasarse.
 *
 * Si hay duda (p. ej. tanto correr como pesas encajan bien, o no sabemos
 * cuanto tiempo/ganas tienes hoy), devuelve preguntas de un toque para afinar.
 *
 * Puro: sin React, se prueba sin navegador.
 */

const MS_DIA = 86400000;
const diasEntre = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / MS_DIA);

const EJ_EMPUJE = [
  { grupo: "Hombro", nombre: "Elevaciones laterales polea muñequera cruzadas", series: "4x12-15 (última al fallo)" },
  { grupo: "Pecho", nombre: "Press inclinado con mancuernas", series: "3x10" },
  { grupo: "Espalda", nombre: "Face pull en polea", series: "2x15" },
  { grupo: "Pierna", nombre: "Elevacion de gemelo a una pierna", series: "3x15/lado" },
];

const EJ_TIRON = [
  { grupo: "Hombro", nombre: "Elevaciones laterales mancuerna", series: "4x12-15 (última al fallo)" },
  { grupo: "Espalda", nombre: "Remo unilateral en polea", series: "3x10" },
  { grupo: "Hombro", nombre: "Rotacion externa con banda", series: "2x15" },
  { grupo: "Cadera", nombre: "Clamshells con banda", series: "2x15" },
];

const EJ_EXPRES = [
  { grupo: "Hombro", nombre: "Elevaciones laterales mancuerna", series: "3x12-15" },
  { grupo: "Pecho", nombre: "Press inclinado con mancuernas", series: "2x10" },
  { grupo: "Espalda", nombre: "Remo unilateral en polea", series: "2x10" },
];

function sesionFuerza({ day, cat, durMin, ejercicios }) {
  const esEmpuje = cat === "empuje";
  return {
    ...day,
    tipo: "fuerza",
    cat: cat || "empuje",
    titulo: durMin <= 15 ? "Fuerza exprés" : esEmpuje ? "Hombro + empuje" : "Hombro + tirón",
    dur: durMin + " min",
    ejercicios,
  };
}

function sesionCorrer({ day, durMin, extra }) {
  return {
    ...day,
    tipo: "run",
    cat: "runZ2",
    titulo: "Suave " + durMin + " min",
    dur: durMin + " min",
    rpe: "3/10",
    what: durMin + " min suave continuo, pudiendo hablar con frases completas. " + (extra || "Modo mantenimiento: sin mirar el reloj."),
  };
}

/** Detecta molestia reciente (>=3 en los ultimos 5 dias). */
function detectarMolestia(painLog, iso) {
  const pl = painLog || {};
  const fechas = Object.keys(pl).filter(f => f <= iso && diasEntre(f, iso) <= 5).sort().reverse();
  for (const f of fechas) {
    const p = pl[f] || {};
    if ((p.rodilla || 0) >= 3) return { zona: "pierna", texto: "rodilla (" + p.rodilla + "/5 hace " + diasEntre(f, iso) + " d)" };
    if ((p.hombro || 0) >= 3 || (p.cuello || 0) >= 3) {
      const z = (p.hombro || 0) >= (p.cuello || 0) ? "hombro" : "cuello";
      return { zona: "superior", texto: z + " (" + p[z] + "/5 hace " + diasEntre(f, iso) + " d)" };
    }
  }
  return { zona: "ninguna", texto: null };
}

/**
 * Analiza lo ultimo registrado antes de `day.isoDate` y propone la sesion
 * de mantenimiento mas sensata, indicando si conviene preguntar algo.
 */
export function recomendarMantenimiento({
  day,
  dias = [],
  checked = {},
  gps = {},
  ritmoReal = {},
  workoutWeights = {},
  painLog = {},
  preferencia = "auto", // "auto" | "correr" | "fuerza"
  tiempo = 30,          // 15 | 30 | 45
  molestia = null,      // null (auto) | "ninguna" | "pierna" | "superior"
} = {}) {
  const iso = (day && day.isoDate) || "";
  const prev = dias.filter(d => d.isoDate < iso);

  const hizoRun = (d) => (d.tipo === "run" || d.tipo === "test" || d.tipo === "objetivo" || d.original?.tipo === "run")
    && (!!checked[d.isoDate] || !!(gps[d.isoDate] && gps[d.isoDate].m > 0) || !!String(ritmoReal[d.isoDate] || "").trim());
  const hizoFuerza = (d) => (d.tipo === "fuerza" || d.original?.tipo === "fuerza")
    && (!!checked[d.isoDate] || !!(workoutWeights[d.isoDate] && Object.keys(workoutWeights[d.isoDate]).length > 0));

  const ultRun = [...prev].reverse().find(hizoRun) || null;
  const ultFuerza = [...prev].reverse().find(hizoFuerza) || null;
  const diasSinRun = ultRun ? diasEntre(ultRun.isoDate, iso) : null;
  const diasSinFuerza = ultFuerza ? diasEntre(ultFuerza.isoDate, iso) : null;

  const molDetectada = detectarMolestia(painLog, iso);
  const molEfectiva = molestia || molDetectada.zona;
  const ayerTenis = day && day.dayIdx === 1;
  const min = Number(tiempo) || 30;

  // Que tipo de fuerza tocaria alternar respecto a la ultima hecha.
  const catUltFuerza = ultFuerza ? (ultFuerza.cat || ultFuerza.original?.cat) : null;
  const catSiguiente = catUltFuerza === "empuje" ? "tiron" : "empuje";

  // Eleccion automatica de modalidad cuando preferencia === "auto".
  let elegida = preferencia;
  let duda = false;
  if (elegida === "auto") {
    if (molEfectiva === "pierna") {
      elegida = "fuerza";
    } else if (molEfectiva === "superior") {
      elegida = "correr";
    } else if (diasSinRun === 1) {
      elegida = "fuerza";
    } else if (diasSinFuerza === 1) {
      elegida = "correr";
    } else {
      // Ambos descansados o sin registros recientes: hay duda razonable.
      duda = true;
      elegida = (diasSinRun == null || (diasSinFuerza != null && diasSinRun > diasSinFuerza)) ? "correr" : "fuerza";
    }
  }

  let propuesta;
  let motivo = "";

  if (elegida === "fuerza") {
    const ej = min <= 15 ? EJ_EXPRES : catSiguiente === "empuje" ? EJ_EMPUJE : EJ_TIRON;
    propuesta = sesionFuerza({ day, cat: catSiguiente, durMin: min <= 15 ? 15 : Math.min(min, 35), ejercicios: ej });
    if (molEfectiva === "pierna") {
      motivo = molDetectada.texto
        ? "Molestia en " + molDetectada.texto + ": mejor torso sin impacto."
        : "Con molestia de pierna, mejor torso suave sin impacto.";
    } else if (diasSinRun === 1) {
      motivo = "Corriste ayer: hoy encaja bien " + (catSiguiente === "empuje" ? "empuje + hombro" : "tirón + hombro") + ".";
    } else if (ultFuerza) {
      motivo = "Tu última fuerza fue hace " + diasSinFuerza + (diasSinFuerza === 1 ? " día" : " días")
        + " (" + (catUltFuerza === "empuje" ? "empuje" : "tirón") + "): hoy toca alternar.";
    } else {
      motivo = "Fuerza corta de mantenimiento para mantener tono y hombro sin fatigarte.";
    }
  } else {
    const durRun = min <= 15 ? 15 : min >= 45 ? 35 : 25;
    const extra = ayerTenis ? "Vienes del tenis: muy suave para soltar piernas." : undefined;
    propuesta = sesionCorrer({ day, durMin: durRun, extra });
    if (molEfectiva === "superior") {
      motivo = molDetectada.texto
        ? "Molestia en " + molDetectada.texto + ": mejor trote suave sin cargar tren superior."
        : "Con molestia arriba, mejor trote suave.";
    } else if (ayerTenis) {
      motivo = "Ayer hubo tenis: solo trote suave de " + durRun + " min para soltar.";
    } else if (diasSinRun != null && diasSinRun >= 7) {
      motivo = "Llevas " + diasSinRun + " días sin correr: rodaje suave corto, cero series.";
    } else if (diasSinRun != null) {
      motivo = "Última carrera hace " + diasSinRun + (diasSinRun === 1 ? " día" : " días") + ": rodaje suave de mantenimiento.";
    } else {
      motivo = "Salida suave de mantenimiento para mantener la chispa sin presión.";
    }
  }

  return {
    elegida,
    duda,
    molDetectada,
    molEfectiva,
    motivo,
    propuesta,
    contexto: { diasSinRun, diasSinFuerza, catSiguiente },
  };
}
