/**
 * MODO FACIL (PILOTO AUTOMATICO) PARA COMIDA.
 *
 * Para los dias sin empuje en los que abrir la nevera y cuadrar 2.100/2.500 kcal
 * da demasiada pereza. En vez de anillos y listas largas: un momento del dia,
 * 2-3 opciones de un toque y una unica meta simple (2 comidas ancla con proteina).
 *
 * Puro: sin React, se prueba sin navegador.
 */

export const MOMENTOS = [
  { id: "desayuno", label: "Desayuno" },
  { id: "comida", label: "Comida" },
  { id: "merienda", label: "Merienda" },
  { id: "cena", label: "Cena" },
];

export const OBJETIVO_ANCLAS = 2;
export const MIN_PROT_ANCLA = 20;

/** Opciones rapidas con alimentos habituales de casa (sin cocinar de mas). */
export const OPCIONES_PILOTO = {
  desayuno: [
    { id: "p-des-1", nombre: "Batido whey con plátano", kcal: 320, prot: 28, hc: 40, grasa: 4 },
    { id: "p-des-2", nombre: "2 tostadas de jamón + yogur proteico", kcal: 390, prot: 30, hc: 36, grasa: 12 },
  ],
  comida: [
    { id: "p-com-1", nombre: "Verdura + pollo + arroz o legumbre", kcal: 560, prot: 45, hc: 55, grasa: 16 },
    { id: "p-com-2", nombre: "Ensalada + pescado o huevos + pan", kcal: 520, prot: 38, hc: 40, grasa: 20 },
  ],
  merienda: [
    { id: "p-mer-1", nombre: "Queso batido con frutos rojos", kcal: 210, prot: 22, hc: 20, grasa: 2 },
    { id: "p-mer-2", nombre: "Yogur proteico con fruta", kcal: 200, prot: 18, hc: 24, grasa: 2 },
  ],
  cena: [
    { id: "p-cen-1", nombre: "Tortilla de huevos + verdura", kcal: 410, prot: 28, hc: 14, grasa: 26 },
    { id: "p-cen-2", nombre: "Pollo o salmón + verdura + boniato", kcal: 480, prot: 38, hc: 38, grasa: 18 },
    { id: "p-cen-3", nombre: "Queso batido + fruta + frutos secos", kcal: 350, prot: 26, hc: 30, grasa: 12 },
  ],
};

/** Que momento del dia toca segun la hora (0-23). */
export function momentoActual(hora) {
  const h = Number(hora);
  if (h < 12) return MOMENTOS[0];
  if (h < 16) return MOMENTOS[1];
  if (h < 20) return MOMENTOS[2];
  return MOMENTOS[3];
}

/** Opciones de piloto automatico para un momento (con soporte de ediciones propias). */
export function opcionesPara(momentoId, personalizadas) {
  const key = OPCIONES_PILOTO[momentoId] ? momentoId : "cena";
  if (personalizadas && Array.isArray(personalizadas[key])) return personalizadas[key];
  return OPCIONES_PILOTO[key];
}

/** Añade una opcion propia a un momento del piloto automatico. */
export function agregarOpcionPiloto(personalizadas, momentoId, { nombre, prot, kcal } = {}) {
  const limpio = String(nombre || "").trim();
  if (!limpio) return personalizadas || null;
  const key = OPCIONES_PILOTO[momentoId] ? momentoId : "cena";
  const actual = opcionesPara(key, personalizadas);
  const p = Number(prot);
  const protFinal = Number.isFinite(p) && p > 0 ? Math.round(p) : 28;
  const k = Number(kcal);
  const kcalFinal = Number.isFinite(k) && k > 0 ? Math.round(k) : 400;
  const nueva = {
    id: "p-" + key.slice(0, 3) + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    nombre: limpio,
    kcal: kcalFinal,
    prot: protFinal,
    hc: 30,
    grasa: 14,
  };
  return { ...(personalizadas || {}), [key]: [...actual, nueva] };
}

/** Quita una opcion de un momento del piloto automatico. */
export function quitarOpcionPiloto(personalizadas, momentoId, id) {
  const key = OPCIONES_PILOTO[momentoId] ? momentoId : "cena";
  const actual = opcionesPara(key, personalizadas);
  return { ...(personalizadas || {}), [key]: actual.filter(o => o.id !== id) };
}

/**
 * Cuantas comidas ancla (con proteina suficiente) llevas hoy.
 * @param {Array<{prot?:number}>} apuntes
 */
export function anclasHoy(apuntes) {
  const lista = Array.isArray(apuntes) ? apuntes : [];
  const hechas = lista.filter(a => Number(a?.prot) >= MIN_PROT_ANCLA).length;
  return { hechas, objetivo: OBJETIVO_ANCLAS, cumplido: hechas >= OBJETIVO_ANCLAS };
}

/** Los basicos que hacen que el piloto automatico funcione toda la semana. */
export const BASICOS_PILOTO = [
  { id: "huevos", nombre: "Huevos", cantidad: "1 docena" },
  { id: "pollo_salmon", nombre: "Pollo o salmón", cantidad: "4–5 raciones" },
  { id: "queso_batido", nombre: "Queso batido / yogur proteico", cantidad: "4–6 uds" },
  { id: "jamon", nombre: "Jamón serrano", cantidad: "1–2 sobres" },
  { id: "verdura", nombre: "Verdura de bolsa / microondas", cantidad: "4–5 bolsas" },
  { id: "fruta", nombre: "Plátanos y fruta / frutos rojos", cantidad: "para la semana" },
  { id: "pan_boniato", nombre: "Pan de molde y boniato o arroz vasito", cantidad: "1 pack" },
  { id: "whey_leche", nombre: "Whey y bebida de almendras", cantidad: "revisar" },
  { id: "frutos_secos", nombre: "Frutos secos naturales", cantidad: "1 bolsa" },
];

/** Clave semanal en compraMarcada para un basico del piloto automatico. */
export function claveBasico(lunesIso, id) {
  return (lunesIso || "") + ":piloto-" + id;
}

