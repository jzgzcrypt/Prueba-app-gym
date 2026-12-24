import test from "node:test";
import assert from "node:assert/strict";
import { MODOS_RESCATE, rescatePara } from "../src/domain/hoy/rescate.js";

test("MODOS_RESCATE cubre los cuatro bloqueos habituales", () => {
  const ids = MODOS_RESCATE.map(m => m.id);
  assert.deepEqual(ids, ["energia", "tiempo", "molestia", "casa"]);
});

test("rescatePara adapta la version minima a correr, fuerza y otros dias", () => {
  for (const tipo of ["run", "fuerza", "compromiso", "libre"]) {
    for (const m of MODOS_RESCATE) {
      const r = rescatePara({ tipo, titulo: "Sesión" }, m.id);
      assert.equal(r.id, m.id);
      assert.ok(r.titulo && r.dur && r.nota);
      assert.ok(Array.isArray(r.pasos) && r.pasos.length >= 2);
    }
  }
  assert.match(rescatePara({ tipo: "run" }, "tiempo").titulo, /15 min/i);
  assert.match(rescatePara({ tipo: "fuerza" }, "tiempo").titulo, /2 ejercicios/i);
  assert.match(rescatePara({ tipo: "run" }, "molestia").nota, /sin impacto/i);
});
