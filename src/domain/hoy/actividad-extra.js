/**
 * ACTIVIDAD NO PLANIFICADA (EXTRA).
 *
 * Una pachanga, una caminata larga, bici o cualquier evento suelto fuera del
 * plan. No sustituye a una sesion del bloque ni altera las progresiones: se
 * registra aparte para que quede constancia en el dia y en la semana.
 *
 * Puro: sin React, se prueba sin navegador.
 */

export const INTENSIDADES = [
  { id: "suave", label: "Suave" },
  { id: "media", label: "Media" },
  { id: "intensa", label: "Intensa" },
];

/** Atajos de un toque para las actividades mas habituales. */
export const ACTIVIDADES_RAPIDAS = [
  { id: "caminata", nombre: "Caminata", min: 45, intensidad: "suave" },
  { id: "pachanga", nombre: "Pachanga", min: 60, intensidad: "intensa" },
  { id: "bici", nombre: "Bici", min: 45, intensidad: "media" },
  { id: "padel", nombre: "Pádel", min: 60, intensidad: "media" },
];

const INTENSIDAD_SET = new Set(INTENSIDADES.map(i => i.id));

/**
 * Normaliza y valida una actividad no planificada.
 * Devuelve null si el nombre esta vacio.
 */
export function crearActividad({ nombre, min = 30, intensidad = "media", id } = {}) {
  const limpio = String(nombre || "").trim();
  if (!limpio) return null;
  const nMin = Number(min);
  const minutos = Number.isFinite(nMin) && nMin > 0 ? Math.round(nMin) : 30;
  const nivel = INTENSIDAD_SET.has(intensidad) ? intensidad : "media";
  return {
    id: id || (Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6)),
    nombre: limpio,
    min: minutos,
    intensidad: nivel,
  };
}

/** Minutos totales de una lista de actividades extra. */
export function totalMinutosExtra(lista) {
  if (!Array.isArray(lista) || !lista.length) return 0;
  return lista.reduce((s, a) => s + (Number(a?.min) || 0), 0);
}

/** Texto corto para mostrar en el resumen del dia o de la fila. */
export function resumenActividades(lista) {
  if (!Array.isArray(lista) || !lista.length) return "";
  if (lista.length === 1) {
    const a = lista[0];
    return a.nombre + (a.min ? " · " + a.min + " min" : "");
  }
  const mins = totalMinutosExtra(lista);
  return lista.length + " actividades" + (mins ? " · " + mins + " min" : "");
}

/** Minutos extra acumulados en los dias indicados. */
export function minutosExtraSemana(actividadesExtra, dias) {
  if (!actividadesExtra || !Array.isArray(dias)) return 0;
  return dias.reduce((s, d) => s + totalMinutosExtra(actividadesExtra[d.isoDate]), 0);
}
