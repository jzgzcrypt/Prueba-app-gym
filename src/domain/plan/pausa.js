/**
 * PAUSAS Y DIAS FESTIVOS.
 *
 * Hasta ahora en Semana solo se podia ANADIR una pausa: no habia forma de
 * quitarla, y un dia pasado en pausa seguia saliendo con X gris como fallo.
 *
 * Aqui viven las operaciones puras para pausar, quitar pausa y saber si un
 * dia concreto (por fecha ISO) esta en pausa y por que.
 */

export const MOTIVOS_PAUSA = ["Festivo", "Viaje", "Baja", "Descanso"];

/** Devuelve la pausa que cubre esa fecha ISO (`{ label }`), o null. */
export function pausaDeDia(pausedRanges, iso) {
  if (!Array.isArray(pausedRanges) || !iso) return null;
  const r = pausedRanges.find(x => Array.isArray(x?.days) && x.days.includes(iso));
  if (!r) return null;
  const raw = typeof r.label === "string" ? r.label.trim() : "";
  return { label: raw && !raw.startsWith("Pausa ·") ? raw : "Pausa" };
}

/** Quita `iso` de todos los rangos (descartando los que queden vacios). */
export function quitarPausaDia(pausedRanges, iso) {
  if (!Array.isArray(pausedRanges) || !iso) return pausedRanges || [];
  return pausedRanges
    .map(r => (Array.isArray(r?.days) ? { ...r, days: r.days.filter(d => d !== iso) } : r))
    .filter(r => !Array.isArray(r?.days) || r.days.length > 0);
}

/** Activa o desactiva la pausa para un dia concreto (ej. desde HOY). */
export function alternarPausaDia(pausedRanges, iso, motivo = "Festivo") {
  if (!iso) return pausedRanges || [];
  if (pausaDeDia(pausedRanges, iso)) return quitarPausaDia(pausedRanges, iso);
  const base = quitarPausaDia(pausedRanges, iso);
  return [...base, { days: [iso], label: motivo }];
}

/**
 * Guarda la seleccion de dias en pausa de una semana entera: permite
 * tanto pausar dias nuevos como quitar pausa a dias que ya la tenian.
 */
export function aplicarPausaSemana(pausedRanges, weekIsos, seleccionados, motivo = "Festivo") {
  const enSemana = new Set(weekIsos || []);
  const sinEstaSemana = (pausedRanges || [])
    .map(r => (Array.isArray(r?.days) ? { ...r, days: r.days.filter(d => !enSemana.has(d)) } : r))
    .filter(r => !Array.isArray(r?.days) || r.days.length > 0);
  const limpios = [...new Set(seleccionados || [])].filter(Boolean);
  if (!limpios.length) return sinEstaSemana;
  return [...sinEstaSemana, { days: limpios, label: motivo || "Pausa" }];
}
