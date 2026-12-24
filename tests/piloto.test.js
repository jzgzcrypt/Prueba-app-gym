import test from "node:test";
import assert from "node:assert/strict";
import { BASICOS_PILOTO, MOMENTOS, OBJETIVO_ANCLAS, agregarOpcionPiloto, anclasHoy, claveBasico, momentoActual, opcionesPara, quitarOpcionPiloto } from "../src/domain/nutricion/piloto.js";

test("momentoActual elige el momento correcto segun la hora", () => {
  assert.equal(momentoActual(8).id, "desayuno");
  assert.equal(momentoActual(13).id, "comida");
  assert.equal(momentoActual(17).id, "merienda");
  assert.equal(momentoActual(21).id, "cena");
});

test("opcionesPara devuelve opciones validas para todos los momentos", () => {
  for (const m of MOMENTOS) {
    const ops = opcionesPara(m.id);
    assert.ok(ops.length >= 2, `faltan opciones en ${m.id}`);
    for (const o of ops) {
      assert.ok(o.nombre && o.kcal > 0 && o.prot > 0);
    }
  }
  assert.deepEqual(opcionesPara("desconocido"), opcionesPara("cena"));
});

test("anclasHoy cuenta solo comidas con proteina suficiente", () => {
  assert.deepEqual(anclasHoy([]), { hechas: 0, objetivo: OBJETIVO_ANCLAS, cumplido: false });
  assert.deepEqual(anclasHoy([
    { nombre: "Café con leche", prot: 5 },
    { nombre: "Batido whey", prot: 28 },
  ]), { hechas: 1, objetivo: 2, cumplido: false });
  assert.deepEqual(anclasHoy([
    { nombre: "Batido whey", prot: 28 },
    { nombre: "Tortilla + verdura", prot: 28 },
  ]), { hechas: 2, objetivo: 2, cumplido: true });
});

test("BASICOS_PILOTO tiene claves unicas y claveBasico incluye el lunes de la semana", () => {
  assert.ok(BASICOS_PILOTO.length >= 5);
  const ids = new Set(BASICOS_PILOTO.map(b => b.id));
  assert.equal(ids.size, BASICOS_PILOTO.length);
  assert.equal(claveBasico("2026-12-21", "huevos"), "2026-12-21:piloto-huevos");
});

test("agregarOpcionPiloto y quitarOpcionPiloto personalizan un momento sin tocar los demas", () => {
  const baseCena = opcionesPara("cena");
  let pers = agregarOpcionPiloto(null, "cena", { nombre: "Merluza + ensalada", prot: "35" });
  const trasAdd = opcionesPara("cena", pers);
  assert.equal(trasAdd.length, baseCena.length + 1);
  assert.equal(trasAdd.at(-1).nombre, "Merluza + ensalada");
  assert.equal(trasAdd.at(-1).prot, 35);
  assert.equal(opcionesPara("desayuno", pers).length, opcionesPara("desayuno").length);

  pers = quitarOpcionPiloto(pers, "cena", trasAdd.at(-1).id);
  assert.equal(opcionesPara("cena", pers).length, baseCena.length);
});
