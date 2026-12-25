/**
 * MANDALA CHART (2027) PARA ORIENTAR AL COACH.
 *
 * Va de fuera hacia dentro:
 *   8 acciones que dependen de ti  -->  1 clave  -->  Objetivo central (2027)
 *
 * No vive en HOY (HOY es ejecutar sin pensar). Vive en Progreso para que tu y
 * el coach veais en 5 segundos el objetivo principal, como va cada una de las
 * 4 claves ("vas bien" / "ojo" / "sin dato") y que 8 palancas alimentan cada
 * clave.
 *
 * Puro: sin React, se prueba sin navegador.
 */

export const CLAVES_MANDALA = [
  {
    id: "7k",
    titulo: "Cardio · 7K",
    meta: "7 km a 4:45/km",
    acciones: [
      "3 carreras/sem",
      "Martes suave",
      "Jueves calidad",
      "Domingo tirada",
      "Versión mínima si hoy no",
      "Test 5 km decide fecha",
      "Festivo sin culpa",
      "Apuntar ritmo",
    ],
  },
  {
    id: "hombro",
    titulo: "Físico · Hombro",
    meta: "Frecuencia 2 y estética",
    acciones: [
      "2 días fuerza/sem",
      "Laterales cada sesión",
      "Última a 1 del fallo",
      "Apuntar kg y reps",
      "Progresión doble",
      "Bíceps y tríceps",
      "Pierna sin cargar",
      "15 min si voy justo",
    ],
  },
  {
    id: "panza",
    titulo: "Panza · Comida",
    meta: "Déficit suave + proteína",
    acciones: [
      "Anclas 2/2 al día",
      "Modo fácil si sin empuje",
      "9 básicos en casa",
      "Cantina: medio plato verde",
      "Proteína protegida",
      "Pesarse al levantarse",
      "Cintura cada 2 sem",
      "Sin compensar fiestas",
    ],
  },
  {
    id: "cuello",
    titulo: "Cuello · Salud",
    meta: "Protocolo diario sin dolor",
    acciones: [
      "Mañana: dientes",
      "Tarde: ducha",
      "Noche: acostarte",
      "Face pull y rotación",
      "Sin fallo si carga cuello",
      "Apuntar molestia ≥ 3",
      "Cambiar si duele",
      "Dormir 7–8 h",
    ],
  },
];

const ETIQUETA_TONO = {
  bien: "Vas bien",
  ojo: "Ojo",
  gris: "Sin dato",
};

/**
 * Construye el Mandala Chart combinando las 4 claves y sus 8 acciones con los
 * datos reales que calcula `parteDelCoach`.
 * @param {{ parte?: object, objetivo?: string }} [p]
 */
export function construirMandala({ parte, objetivo } = {}) {
  const objs = (parte && parte.objetivos) || [];
  const porId = Object.fromEntries(objs.map(o => [o.id, o]));
  const veredicto = (parte && parte.veredicto) || { texto: "Sin datos aún.", tono: "neutro" };
  const pct = parte && parte.constancia ? parte.constancia.pct : null;

  const claves = CLAVES_MANDALA.map(c => {
    const real = porId[c.id] || {};
    const tono = real.tono || "gris";
    return {
      ...c,
      valor: real.valor || null,
      tendencia: real.tendencia || real.accion || "",
      tono,
      estado: ETIQUETA_TONO[tono] || "Sin dato",
    };
  });

  return {
    centro: {
      titulo: objetivo || "2027 · 7K y disciplina",
      veredicto: veredicto.texto,
      tono: veredicto.tono || "neutro",
      pct,
    },
    claves,
  };
}
