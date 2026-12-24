/**
 * DIA DIFICIL / VERSION MINIMA.
 *
 * Para que la app sea una amiga y no una enemiga cuando la vida se tuerce:
 * poco tiempo, cero ganas, molestia o lluvia/no salir de casa. En vez de
 * "o la sesion entera o nada" (que acaba en el sofa), da una salida minima
 * de 10-15 minutos que mantiene la rutina viva sin culpa.
 *
 * Puro: sin React, se prueba sin navegador.
 */

export const MODOS_RESCATE = [
  { id: "energia", label: "Sin energía" },
  { id: "tiempo", label: "15 min" },
  { id: "molestia", label: "Molestia" },
  { id: "casa", label: "En casa" },
];

/**
 * Propone una version minima concreta segun el tipo de dia y lo que pasa hoy.
 * @param {{tipo?:string,titulo?:string}} day
 * @param {"energia"|"tiempo"|"molestia"|"casa"} modoId
 * @returns {{ id: string, label: string, titulo: string, dur: string, pasos: string[], nota: string }}
 */
export function rescatePara(day, modoId) {
  const tipo = (day && day.tipo) || "libre";
  const esRun = tipo === "run" || tipo === "test" || tipo === "objetivo";
  const esFuerza = tipo === "fuerza";

  if (modoId === "molestia") {
    return {
      id: "molestia",
      label: "Molestia",
      titulo: "Cuidar y mover sin dolor",
      dur: "10 min",
      pasos: [
        "Protocolo de cuello suave (sin forzar rango).",
        "Movilidad de cadera y hombro a ritmo lento.",
        "Paseo cómodo de 10 min solo si no molesta.",
      ],
      nota: "Versión mínima: molestia (10 min sin impacto)",
    };
  }

  if (modoId === "casa") {
    return {
      id: "casa",
      label: "En casa",
      titulo: "Circuito rápido en casa",
      dur: "12 min",
      pasos: [
        "3 vueltas sin prisa:",
        "10 sentadillas al aire · 8–12 flexiones · 12 remos con banda o mochila.",
        "2 min de movilidad de hombro y cuello al terminar.",
      ],
      nota: "Versión mínima: en casa (12 min)",
    };
  }

  if (modoId === "tiempo") {
    if (esRun) {
      return {
        id: "tiempo",
        label: "15 min",
        titulo: "Salir 15 min y volver",
        dur: "15 min",
        pasos: [
          "3 min caminando ligero para calentar.",
          "10 min trote suave, sin mirar el reloj.",
          "2 min andando para enfriar.",
        ],
        nota: "Versión mínima: 15 min de carrera suave",
      };
    }
    if (esFuerza) {
      return {
        id: "tiempo",
        label: "15 min",
        titulo: "2 ejercicios y listo",
        dur: "15 min",
        pasos: [
          "Elige el primer empuje y el primer tirón del día.",
          "2 series cada uno, dejando 2–3 reps en reserva.",
          "Recoge y a casa. Cuenta el día.",
        ],
        nota: "Versión mínima: fuerza exprés (15 min)",
      };
    }
    return {
      id: "tiempo",
      label: "15 min",
      titulo: "Paseo rápido 15 min",
      dur: "15 min",
      pasos: [
        "Zapatillas y 15 min de paseo rápido fuera de casa.",
        "Sin música si te despeja, o con lo que te guste.",
      ],
      nota: "Versión mínima: paseo 15 min",
    };
  }

  // energia (por defecto)
  if (esRun) {
    return {
      id: "energia",
      label: "Sin energía",
      titulo: "Ponte las zapatillas · 10 min",
      dur: "10 min",
      pasos: [
        "Solo sal 10 minutos a caminar rápido o trotar muy suave.",
        "Si a los 10 min quieres volver, vuelves. Hoy ya ganaste.",
      ],
      nota: "Versión mínima: sin energía (10 min fuera)",
    };
  }
  if (esFuerza) {
    return {
      id: "energia",
      label: "Sin energía",
      titulo: "Solo la primera serie",
      dur: "10 min",
      pasos: [
        "Haz 1 serie de calentamiento y 1 serie de un ejercicio fácil.",
        "Si te apetece seguir, sigue; si no, lo dejas aquí.",
      ],
      nota: "Versión mínima: sin energía (10 min fuerza)",
    };
  }
  return {
    id: "energia",
    label: "Sin energía",
    titulo: "Respirar y mover 10 min",
    dur: "10 min",
    pasos: [
      "Sal del sofá y da una vuelta a la manzana o haz movilidad 5 min.",
      "Un paso pequeño rompe el cero.",
    ],
    nota: "Versión mínima: sin energía (10 min)",
  };
}
