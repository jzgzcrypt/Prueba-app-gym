"use client";

import { useState, useEffect, useRef } from "react";
import { C, R, SP, TAP_MIN, A } from "@/design/tokens";
import { storage, CLAVE_DATOS, VERSION_ESQUEMA, migrar } from "@/lib/storage";
import { cuantoHayEn, limpiarDia } from "@/lib/estado/limpiar-dia";
import { FECHA_INICIO, FLAT_DAYS, WEEKS, claveDia, conBloqueEnCurso, findTodayIndex, todayLocalIso } from "@/domain/plan/calendario";
import { getCuelloEj } from "@/domain/salud/cuello";
import { OBJETIVO_MACROS, comidaDelDia } from "@/domain/nutricion/dias";
import { getMovilidadDelDia } from "@/domain/salud/movilidad";
import { CoachScreen } from "@/features/coach/CoachScreen";
import { EjerciciosScreen } from "@/features/ejercicios/EjerciciosScreen";
import { MagiaCatalogoScreen } from "@/features/habilidades/MagiaCatalogoScreen";
import { dominar, responder } from "@/domain/habilidades/repaso";
import { FUERA_POR_DEFECTO } from "@/domain/nutricion/compra";
import { HoyScreen } from "@/features/hoy/HoyScreen";
import { NutricionScreen } from "@/features/nutricion/NutricionScreen";
import { IconoNav } from "@/features/ui/iconos-nav";
import { OnboardingScreen } from "@/features/onboarding/OnboardingScreen";
import { ProgresoScreen } from "@/features/progreso/ProgresoScreen";
import { SemanaScreen } from "@/features/semana/SemanaScreen";
import { WorkoutMode } from "@/features/workout/WorkoutMode";
import { CierreSesion } from "@/features/workout/CierreSesion";
import { copiaPendiente } from "@/domain/progreso/libreta";
import { ultimaVez } from "@/domain/fuerza/registro";
import { informeMensual, informePendiente } from "@/domain/progreso/informe";
import { InformeScreen } from "@/features/informe/InformeScreen";
import { ritmoDelDia } from "@/domain/running/adaptar";
import { diaAjustado, estadoCarga } from "@/domain/plan/ajuste";
import { diaEnMantenimiento } from "@/domain/plan/mantenimiento";
import { ritmoEsperado } from "@/domain/running/esperado";
import { textoParaLibreta } from "@/domain/running/gps";
import { ajustePorPeso, objetivosConAjuste, tendenciaPeso } from "@/domain/nutricion/adaptativo";
import { habitualesIniciales } from "@/domain/nutricion/recomendar";
import { suaveHabitual } from "@/domain/running/objetivo";
import { diaEnPrueba, diasCumplidos, lunesDe, pruebaDe } from "@/domain/hoy/prueba";
import { Avanzo } from "@/features/hoy/AhoraYAvance";
import { parteDelCoach } from "@/domain/progreso/parte";
import { aplicarCuadre, cuadreSemana, textoCuadre } from "@/domain/nutricion/cuadre-semana";
import { semanaNutricion } from "@/domain/nutricion/pegar-ia";
import { simplificar, sinSimplificar } from "@/domain/running/ruta";
import { resumenSemana, semanasCumplidas } from "@/domain/progreso/resumen";

