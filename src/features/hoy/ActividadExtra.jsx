"use client";

import { useState } from "react";
import { A, C, TAP_MIN } from "@/design/tokens";
import { ListBlock } from "@/features/hoy/bloques";
import { ACTIVIDADES_RAPIDAS, INTENSIDADES, crearActividad, resumenActividades } from "@/domain/hoy/actividad-extra";

const INTENSIDAD_LABEL = Object.fromEntries(INTENSIDADES.map(i => [i.id, i.label]));

export function ActividadExtraBlock({ dayKey, expandedBlock, toggleBlock, actividadesExtra, setActividadesExtra, pushUndo }) {
  const lista = (actividadesExtra && actividadesExtra[dayKey]) || [];
  const [nombre, setNombre] = useState("");
  const [min, setMin] = useState("45");
  const [intensidad, setIntensidad] = useState("media");

  const agregar = (datos) => {
    const nueva = crearActividad(datos);
    if (!nueva || !setActividadesExtra) return;
    setActividadesExtra(p => ({ ...p, [dayKey]: [...((p && p[dayKey]) || []), nueva] }));
    if (pushUndo) {
      pushUndo(nueva.nombre + " añadida", () => {
        setActividadesExtra(p => ({ ...p, [dayKey]: ((p && p[dayKey]) || []).filter(a => a.id !== nueva.id) }));
      });
    }
  };

  const quitar = (idx) => {
    const quitada = lista[idx];
    if (!quitada || !setActividadesExtra) return;
    setActividadesExtra(p => {
      const rest = ((p && p[dayKey]) || []).filter((_, i) => i !== idx);
      if (rest.length) return { ...p, [dayKey]: rest };
      const copia = { ...(p || {}) };
      delete copia[dayKey];
      return copia;
    });
    if (pushUndo) {
      pushUndo(quitada.nombre + " quitada", () => {
        setActividadesExtra(p => {
          const l = [...((p && p[dayKey]) || [])];
          l.splice(Math.min(idx, l.length), 0, quitada);
          return { ...p, [dayKey]: l };
        });
      });
    }
  };

  const guardarManual = () => {
    if (!nombre.trim()) return;
    agregar({ nombre, min, intensidad });
    setNombre("");
  };

  return (
    <ListBlock id="extra" expandedBlock={expandedBlock} toggleBlock={toggleBlock}
      icono="fuego" tono="naranja" title="Actividad extra"
      statusText={resumenActividades(lista)} statusDone={lista.length > 0}>
      {lista.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
          {lista.map((a, i) => (
            <div key={a.id || i} data-actividad-extra style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
              background: C.surfaceMuted, borderRadius: 12, padding: "9px 12px",
            }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{a.nombre}</div>
                <div style={{ fontSize: 12.5, color: C.textDim }}>
                  {a.min} min · {INTENSIDAD_LABEL[a.intensidad] || "Media"}
                </div>
              </div>
              <button className="btn" aria-label={"Quitar " + a.nombre} onClick={() => quitar(i)}
                style={{ minWidth: 34, minHeight: 34, borderRadius: 999, color: C.textDim, fontSize: 18, fontWeight: 700 }}>×</button>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {ACTIVIDADES_RAPIDAS.map(r => (
          <button key={r.id} className="btn" data-extra-rapida={r.id} onClick={() => agregar(r)}
            style={{
              padding: "7px 12px", borderRadius: 999, background: A.fondo.naranja,
              color: A.naranja, fontSize: 13, fontWeight: 700, minHeight: 36,
            }}>
            + {r.nombre} · {r.min}m
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
        <input value={nombre} onChange={e => setNombre(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") guardarManual(); }}
          placeholder="Otra (ej: Nadar)"
          style={{ flex: 1, minWidth: 0, fontSize: 15, padding: "10px 12px", borderRadius: 12, background: C.surfaceMuted, border: "none", color: C.text, outline: "none" }} />
        <input inputMode="numeric" value={min} onChange={e => setMin(e.target.value.replace(/\D/g, ""))}
          onKeyDown={e => { if (e.key === "Enter") guardarManual(); }}
          aria-label="Minutos"
          style={{ width: 58, fontSize: 15, fontWeight: 700, textAlign: "center", padding: "10px 6px", borderRadius: 12, background: C.surfaceMuted, border: "none", color: C.text, outline: "none" }} />
        <button className="btn" onClick={guardarManual}
          style={{ fontSize: 14, fontWeight: 700, color: "#fff", background: nombre.trim() ? A.azul : "#C7C7CC", padding: "0 16px", borderRadius: 12, minHeight: TAP_MIN }}>
          OK
        </button>
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        {INTENSIDADES.map(it => {
          const activa = intensidad === it.id;
          return (
            <button key={it.id} className="btn" onClick={() => setIntensidad(it.id)} style={{
              flex: 1, minHeight: 34, borderRadius: 10, fontSize: 12.5, fontWeight: 700,
              background: activa ? A.naranja : C.surfaceMuted, color: activa ? "#fff" : C.textDim,
            }}>{it.label}</button>
          );
        })}
      </div>
    </ListBlock>
  );
}
