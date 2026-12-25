/**
 * MODO MANTENIMIENTO HASTA EL 4 DE ENERO.
 *
 * Del 25 de diciembre de 2026 al 3 de enero de 2027 el plan queda limpio
 * (salvo el tenis de los lunes) para quitar presion en fiestas y arrancar
 * el cambio real el lunes 4 de enero.
 *
 * Se aplica como capa encima del plan (igual que la prueba o el ajuste por
 * paron), asi que las pruebas del bloque no se rompen y lo pasado queda
 * intacto.
 *
 * Puro: sin React, se prueba sin navegador.
 */

export const VENTANA_MANTENIMIENTO = {
  desde: "2026-12-25",
  hasta: "2027-01-03",
};

/** ¿Esta fecha ISO cae en la ventana limpia de mantenimiento? */
export function enMantenimiento(iso) {
  if (!iso) return false;
  return iso >= VENTANA_MANTENIMIENTO.desde && iso <= VENTANA_MANTENIMIENTO.hasta;
}

/**
 * Deja limpio un dia de mantenimiento, conservando el tenis (`compromiso`).
 * Guarda el dia original en `original` por si hace falta consultarlo.
 */
export function diaEnMantenimiento(dia) {
  if (!dia || !enMantenimiento(dia.isoDate)) return dia;
  if (dia.tipo === "compromiso") return dia;
  return {
    ...dia,
    tipo: "libre",
    cat: "descanso",
    titulo: "Mantenimiento",
    dur: undefined,
    what: undefined,
    ejercicios: undefined,
    intervalos: undefined,
    esCalidad: undefined,
    prueba: undefined,
    vispera: undefined,
    pierna10: undefined,
    mantenimiento: true,
    original: dia,
  };
}
