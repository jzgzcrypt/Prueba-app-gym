import test from "node:test";
import assert from "node:assert/strict";
import { alternarPausaDia, aplicarPausaSemana, pausaDeDia, quitarPausaDia } from "../src/domain/plan/pausa.js";

test("pausaDeDia devuelve la etiqueta limpia o null", () => {
  assert.equal(pausaDeDia([], "2026-12-24"), null);
  assert.deepEqual(pausaDeDia([{ days: ["2026-12-24"], label: "Festivo" }], "2026-12-24"), { label: "Festivo" });
  assert.deepEqual(pausaDeDia([{ days: ["2026-12-24"], label: "Pausa · 2 días" }], "2026-12-24"), { label: "Pausa" });
});

test("alternarPausaDia añade y quita la pausa limpiando rangos vacios", () => {
  let rangos = alternarPausaDia([], "2026-12-24", "Festivo");
  assert.deepEqual(rangos, [{ days: ["2026-12-24"], label: "Festivo" }]);

  rangos = alternarPausaDia(rangos, "2026-12-24");
  assert.deepEqual(rangos, []);

  rangos = quitarPausaDia([{ days: ["2026-12-24", "2026-12-25"], label: "Festivo" }], "2026-12-24");
  assert.deepEqual(rangos, [{ days: ["2026-12-25"], label: "Festivo" }]);
});

test("aplicarPausaSemana reemplaza solo la semana editada y conserva las demas", () => {
  const iniciales = [
    { days: ["2026-12-15"], label: "Viaje" },
    { days: ["2026-12-24", "2026-12-25"], label: "Pausa · 2 días" },
  ];
  const semana = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"];

  const trasEditar = aplicarPausaSemana(iniciales, semana, ["2026-12-25"], "Festivo");
  assert.deepEqual(trasEditar, [
    { days: ["2026-12-15"], label: "Viaje" },
    { days: ["2026-12-25"], label: "Festivo" },
  ]);

  const trasLimpiar = aplicarPausaSemana(trasEditar, semana, [], "Festivo");
  assert.deepEqual(trasLimpiar, [{ days: ["2026-12-15"], label: "Viaje" }]);
});
