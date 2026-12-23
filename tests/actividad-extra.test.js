import test from "node:test";
import assert from "node:assert/strict";
import { ACTIVIDADES_RAPIDAS, crearActividad, minutosExtraSemana, resumenActividades, totalMinutosExtra } from "../src/domain/hoy/actividad-extra.js";
import { limpiarDia } from "../src/lib/estado/limpiar-dia.js";

test("crearActividad normaliza nombre, minutos e intensidad y rechaza vacios", () => {
  assert.equal(crearActividad({ nombre: "   " }), null);
  assert.equal(crearActividad({}), null);

  const a = crearActividad({ nombre: "  Pachanga  ", min: "75", intensidad: "intensa", id: "x1" });
  assert.deepEqual(a, { id: "x1", nombre: "Pachanga", min: 75, intensidad: "intensa" });

  const b = crearActividad({ nombre: "Nadar", min: -10, intensidad: "otra", id: "x2" });
  assert.deepEqual(b, { id: "x2", nombre: "Nadar", min: 30, intensidad: "media" });
});

test("resumenActividades y totalMinutosExtra resumen uno o varios registros", () => {
  assert.equal(resumenActividades([]), "");
  assert.equal(totalMinutosExtra(null), 0);

  const una = [ACTIVIDADES_RAPIDAS[0]];
  assert.equal(resumenActividades(una), "Caminata · 45 min");
  assert.equal(totalMinutosExtra(una), 45);

  const dos = [ACTIVIDADES_RAPIDAS[0], ACTIVIDADES_RAPIDAS[1]];
  assert.equal(resumenActividades(dos), "2 actividades · 105 min");
  assert.equal(totalMinutosExtra(dos), 105);
});

test("minutosExtraSemana suma los minutos de los dias de la semana", () => {
  const extra = {
    "2026-11-03": [{ id: "1", nombre: "Caminata", min: 45, intensidad: "suave" }],
    "2026-11-07": [{ id: "2", nombre: "Pachanga", min: 60, intensidad: "intensa" }],
    "2026-11-10": [{ id: "3", nombre: "Bici", min: 30, intensidad: "media" }],
  };
  const dias = [{ isoDate: "2026-11-02" }, { isoDate: "2026-11-03" }, { isoDate: "2026-11-07" }];
  assert.equal(minutosExtraSemana(extra, dias), 105);
});

test("limpiarDia borra tambien las actividades extra del dia", () => {
  const { estado, habiaAlgo } = limpiarDia({
    actividadesExtra: {
      "2026-11-03": [{ id: "1", nombre: "Caminata", min: 45, intensidad: "suave" }],
      "2026-11-04": [{ id: "2", nombre: "Bici", min: 40, intensidad: "media" }],
    },
  }, "2026-11-03");
  assert.equal(habiaAlgo, true);
  assert.equal(estado.actividadesExtra["2026-11-03"], undefined);
  assert.equal(estado.actividadesExtra["2026-11-04"].length, 1);
});
