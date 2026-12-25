import test from "node:test";
import assert from "node:assert/strict";
import { diaEnMantenimiento, enMantenimiento } from "../src/domain/plan/mantenimiento.js";
import { recomendarMantenimiento } from "../src/domain/hoy/recomendar-mantenimiento.js";

test("enMantenimiento cubre del 25 de dic al 3 de ene y diaEnMantenimiento respeta el tenis", () => {
  assert.equal(enMantenimiento("2026-12-24"), false);
  assert.equal(enMantenimiento("2026-12-25"), true);
  assert.equal(enMantenimiento("2026-12-28"), true);
  assert.equal(enMantenimiento("2027-01-03"), true);
  assert.equal(enMantenimiento("2027-01-04"), false);

  const tenis = { isoDate: "2026-12-28", tipo: "compromiso", titulo: "Tenis" };
  assert.equal(diaEnMantenimiento(tenis).tipo, "compromiso");

  const viernes = { isoDate: "2026-12-25", tipo: "fuerza", titulo: "Hombro + tirón", dur: "50 min" };
  const limpio = diaEnMantenimiento(viernes);
  assert.equal(limpio.tipo, "libre");
  assert.equal(limpio.mantenimiento, true);
  assert.equal(limpio.original.titulo, "Hombro + tirón");
});

test("recomendarMantenimiento alterna segun lo ultimo hecho y evita zonas con molestia", () => {
  const dias = [
    { isoDate: "2026-12-23", tipo: "fuerza", cat: "empuje" },
    { isoDate: "2026-12-24", tipo: "run", cat: "runQ" },
    { isoDate: "2026-12-25", tipo: "libre", dayIdx: 4, mantenimiento: true },
  ];

  // Ayer corrio y la ultima fuerza fue empuje -> propone fuerza tiron.
  const r1 = recomendarMantenimiento({
    day: dias[2], dias, checked: { "2026-12-23": true, "2026-12-24": true },
  });
  assert.equal(r1.elegida, "fuerza");
  assert.equal(r1.propuesta.cat, "tiron");
  assert.match(r1.motivo, /Corriste ayer/i);

  // Con molestia de rodilla reciente -> fuerza aunque prefiera auto.
  const r2 = recomendarMantenimiento({
    day: dias[2], dias, checked: {}, painLog: { "2026-12-24": { rodilla: 4 } },
  });
  assert.equal(r2.elegida, "fuerza");
  assert.match(r2.motivo, /rodilla/i);

  // Con preferencia correr y 15 min -> suave de 15 min.
  const r3 = recomendarMantenimiento({
    day: dias[2], dias, checked: {}, preferencia: "correr", tiempo: 15,
  });
  assert.equal(r3.elegida, "correr");
  assert.equal(r3.propuesta.dur, "15 min");
});
