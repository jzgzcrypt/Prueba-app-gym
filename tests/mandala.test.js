import test from "node:test";
import assert from "node:assert/strict";
import { CLAVES_MANDALA, construirMandala } from "../src/domain/progreso/mandala.js";

test("CLAVES_MANDALA tiene las 4 claves con 8 acciones cada una", () => {
  assert.equal(CLAVES_MANDALA.length, 4);
  for (const c of CLAVES_MANDALA) {
    assert.equal(c.acciones.length, 8, `la clave ${c.id} no tiene 8 acciones`);
  }
});

test("construirMandala cruza cada clave con su estado real en parteDelCoach", () => {
  const parte = {
    veredicto: { texto: "Vas bien. Cumples.", tono: "bien" },
    constancia: { pct: 85 },
    objetivos: [
      { id: "7k", valor: "23:10", tendencia: "−20 s", tono: "bien" },
      { id: "hombro", valor: "10 kg", tendencia: "+2 kg en laterales", tono: "bien" },
      { id: "panza", valor: "92 cm", tendencia: "igual en 3 semanas", tono: "ojo" },
      { id: "cuello", valor: "3/7 días", tendencia: "", tono: "ojo" },
    ],
  };
  const m = construirMandala({ parte });
  assert.equal(m.centro.pct, 85);
  assert.equal(m.centro.veredicto, "Vas bien. Cumples.");
  assert.equal(m.claves.find(c => c.id === "7k").estado, "Vas bien");
  assert.equal(m.claves.find(c => c.id === "panza").estado, "Ojo");
  assert.equal(m.claves.find(c => c.id === "cuello").valor, "3/7 días");
});