/** Descarga la copia como archivo. Devuelve "descargada". */
function descargar(texto, nombre, hecha) {
  const url = URL.createObjectURL(new Blob([texto], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = nombre + ".json";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  hecha();
  return "descargada";
}

export default function App() {
  const todayIdx = findTodayIndex();
  const [flatIdx, setFlatIdx] = useState(todayIdx);
  const [screen, setScreen] = useState("hoy");
  const [weekIdx, setWeekIdx] = useState(FLAT_DAYS[todayIdx].weekIdx);
  // Si la app se queda abierta pasada la medianoche, "Hoy" pasa al dia nuevo
  // (antes seguia mostrando el de ayer hasta cerrarla).
  const hoyRef = useRef(todayIdx);
  const [, setHoyTic] = useState(0);
  useEffect(() => {
    const mirar = () => {
      const n = findTodayIndex();
      if (n === hoyRef.current) return;
      // Dia nuevo: se guarda y se recarga, para que el plan se recalcule con
      // lo hecho (que semana toca y donde cae el 7K).
      guardarYa();
      window.location.reload();
    };
    const t = setInterval(mirar, 60000);
    document.addEventListener("visibilitychange", mirar);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", mirar); };
  }, []);
  const [checked, setChecked] = useState({});
  const [cuelloChecks, setCuelloChecks] = useState({});
  const [notes, setNotes] = useState({});
  const [noteInput, setNoteInput] = useState({});
  const [editingNote, setEditingNote] = useState({});
  const [catalogoSelected, setCatalogoSelected] = useState(null);
  const [youtubeLinks, setYoutubeLinks] = useState({});
  const [customExercises, setCustomExercises] = useState({}); // { id: {nombre, grupo, pasos, sensacion, errores} }
  const [painLog, setPainLog] = useState({}); // { dayKey: { cuello: 1-5, hombro: 1-5, rodilla: 1-5 } }
  const [flaggedExercises, setFlaggedExercises] = useState({}); // { nombreEjercicio: "nota de por que molesta" }
  const [pausedRanges, setPausedRanges] = useState([]); // [{ from: dayKey, to: dayKey, label }]
  const [workoutProgress, setWorkoutProgress] = useState({});
  const [magiaProgress, setMagiaProgress] = useState({}); // { truco_id: true } - historico, anterior al repaso espaciado
  // El repaso espaciado de la magia: por truco, en que escalon esta y cuando
  // vuelve. { truco_id: { escalon, proximo, ultimo, aciertos, fallos } }
  const [magiaRepaso, setMagiaRepaso] = useState({});
  // Se conserva en cada guardado: si no, el primer autoguardado despues del
  // onboarding se llevaba la marca por delante.
  const [onboardingVisto, setOnboardingVisto] = useState(false);
  const [magiaLog, setMagiaLog] = useState({}); // { dayKey: true } - dias que has practicado magia
  const [guerreroLog, setGuerreroLog] = useState({}); // { dayKey: true } - dias que has practicado guerrero
  const [workoutWeights, setWorkoutWeights] = useState({}); // { dayKey: { exerciseIdx: { serieIdx: "20" } } }
  // Reps de cada serie, con la misma forma que los pesos. Es un campo nuevo:
  // los dias guardados antes no lo tienen y se leen como "reps sin apuntar".
  const [workoutReps, setWorkoutReps] = useState({}); // { dayKey: { exerciseIdx: { serieIdx: 12 } } }
  const [activeWorkout, setActiveWorkout] = useState(null);
  // La pagina de la libreta que sale al terminar una sesion: la clave del dia.
  const [cierre, setCierre] = useState(null);
  // El informe mensual abierto: "2026-10", o null.
  const [informeMes, setInformeMes] = useState(null);
  const [medidas, setMedidas] = useState([]); // [{fecha, peso, cintura, cadera}]
  const [ritmoReal, setRitmoReal] = useState({}); // { dayKey: "5:12/km" }
  const [gps, setGps] = useState({}); // { dayKey: { m, seg, series: [s/km] } } - lo que midio el GPS
  const [pesosDiarios, setPesosDiarios] = useState({}); // { iso: kg } - el peso de cada mañana
  const [ritmoTramos, setRitmoTramos] = useState({}); // { dayKey: "6:00" } - ritmo en los tramos corriendo (fase correr/caminar)
  const [sensaciones, setSensaciones] = useState({}); // { dayKey: "texto" } - como te sentiste en la sesion
  const [ritmoInput, setRitmoInput] = useState({});
  const [editingRitmo, setEditingRitmo] = useState({});
  const [postponed, setPostponed] = useState({}); // { dayKey: {destino, titulo} }
  const [phaseAdjustNote, setPhaseAdjustNote] = useState(""); // nota libre sobre desviacion de fases/calendario
  const [currentWeekOverride, setCurrentWeekOverride] = useState(null); // numero de semana manual, o null = automatico por fecha
  const [weeklyLog, setWeeklyLog] = useState({}); // { weekN: "texto de la bitacora" }
  // Lo que has comido, por dia. Cada apunte es {origen, id, gramos|racion}:
  // "casa" lleva gramos, "cantina" lleva racion, "rapida" no lleva nada porque
  // ya es una comida entera. Ver src/domain/nutricion/iifym.js.
  const [comidasLog, setComidasLog] = useState({}); // { dayKey: [apunte] }
  const [comidasHabituales, setComidasHabituales] = useState(null);
  const [pruebaSemana, setPruebaSemana] = useState(undefined); // la prueba de 2 semanas; undefined = la de por defecto, null = quitada
  const [noHechas, setNoHechas] = useState({}); // { iso: [id] } lo de "Ahora toca" que dijiste que no hiciste
  // A que hora sales a correr el martes, el jueves y el domingo (domain/hoy/cita.js). null: sin elegir.
  const [horasCarrera, setHorasCarrera] = useState(null);
  // Actividades no planificadas (pachanga, caminata, bici, etc.): { dayKey: [{ id, nombre, min, intensidad }] }
  const [actividadesExtra, setActividadesExtra] = useState({});
  // Modo facil de Comida (piloto automatico sin anillos ni kcal).
  const [comidaFacil, setComidaFacil] = useState(false);
  // Opciones editadas por el usuario en el Modo facil ({ desayuno, comida, merienda, cena }). null = por defecto.
  const [pilotoOpciones, setPilotoOpciones] = useState(null);
  const [semanaSentir, setSemanaSentir] = useState({}); // { lunesIso: { nota 1-5, frase } } // [{id,nombre,kcal,prot,hc,grasa}]; null = las del menu de casa
  // Los cambios de alimento sobre el menu del dia: "hoy no hay salmon, hay
  // merluza". { dayKey: { "cena:salmon": "merluza" } }
  const [cambiosMenu, setCambiosMenu] = useState({});
  // Tu dieta, editada por ti. Es por tipo de dia, no por fecha: si quitas el
  // desayuno, lo quitas de todos los dias de COMER.
  // { comer: { desayuno: [{id,g}] | null }, recortar: {...} }
  const [menuEditado, setMenuEditado] = useState({});
  // Lo ya tachado de la compra, por semana: { "2026-09-21:pollo": true }. Va
  // por semana a proposito — el lunes la lista vuelve a estar entera.
  const [compraMarcada, setCompraMarcada] = useState({});
  // Que comidas haces fuera de casa, por dia de la semana (0 = lunes). No
  // entran en la compra, pero SI cuentan para los macros del dia.
  const [comidasFuera, setComidasFuera] = useState(FUERA_POR_DEFECTO);
  // El historial arranca con el bloque en curso, con sus fechas sacadas del
  // calendario: si se mueve FECHA_INICIO, el historial se mueve con el.
  const [bloquesHistorial, setBloquesHistorialCrudo] = useState(() => conBloqueEnCurso([])); // historial de bloques de entrenamiento encadenados
  // Lo cargado o importado siempre lleva el bloque en curso (ver conBloqueEnCurso).
  const setBloquesHistorial = (v) => setBloquesHistorialCrudo(p => conBloqueEnCurso(typeof v === "function" ? v(p) : v));
  // Fecha del ultimo backup descargado. Sin esto no hay forma de saber cuanto
  // hace que los datos no salen del dispositivo, que es el unico riesgo
  // irreversible que tiene hoy la app.
  const [ultimoBackup, setUltimoBackup] = useState(null); // "YYYY-MM-DD" | null
  // Hora del ultimo guardado confirmado, para poder enseñarla y no tener que
  // fiarse de que "se habra guardado".
  const [ultimoGuardado, setUltimoGuardado] = useState(null);
  // Fase del cuello fijada a mano (lo que diga el fisio). null = automatica.
  const [cuelloFaseManual, setCuelloFaseManual] = useState(null);
  const [expandedBlock, setExpandedBlock] = useState("main"); // que bloque esta abierto en HoyScreen

  // ─── Sistema global de deshacer (Undo) ─────────────────────────────────────
  const [undoStack, setUndoStack] = useState(null); // { label, restore: () => void } | null
  const undoTimerRef = useRef(null);

  const pushUndo = (label, restore) => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoStack({ label, restore });
    undoTimerRef.current = setTimeout(() => setUndoStack(null), 6000);
  };
  const runUndo = () => {
    if (undoStack) undoStack.restore();
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoStack(null);
  };

  // ─── Persistencia real entre sesiones (capa @/lib/storage) ────────────────
  // La app no sabe DONDE se guarda. Habla con el adaptador y con migrar().
  const [storageReady, setStorageReady] = useState(false);
  const [storageStatus, setStorageStatus] = useState(null); // null | "ok" | "error"
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Todos los datos del usuario, con su valor de partida. Cargar e importar
  // pasan por aqui: asi ninguno se queda fuera de uno de los dos.
  const CAMPOS = [
    ["checked", setChecked, {}], ["cuelloChecks", setCuelloChecks, {}], ["notes", setNotes, {}],
    ["youtubeLinks", setYoutubeLinks, {}], ["customExercises", setCustomExercises, {}], ["painLog", setPainLog, {}],
    ["flaggedExercises", setFlaggedExercises, {}], ["pausedRanges", setPausedRanges, []], ["workoutProgress", setWorkoutProgress, {}],
    ["magiaProgress", setMagiaProgress, {}], ["magiaRepaso", setMagiaRepaso, {}], ["magiaLog", setMagiaLog, {}],
    ["guerreroLog", setGuerreroLog, {}], ["workoutWeights", setWorkoutWeights, {}], ["workoutReps", setWorkoutReps, {}],
    ["medidas", setMedidas, []], ["ritmoReal", setRitmoReal, {}], ["ritmoTramos", setRitmoTramos, {}], ["gps", setGps, {}],
    ["pesosDiarios", setPesosDiarios, {}], ["sensaciones", setSensaciones, {}], ["postponed", setPostponed, {}],
    ["phaseAdjustNote", setPhaseAdjustNote, ""], ["currentWeekOverride", setCurrentWeekOverride, null], ["weeklyLog", setWeeklyLog, {}],
    ["comidasLog", setComidasLog, {}], ["comidasHabituales", setComidasHabituales, null], ["pruebaSemana", setPruebaSemana, undefined],
    ["semanaSentir", setSemanaSentir, {}], ["noHechas", setNoHechas, {}], ["cambiosMenu", setCambiosMenu, {}],
    ["menuEditado", setMenuEditado, {}], ["compraMarcada", setCompraMarcada, {}], ["comidasFuera", setComidasFuera, FUERA_POR_DEFECTO],
    ["bloquesHistorial", setBloquesHistorial, null], ["ultimoBackup", setUltimoBackup, null], ["cuelloFaseManual", setCuelloFaseManual, null],
    ["horasCarrera", setHorasCarrera, null], ["actividadesExtra", setActividadesExtra, {}], ["comidaFacil", setComidaFacil, false], ["pilotoOpciones", setPilotoOpciones, null],
  ];
  /** Pone los datos en la app. `reemplazar`: lo que no venga vuelve a su valor de partida (importar una copia). */
  const aplicarDatos = (d, reemplazar) => {
    // null es un valor valido donde el de partida tambien puede serlo (o, en
    // la prueba de 2 semanas, "quitada"); en el resto se trata como "no viene".
    const nullValido = (k, def) => def === null || def === undefined;
    for (const [k, set, def] of CAMPOS) {
      const v = d[k];
      const viene = v !== undefined && (v !== null || nullValido(k, def));
      if (viene) set(v);
      else if (reemplazar && k !== "bloquesHistorial") set(def);
    }
    if (d.onboardingVisto) setOnboardingVisto(true);
  };
  // Si lo guardado no se puede leer, NO se sobrescribe: se guarda una copia y se avisa.
  const [cargaFallida, setCargaFallida] = useState(false);

  // Carga los datos guardados una sola vez, al montar la app
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let loadedOk = false;
      try {
        const result = await storage.get(CLAVE_DATOS);
        if (cancelled) return;
        if (result && result.value) {
          // migrar() lleva los datos de cualquier version anterior a la actual
          // antes de que ninguna pantalla los vea. Sin esto, un cambio de forma
          // en el futuro romperia los datos ya guardados.
          let d;
          try {
            d = migrar(JSON.parse(result.value)).datos;
          } catch (errLectura) {
            // Lo guardado esta roto: se aparta una copia tal cual y no se toca.
            try { await storage.set(CLAVE_DATOS + ".roto-" + Date.now(), result.value); } catch { /* sin espacio */ }
            if (!cancelled) { setCargaFallida(true); setStorageReady(true); }
            return;
          }
          aplicarDatos(d, false);
          loadedOk = true;
        }
      } catch (err) {
        // get() puede lanzar si la clave no existe todavia - no es necesariamente "primera vez real",
        // asi que no decidimos el onboarding aqui. Lo confirmamos abajo con list().
      }
      if (cancelled) return;
      if (!loadedOk) {
        // No se pudo cargar nada - comprobamos con list() si la clave existe de verdad
        // antes de asumir que es la primera vez (list() no lanza excepcion como get()).
        try {
          const listing = await storage.list(CLAVE_DATOS);
          const existe = listing && listing.keys && listing.keys.length > 0;
          if (!existe) setShowOnboarding(true);
        } catch (err2) {
          // Si ni siquiera list() responde, el storage no esta disponible en este contexto
          // (artifact no publicado). No mostramos onboarding para no interrumpir con un
          // mensaje que parecera repetirse en cada sesion sin persistencia real.
        }
      }
      if (!cancelled) setStorageReady(true);
    })();
    return () => { cancelled = true; };
  }, []);

  // El ultimo estado conocido, listo para escribirse sin esperar.
  const pendienteRef = useRef(null);

  // Guarda ahora mismo, sin esperar. localStorage escribe de forma sincrona,
  // asi que esto llega a completarse incluso cuando el navegador esta cerrando
  // la pagina.
  const guardarYa = () => {
    const payload = pendienteRef.current;
    if (!payload) return;
    try {
      const ok = storage.set(CLAVE_DATOS, JSON.stringify(payload));
      Promise.resolve(ok).then(r => {
        setStorageStatus(r ? "ok" : "error");
        if (r) setUltimoGuardado(new Date().toISOString());
      }).catch(() => setStorageStatus("error"));
    } catch (err) {
      setStorageStatus("error");
    }
  };

  // Sin esto habia medio segundo en el que un cambio podia perderse: marcar
  // algo y cerrar la app de inmediato es un gesto normal con el movil en la
  // mano. Se guarda cuando la app pasa a segundo plano y cuando se descarga.
  // visibilitychange es el evento fiable en movil; pagehide cubre el resto.
  useEffect(() => {
    if (!storageReady) return;
    const alOcultarse = () => { if (document.visibilityState === "hidden") guardarYa(); };
    document.addEventListener("visibilitychange", alOcultarse);
    window.addEventListener("pagehide", guardarYa);
    return () => {
      document.removeEventListener("visibilitychange", alOcultarse);
      window.removeEventListener("pagehide", guardarYa);
    };
  });

  // Guarda automaticamente cada vez que cambia cualquier dato real del usuario.
  // No guarda hasta que la carga inicial ha terminado, para no sobreescribir con valores vacios.
  useEffect(() => {
    if (!storageReady || cargaFallida) return;
    const payload = {
      version: VERSION_ESQUEMA,
      checked, cuelloChecks, notes, youtubeLinks, customExercises, painLog,
      flaggedExercises, pausedRanges, workoutProgress, magiaProgress, magiaRepaso, magiaLog,
      guerreroLog, workoutWeights, workoutReps, medidas, ritmoReal, ritmoTramos, gps, pesosDiarios, sensaciones, postponed, phaseAdjustNote,
      currentWeekOverride, weeklyLog, comidasLog, comidasHabituales, pruebaSemana, semanaSentir, noHechas, cambiosMenu, menuEditado, compraMarcada, comidasFuera,
      bloquesHistorial, ultimoBackup, cuelloFaseManual, onboardingVisto, horasCarrera, actividadesExtra, comidaFacil, pilotoOpciones,
    };
    // Se deja a mano el ultimo estado conocido para poder guardarlo de golpe
    // si la app se cierra antes de que venza la espera de abajo.
    pendienteRef.current = payload;
    const t = setTimeout(() => { guardarYa(); }, 500); // agrupa cambios rapidos
    return () => clearTimeout(t);
  }, [checked, cuelloChecks, notes, youtubeLinks, customExercises, painLog,
      flaggedExercises, pausedRanges, workoutProgress, magiaProgress, magiaRepaso, magiaLog,
      guerreroLog, workoutWeights, workoutReps, medidas, ritmoReal, ritmoTramos, gps, pesosDiarios, sensaciones, postponed, phaseAdjustNote,
      currentWeekOverride, weeklyLog, comidasLog, comidasHabituales, pruebaSemana, semanaSentir, noHechas, cambiosMenu, menuEditado, compraMarcada, comidasFuera,
      bloquesHistorial, ultimoBackup, cuelloFaseManual, onboardingVisto, horasCarrera, actividadesExtra, comidaFacil, pilotoOpciones, storageReady, cargaFallida]);

  // La prueba de 2 semanas es una capa encima del plan: el plan no se toca.
  const prueba = pruebaDe(pruebaSemana);
  // Y otra capa: lo que de verdad has corrido (paron, constancia) ajusta lo que toca.
  const carga = estadoCarga({ dias: FLAT_DAYS, checked, gps, ritmoReal, movidas: postponed, pausedRanges, hoyIso: todayLocalIso() });
  // fechaReal: el dia en que de verdad cae (una sesion movida se ajusta por ahi).
  const capas = (d, fechaReal) => d && diaEnMantenimiento(diaAjustado(diaEnPrueba(d, prueba), carga, fechaReal));
  const currentDay = capas(FLAT_DAYS[flatIdx] || FLAT_DAYS[todayIdx] || FLAT_DAYS[0]);
  const isToday = flatIdx === todayIdx;
  const dayKey = claveDia(currentDay);
  const isFuerzaDay = currentDay.tipo === "fuerza";
  const isRunDay = currentDay.tipo === "run" || currentDay.tipo === "test" || currentDay.tipo === "objetivo";
  const mov = getMovilidadDelDia(currentDay);
  // La fase del cuello sale de los dias practicados, no de la semana del bloque.
  const cuelloEj = getCuelloEj(cuelloChecks, cuelloFaseManual);
  // ─── Motor: las kcal de la semana se ajustan solo con tu peso ──────────
  // Pesos: los de cada mañana y los de las medidas. Cada lunes, si bajas mas
  // lento o mas rapido de lo previsto, COMER y RECORTAR se mueven 100 kcal.
  const pesosTodos = (() => {
    const p = {};
    for (const m of medidas) if (m && m.iso && m.peso != null) p[m.iso] = m.peso;
    return Object.assign(p, pesosDiarios);
  })();
  const semanaDe = (iso) => WEEKS.find(w => w.days.some(d => d.isoDate === iso));
  const lunesActual = (semanaDe(currentDay.isoDate) || { days: [currentDay] }).days[0].isoDate;
  const tendenciaHoy = (() => { const t = tendenciaPeso(pesosTodos, todayLocalIso()); return t.length ? t[t.length - 1] : null; })();
  const ajusteSemana = ajustePorPeso({ pesos: pesosTodos, lunesIso: lunesActual, inicioIso: WEEKS[0].days[0].isoDate });
  const objetivosSemana = ajusteSemana.ajuste ? objetivosConAjuste(OBJETIVO_MACROS, ajusteSemana.ajuste) : null;
  // IIFYM de la semana: lo que te pasas (o te falta) en los dias ya cerrados
  // se reparte entre los que quedan hasta el domingo.
  const semanaVista = WEEKS[currentDay.weekIdx] || WEEKS[0];
  const cuadre = cuadreSemana({ dias: semanaVista.days, comidasLog, hoyIso: todayLocalIso(), claveDe: claveDia,
    objetivoDe: (d) => comidaDelDia(d, objetivosSemana).macros });
  const comida = (() => {
    const base = comidaDelDia(currentDay, objetivosSemana);
    const aj = cuadre.ajusteDe(currentDay);
    if (!aj) return base;
    const macros = aplicarCuadre(base.macros, aj);
    return { ...base, macros, kcal: macros.kcal.toLocaleString("es-ES") + " kcal", cuadre: macros.kcal - base.macros.kcal };
  })();
  const programa = { ...ajusteSemana, objetivos: objetivosConAjuste(OBJETIVO_MACROS, ajusteSemana.ajuste) };
  // El peso de un dia (hoy si no se dice); null lo quita.
  const guardarPeso = (kg, iso) => setPesosDiarios(p => {
    const n = Object.assign({}, p), k = iso || todayLocalIso();
    if (kg == null) delete n[k]; else n[k] = kg;
    return n;
  });
  const mainDone = currentDay.tipo === "libre" ? true : !!checked[dayKey];
  const isCompromisoDay = currentDay.tipo === "compromiso";

  // Vaciar el dia que se esta viendo. Devuelve cuantas cosas se han borrado,
  // para poder decirlo, y deja el deshacer preparado por si era un error.
  const vaciarDia = (clave) => {
    const actual = { checked, cuelloChecks, notes, painLog, magiaLog, guerreroLog,
                     workoutWeights, workoutReps, workoutProgress, ritmoReal, ritmoTramos, gps, pesosDiarios, sensaciones, postponed, comidasLog, cambiosMenu, actividadesExtra };
    const cuantas = cuantoHayEn(actual, clave);
    if (!cuantas) return 0;
    const { estado } = limpiarDia(actual, clave);
    setChecked(estado.checked); setCuelloChecks(estado.cuelloChecks); setNotes(estado.notes);
    setPainLog(estado.painLog); setMagiaLog(estado.magiaLog); setGuerreroLog(estado.guerreroLog);
    setWorkoutWeights(estado.workoutWeights); setWorkoutReps(estado.workoutReps);
    setWorkoutProgress(estado.workoutProgress); setRitmoReal(estado.ritmoReal);
    setRitmoTramos(estado.ritmoTramos); setGps(estado.gps); setPesosDiarios(estado.pesosDiarios); setSensaciones(estado.sensaciones);
    setPostponed(estado.postponed); setComidasLog(estado.comidasLog); setCambiosMenu(estado.cambiosMenu);
    setActividadesExtra(estado.actividadesExtra);
    pushUndo("Día vaciado", () => {
      setChecked(actual.checked); setCuelloChecks(actual.cuelloChecks); setNotes(actual.notes);
      setPainLog(actual.painLog); setMagiaLog(actual.magiaLog); setGuerreroLog(actual.guerreroLog);
      setWorkoutWeights(actual.workoutWeights); setWorkoutReps(actual.workoutReps);
      setWorkoutProgress(actual.workoutProgress); setRitmoReal(actual.ritmoReal);
      setRitmoTramos(actual.ritmoTramos); setGps(actual.gps); setPesosDiarios(actual.pesosDiarios); setSensaciones(actual.sensaciones);
      setPostponed(actual.postponed); setComidasLog(actual.comidasLog); setCambiosMenu(actual.cambiosMenu);
      setActividadesExtra(actual.actividadesExtra);
    });
    return cuantas;
  };

  // ─── Magia: repaso espaciado ───────────────────────────────────────────
  //
  // Dominar un truco no lo archiva: lo mete en la cola de repaso y deja libre
  // el sitio para el siguiente. Responder a un repaso mueve su escalera.
  const dominarTruco = (id) => setMagiaRepaso(p =>
    Object.assign({}, p, { [id]: dominar(todayLocalIso()) }));

  const responderRepaso = (id, respuesta) => setMagiaRepaso(p =>
    Object.assign({}, p, { [id]: responder(p[id], respuesta, todayLocalIso()) }));


  const toggleCheck = (key) => setChecked(p => Object.assign({}, p, { [key]: !p[key] }));
  const toggleCuello = (m) => setCuelloChecks(p => Object.assign({}, p, { [dayKey + "-" + m]: !p[dayKey + "-" + m] }));
  const saveNote = (key) => { setNotes(p => Object.assign({}, p, { [key]: noteInput[key] || "" })); setEditingNote(p => Object.assign({}, p, { [key]: false })); };
  const goDay = (d) => { setFlatIdx(Math.max(0, Math.min(FLAT_DAYS.length - 1, flatIdx + d))); setExpandedBlock("main"); };
  const goToday = () => { setFlatIdx(todayIdx); setScreen("hoy"); setExpandedBlock("main"); };
  const jumpToDay = (wIdx, dIdx) => {
    const i = FLAT_DAYS.findIndex(d => d.weekIdx === wIdx && d.dayIdx === dIdx);
    if (i < 0) return; // un dia que no existe no te manda al principio del plan
    setFlatIdx(i); setScreen("hoy");
  };

  // Las rutas del mapa ocupan ~4-6 KB cada una. Por si algun dia se juntan
  // muchas, se quitan las mas viejas antes de acercarse al limite de ~5 MB
  // del almacenamiento (en un bloque de 11 semanas no pasa).
  const sinRutasDeMas = (g) => {
    const out = { ...g };
    const conRuta = Object.keys(out).filter(k => out[k] && out[k].ruta).sort();
    while (conRuta.length && JSON.stringify(out).length > 1500000) {
      const k = conRuta.shift(); out[k] = { ...out[k], ruta: null };
    }
    return out;
  };

  // Si anotas un ritmo, esa sesion se da por hecha automaticamente.
  const guardarRitmo = (key, valor) => {
    setRitmoReal(p => Object.assign({}, p, { [key]: valor }));
    if (valor.trim()) setChecked(p => Object.assign({}, p, { [key]: true }));
  };

  // ─── Exportar / Importar todos los datos como JSON ─────────────────────
  const exportData = (modo) => {
    const payload = {
      version: VERSION_ESQUEMA, exportedAt: new Date().toISOString(),
      checked, cuelloChecks, notes, youtubeLinks, customExercises, painLog,
      flaggedExercises, pausedRanges, workoutProgress, workoutWeights, workoutReps, medidas,
      ritmoReal, ritmoTramos, gps, pesosDiarios, sensaciones, postponed, phaseAdjustNote, currentWeekOverride, weeklyLog,
      comidasLog, comidasHabituales, pruebaSemana, semanaSentir, noHechas, cambiosMenu, menuEditado, compraMarcada, comidasFuera, magiaProgress, magiaRepaso,
      magiaLog, guerreroLog, bloquesHistorial, ultimoBackup, cuelloFaseManual, onboardingVisto, horasCarrera,
    };
    const texto = JSON.stringify(payload, null, 2);
    const nombre = "programa-7k-backup-" + todayLocalIso();
    const hecha = () => setUltimoBackup(todayLocalIso());
    // Copiar: siempre funciona, y es lo que hace falta para pegarla en un chat.
    if (modo === "copiar") {
      return navigator.clipboard.writeText(texto).then(() => { hecha(); return "copiada"; }, () => "error");
    }
    // 1. Compartir como .json (iPhone: Guardar en Archivos). 2. Si el movil no
    // comparte .json (Chrome en Android solo deja ciertos tipos), como .txt.
    // 3. Si no se puede compartir, descarga. El enlace se libera un minuto
    // despues: liberarlo al momento cancelaba la descarga en el movil.
    for (const [tipo, ext] of [["application/json", ".json"], ["text/plain", ".txt"]]) {
      try {
        const archivo = new File([texto], nombre + ext, { type: tipo });
        if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
          return navigator.share({ files: [archivo], title: "Copia del Programa 7K" })
            .then(() => { hecha(); return "compartida"; },
                  (e) => (e && e.name === "AbortError" ? "cancelada" : descargar(texto, nombre, hecha)));
        }
      } catch { /* sigue con el siguiente */ }
    }
    return Promise.resolve(descargar(texto, nombre, hecha));
  };

  const importData = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        // Un backup puede ser de una version antigua del esquema: se migra igual
        // que los datos cargados de storage, para que importar nunca pierda nada.
        const { datos: data } = migrar(JSON.parse(e.target.result));
        // La copia SUSTITUYE lo que hay: lo que no venga en ella vuelve a vacio.
        aplicarDatos(data, true);
        setCargaFallida(false);
        alert("Datos importados correctamente.");
      } catch (err) {
        alert("El archivo no es un backup válido de Programa 7K.");
      }
    };
    reader.readAsText(file);
  };

  if (showOnboarding) {
    return <OnboardingScreen onFinish={() => {
      setShowOnboarding(false);
      setOnboardingVisto(true);
      // Se escribe ya, sin esperar al autoguardado, para que list() vea que la
      // clave existe aunque cierres sin marcar nada.
      //
      // Y se escribe SOBRE lo que hubiera, no en su lugar. Antes esto guardaba
      // un objeto minimo con solo la version y la marca, y se llevaba por
      // delante todo lo demas: si el onboarding volvia a salir por cualquier
      // motivo —una lectura fallida, un storage que tarda— terminarlo borraba
      // meses de registro. Un guardado nunca puede tener menos datos que el
      // que ya habia.
      const actual = pendienteRef.current || {};
      storage.set(CLAVE_DATOS, JSON.stringify(
        Object.assign({}, actual, { version: VERSION_ESQUEMA, onboardingVisto: true })
      )).catch(() => {});
    }} />;
  }

  if (informeMes) {
    const inf = informeMensual(informeMes, { dias: FLAT_DAYS, semanas: WEEKS, checked, ritmoReal,
      pesos: workoutWeights, reps: workoutReps, medidas, hoyIso: todayLocalIso() });
    return <InformeScreen informe={inf} onCerrar={() => setInformeMes(null)} />;
  }

  if (cierre) {
    const destinoC = postponed[cierre];
    return <CierreSesion day={capas(FLAT_DAYS.find(d => claveDia(d) === cierre), /^\d{4}-/.test(destinoC || "") ? destinoC : undefined)} dayKey={cierre} workoutWeights={workoutWeights} workoutReps={workoutReps} ritmoReal={ritmoReal} gps={gps[cierre]}
      onGuardarRitmo={guardarRitmo} onVolver={() => { setCierre(null); setExpandedBlock("main"); }} />;
  }

  if (activeWorkout) {
    // El entreno usa el mismo dia que ve HOY: con la prueba de 2 semanas, el
    // ajuste por paron, mantenimiento y, si se movio, el dia al que se movio.
    const activeKey = typeof activeWorkout === "string" ? activeWorkout : activeWorkout.key;
    const customWDay = typeof activeWorkout === "object" ? activeWorkout.day : null;
    const destinoW = postponed[activeKey];
    const wDay = customWDay || capas(FLAT_DAYS.find(d => claveDia(d) === activeKey), /^\d{4}-/.test(destinoW || "") ? destinoW : undefined);
    if (!wDay) { queueMicrotask(() => setActiveWorkout(null)); return null; }
    const wMov = getMovilidadDelDia(wDay);
    /** Guarda lo que midio el GPS en este dia. false si no hay nada que guardar. */
    const guardarGps = (res) => {
      if (!res || !res.total || res.total.m < 50) return false;
      const series = (res.tramos || []).filter(t => t.ritmo).map(t => Math.round(t.ritmo));
      const aj = ritmoDelDia(wDay, FLAT_DAYS, ritmoReal);
      const obj = aj ? aj.ritmo : (wDay.ritmo || null);
      const ruta = simplificar(res.traza);
      const huecos = Math.round(res.huecos || 0);
      setGps(p => sinRutasDeMas(Object.assign({}, p, { [activeKey]: { m: Math.round(res.total.m), seg: Math.round(res.total.seg), series, obj, ruta, huecos,
        ...(res.cadencia ? { cadencia: res.cadencia } : {}) } })));
      // La traza entera de la ultima salida, aparte (no va en la copia de
      // seguridad): para exportar el "GPX completo" y compararlo con Strava.
      try { window.localStorage.setItem("programa7k:ultima-traza", JSON.stringify({ dia: activeKey, ruta: sinSimplificar(res.traza) })); }
      catch { /* sin sitio: solo se pierde la comparacion */ }
      return true;
    };


    return (
      <WorkoutMode day={wDay} mov={wMov} progress={workoutProgress[activeKey] || {}}
        onUpdateProgress={(ei, sd) => setWorkoutProgress(p => Object.assign({}, p, { [activeKey]: Object.assign({}, p[activeKey]||{}, { [ei]: sd }) }))}
        onFinish={(res) => {
          setChecked(p => Object.assign({}, p, { [activeKey]: true }));
          // Lo del GPS se apunta solo, salvo que ya hubiera algo escrito a mano.
          // Un dia de prueba convertido en suave: lo apuntado lo dice, para que no cuente como prueba.
          const exPrueba = !wDay.prueba && !wDay.intervalos && wDay.original && (wDay.original.prueba || wDay.original.intervalos);
          if (guardarGps(res)) {
            const texto = textoParaLibreta({ day: wDay, ...res });
            if (texto && !(ritmoReal[activeKey] || "").trim()) guardarRitmo(activeKey, exPrueba ? texto + " (suave)" : texto);
          } else if (res && res.crono >= 60 && !wDay.prueba && !(ritmoReal[activeKey] || "").trim()) {
            // Sin GPS: el tiempo del cronometro, que es lo que si se sabe.
            guardarRitmo(activeKey, Math.round(res.crono / 60) + " min");
          }
          setCierre(activeKey); setActiveWorkout(null);
        }}
        // SALIR a mitad de carrera no tira lo corrido: la ruta y los km se
        // guardan (sin dar la sesion por hecha).
        onExit={(res) => { guardarGps(res); setActiveWorkout(null); }}
        weights={workoutWeights[activeKey] || {}}
        onUpdateWeight={(ei, si, val) => {
          const prevVal = (workoutWeights[activeKey] || {})[ei] ? (workoutWeights[activeKey][ei][si] || "") : "";
          setWorkoutWeights(p => {
            const dayW = Object.assign({}, p[activeKey] || {});
            const exW = Object.assign({}, dayW[ei] || {});
            exW[si] = val;
            dayW[ei] = exW;
            return Object.assign({}, p, { [activeKey]: dayW });
          });
          if (prevVal && prevVal !== val) {
            pushUndo("Peso cambiado (" + prevVal + "→" + val + ")", () => setWorkoutWeights(p => {
              const dayW = Object.assign({}, p[activeKey] || {});
              const exW = Object.assign({}, dayW[ei] || {});
              exW[si] = prevVal;
              dayW[ei] = exW;
              return Object.assign({}, p, { [activeKey]: dayW });
            }));
          }
        }}
        reps={workoutReps[activeKey] || {}}
        onUpdateReps={(ei, si, val) => setWorkoutReps(p => {
          const dayR = Object.assign({}, p[activeKey] || {});
          dayR[ei] = Object.assign({}, dayR[ei] || {}, { [si]: val });
          return Object.assign({}, p, { [activeKey]: dayR });
        })}
        ultimaVez={(nombre) => ultimaVez(nombre, wDay.isoDate, FLAT_DAYS, workoutWeights, workoutReps)}
        ritmoSeries={ritmoDelDia(wDay, FLAT_DAYS, ritmoReal)}
        suave={suaveHabitual({ dias: FLAT_DAYS, ritmoReal, antesDe: wDay.isoDate, claveDe: claveDia })}
        esperado={ritmoEsperado({ day: wDay, dias: FLAT_DAYS, ritmoReal, gps })}
        flaggedExercises={flaggedExercises} />
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "-apple-system, 'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=JetBrains+Mono:wght@500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; font-family: -apple-system, 'Inter', sans-serif; }
        button { cursor: pointer; border: none; background: none; }
        input { font-family: inherit; }
        .btn { transition: opacity 0.1s, transform 0.1s; }
        .btn:active { opacity: 0.65; transform: scale(0.97); }
        .block { transition: transform 0.1s; }
        .block:active { transform: scale(0.98); }
        .expand-in { animation: expandIn 0.18s ease; }
        @keyframes expandIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
        .mono { font-family: 'JetBrains Mono', 'SF Mono', monospace; }
        ::-webkit-scrollbar { height: 4px; }
        ::-webkit-scrollbar-thumb { background: #D4D4D1; border-radius: 2px; }
      `}</style>

      <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", paddingBottom: 90 }}>

        {/* Si el guardado falla, lo tiene que ver en cualquier pantalla: antes
            solo se avisaba dentro de Coach > Ajustes, y se podian perder dias
            de registro sin enterarse. */}
        {cargaFallida && (
          <div role="alert" style={{ margin: "12px 16px 0", padding: "11px 14px", borderRadius: 12,
                                     background: "#FBF0EF", border: "1px solid #E8C9C6" }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#171717" }}>No se han podido leer tus datos guardados</div>
            <div style={{ fontSize: 12, color: "#4A4A47", marginTop: 3, lineHeight: 1.4 }}>
              No se ha borrado nada: están apartados en una copia y la app no guarda encima. Importa tu última copia en Coach → Ajustes.
            </div>
          </div>
        )}
        {storageStatus === "error" && (
          <div role="alert" style={{ margin: "12px 16px 0", padding: "11px 14px", borderRadius: 12,
                                     background: "#FBF0EF", border: "1px solid #E8C9C6" }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#171717" }}>No se está guardando lo que apuntas</div>
            <div style={{ fontSize: 12, color: "#4A4A47", marginTop: 3, lineHeight: 1.4 }}>
              El navegador no deja guardar más. Exporta una copia en Coach → Ajustes y, si acabas de añadir una foto, quítala.
            </div>
          </div>
        )}

        {screen === "hoy" && (
          <HoyScreen key={dayKey} day={currentDay} dayKey={dayKey} isToday={isToday} flatIdx={flatIdx} gpsDelDia={gps[dayKey]} gps={gps}
            ultimaSalida={(() => { const k = Object.keys(gps).filter(c => gps[c] && gps[c].ruta && c <= dayKey).sort().pop(); return k ? gps[k] : null; })()}
            goDay={goDay} goToday={goToday} onJumpDay={jumpToDay}
            isFuerzaDay={isFuerzaDay} isRunDay={isRunDay} isCompromisoDay={isCompromisoDay} mov={mov}
            comida={comida} vaciarDia={vaciarDia}
            irANutricion={() => setScreen("nutricion")}
            cosasEnElDia={cuantoHayEn({ checked, cuelloChecks, notes, painLog, magiaLog, guerreroLog, workoutWeights, workoutReps, workoutProgress, ritmoReal, ritmoTramos, gps, pesosDiarios, sensaciones, postponed, comidasLog, cambiosMenu, actividadesExtra }, dayKey)}
            cuelloEj={cuelloEj} cuelloChecks={cuelloChecks} toggleCuello={toggleCuello}
            checked={checked} toggleCheck={toggleCheck} mainDone={mainDone}
            workoutProgress={workoutProgress[dayKey]} onStartWorkout={() => setActiveWorkout(dayKey)}
            notes={notes} noteInput={noteInput} setNoteInput={setNoteInput} editingNote={editingNote} setEditingNote={setEditingNote} saveNote={saveNote}
            openCatalogo={(id) => { setCatalogoSelected(id); setScreen("ejercicios"); }}
            ritmoReal={ritmoReal} ritmoInput={ritmoInput} setRitmoInput={setRitmoInput}
            ritmoTramos={ritmoTramos} setRitmoTramos={setRitmoTramos}
            sensaciones={sensaciones} setSensaciones={setSensaciones}
            editingRitmo={editingRitmo} setEditingRitmo={setEditingRitmo}
            saveRitmo={(key) => {
              guardarRitmo(key, ritmoInput[key] || "");
              setEditingRitmo(p => Object.assign({}, p, { [key]: false }));
            }}
            copia={copiaPendiente(ultimoBackup, todayLocalIso(), Object.values(checked).some(Boolean))}
            semanasCumplidas={semanasCumplidas(WEEKS, checked, todayLocalIso())}
            onVerProgreso={() => setScreen("progreso")}
            informePendiente={isToday ? informePendiente(FLAT_DAYS, todayLocalIso()) : null}
            onVerInforme={setInformeMes}
            resumenSemana={isToday && currentDay.dayIdx <= 2 && currentDay.weekIdx > 0
              ? resumenSemana(WEEKS[currentDay.weekIdx - 1], { checked, ritmoReal, pesos: workoutWeights, reps: workoutReps }, FLAT_DAYS)
              : null}
            onCopia={() => exportData()}
            postponed={postponed} setPostponed={setPostponed}
            expandedBlock={expandedBlock} setExpandedBlock={setExpandedBlock}
            painLog={painLog} setPainLog={setPainLog}
            magiaRepaso={magiaRepaso} dominarTruco={dominarTruco} responderRepaso={responderRepaso}
            magiaLog={magiaLog} setMagiaLog={setMagiaLog}
            onOpenMagiaCatalogo={() => setScreen("magia-catalogo")}
            guerreroLog={guerreroLog} setGuerreroLog={setGuerreroLog}
            bloquesHistorial={bloquesHistorial}
            prueba={prueba} setPrueba={setPruebaSemana} semanaSentir={semanaSentir} setSemanaSentir={setSemanaSentir}
            horasCarrera={horasCarrera} setHorasCarrera={setHorasCarrera}
            actividadesExtra={actividadesExtra} setActividadesExtra={setActividadesExtra} pushUndo={pushUndo}
            pausedRanges={pausedRanges} setPausedRanges={setPausedRanges}
            noHechas={noHechas} setNoHechas={setNoHechas}
            pesoHoy={pesosDiarios[todayLocalIso()] ?? null} guardarPeso={guardarPeso}
            pesoDia={pesosDiarios[dayKey] ?? null} comidaDia={(comidasLog[dayKey] || []).length > 0}
            comidaFacil={comidaFacil} pilotoOpciones={pilotoOpciones} apuntesDia={comidasLog[dayKey] || []}
            apuntarComida={(ap) => setComidasLog(p => Object.assign({}, p, { [dayKey]: [...(p[dayKey] || []), { id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...ap }] }))}
            comidaApuntada={(comidasLog[todayLocalIso()] || []).length > 0}
            workoutWeights={workoutWeights}
            onStartWorkoutDe={(k) => setActiveWorkout(k)}
            onStartCustomWorkout={(dayObj) => setActiveWorkout({ key: claveDia(dayObj), day: dayObj })}
            capas={capas}
            />
        )}

        {screen === "magia-catalogo" && (
          <MagiaCatalogoScreen onBack={() => setScreen("hoy")}
            magiaRepaso={magiaRepaso} dominarTruco={dominarTruco} responderRepaso={responderRepaso} />
        )}

        {screen === "semana" && (
          <SemanaScreen weekIdx={weekIdx} setWeekIdx={setWeekIdx} jumpToDay={jumpToDay} aplicarDia={capas}
            checked={checked} todayIso={FLAT_DAYS[todayIdx].isoDate}
            workoutWeights={workoutWeights} ritmoReal={ritmoReal}
            pausedRanges={pausedRanges} setPausedRanges={setPausedRanges} movidas={postponed} setMovidas={setPostponed}
            actividadesExtra={actividadesExtra} />
        )}

        {(screen === "ejercicios" || screen === "coach") && (
          <button className="btn" data-volver-progreso onClick={() => setScreen("progreso")}
            style={{ margin: "12px 16px 0", fontSize: 16, fontWeight: 600, color: A.azul, minHeight: 36, display: "flex", alignItems: "center", gap: 2 }}>
            ‹ Progreso
          </button>
        )}
        {screen === "ejercicios" && (
          <EjerciciosScreen selectedId={catalogoSelected} setSelectedId={setCatalogoSelected}
            youtubeLinks={youtubeLinks} setYoutubeLinks={setYoutubeLinks}
            customExercises={customExercises} setCustomExercises={setCustomExercises}
            flaggedExercises={flaggedExercises} setFlaggedExercises={setFlaggedExercises} pushUndo={pushUndo}
            workoutWeights={workoutWeights} workoutReps={workoutReps} />
        )}

        {screen === "nutricion" && (
          <NutricionScreen comida={comida} esHoy={isToday} dayKey={dayKey}
            cuadre={currentDay.isoDate >= todayLocalIso() ? textoCuadre(cuadre) : null}
            apuntes={comidasLog[dayKey] || []}
            apuntar={(ap) => setComidasLog(p => Object.assign({}, p, { [dayKey]: [...(p[dayKey] || []), ap] }))}
            quitar={(i) => {
              // Por posicion: los apuntes antiguos comparten id (el del alimento).
              const quitada = (comidasLog[dayKey] || [])[i];
              if (!quitada) return;
              const dia = dayKey;
              setComidasLog(p => Object.assign({}, p, { [dia]: (p[dia] || []).filter((_, j) => j !== i) }));
              // Deshacer devuelve SOLO esa comida, sin llevarse lo apuntado despues.
              pushUndo("Comida quitada", () => setComidasLog(p => {
                const l = [...(p[dia] || [])];
                l.splice(Math.min(i, l.length), 0, quitada);
                return Object.assign({}, p, { [dia]: l });
              }));
            }}
            habituales={comidasHabituales || habitualesIniciales()} setHabituales={setComidasHabituales}
            semana={semanaNutricion({ dias: WEEKS[currentDay.weekIdx].days, comidasLog, hoyIso: todayLocalIso(), claveDe: claveDia,
                                      objetivoDe: (d) => comidaDelDia(d, objetivosSemana).macros })}
            semanaApuntes={WEEKS[currentDay.weekIdx].days.filter(d => d.isoDate <= todayLocalIso()).map(d => comidasLog[claveDia(d)] || [])}
            medidas={medidas} irAProgreso={() => setScreen("progreso")}
            modoFacil={comidaFacil} setModoFacil={setComidaFacil}
            pilotoOpciones={pilotoOpciones} setPilotoOpciones={setPilotoOpciones}
            compraMarcada={compraMarcada} setCompraMarcada={setCompraMarcada} lunesIso={lunesActual}
            motor={{ pesoHoy: pesosDiarios[todayLocalIso()] ?? null, guardarPeso, tendencia: tendenciaHoy, programa }} />
        )}

        {screen === "progreso" && (
          <ProgresoScreen medidas={medidas} setMedidas={setMedidas}
            ritmoReal={ritmoReal} weeks={WEEKS} checked={checked} workoutWeights={workoutWeights} workoutReps={workoutReps}
            onVerInforme={setInformeMes} cuelloChecks={cuelloChecks} painLog={painLog} gps={gps} pesosDiarios={pesosDiarios}
            onAbrir={(k) => setScreen(k)}
            avanzo={(() => {
              // "¿Avanzo?" vive aqui: en HOY solo queda lo que hay que hacer.
              const parte = parteDelCoach({ dias: FLAT_DAYS, semanas: WEEKS, checked, cuelloChecks, painLog, ritmoReal, pesos: workoutWeights,
                reps: workoutReps, medidas, fechaInicio: FECHA_INICIO, hoyIso: todayLocalIso() });
              const hoy = todayLocalIso();
              const ult = Object.keys(semanaSentir || {}).sort().pop();
              return (
                <Avanzo objetivos={parte.objetivos} onVer={() => {}}
                  cumplidos={diasCumplidos(FLAT_DAYS.map(d => diaEnPrueba(d, prueba)), lunesDe(hoy), hoy, { checked, cuelloChecks })}
                  sentir={ult ? semanaSentir[ult].nota : null} />
              );
            })()} />
        )}

        {screen === "coach" && (
          <CoachScreen jumpToDay={jumpToDay} setWeekIdx={setWeekIdx} checked={checked}
            workoutWeights={workoutWeights} ritmoReal={ritmoReal} setScreen={setScreen}
            weeklyLog={weeklyLog} setWeeklyLog={setWeeklyLog}
            phaseAdjustNote={phaseAdjustNote} setPhaseAdjustNote={setPhaseAdjustNote}
            currentWeekOverride={currentWeekOverride} setCurrentWeekOverride={setCurrentWeekOverride}
            exportData={exportData} importData={importData} ultimoBackup={ultimoBackup} ultimoGuardado={ultimoGuardado} painLog={painLog} medidas={medidas}
            bloquesHistorial={bloquesHistorial} setBloquesHistorial={setBloquesHistorial}
            storageStatus={storageStatus}
            cuelloChecks={cuelloChecks} magiaLog={magiaLog} guerreroLog={guerreroLog}
            horasCarrera={horasCarrera} setHorasCarrera={setHorasCarrera} />
        )}

      </div>

      {undoStack && (
        <div style={{
          position: "fixed", bottom: 74, left: SP.lg, right: SP.lg, zIndex: 20,
          background: C.accent, borderRadius: R.lg, padding: "12px " + SP.lg + "px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
        }}>
          <span style={{ fontSize: 12.5, color: "#FAFAF9", fontWeight: 600 }}>{undoStack.label}</span>
          <button className="btn" onClick={runUndo} style={{ fontSize: 12.5, fontWeight: 800, color: "#FAFAF9", textDecoration: "underline", flexShrink: 0, marginLeft: SP.md }}>DESHACER</button>
        </div>
      )}

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(249,249,251,.94)", borderTop: "1px solid #E5E5EA",
                    backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}>
        <div style={{ maxWidth: 480, margin: "0 auto", display: "flex" }}>
          {[
            { k: "hoy", label: "Hoy" },
            { k: "semana", label: "Semana" },
            { k: "nutricion", label: "Comida" },
            { k: "progreso", label: "Progreso" },
          ].map(t => {
            // Coach y Ejercicios viven dentro de Progreso (en "Más").
            const active = screen === t.k || (t.k === "progreso" && (screen === "coach" || screen === "ejercicios"));
            const color = active ? A.azul : A.gris;
            return (
              <button key={t.k} className="btn" onClick={() => { setScreen(t.k); if (t.k === "semana") setWeekIdx(currentDay.weekIdx); }}
                style={{
                  flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  gap: 2, minHeight: TAP_MIN, padding: "8px 2px 4px",
                }}>
                <span style={{ color, display: "flex" }}>
                  <IconoNav nombre={t.k} activo />
                </span>
                <span style={{ fontSize: 10, fontWeight: 600, color }}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

