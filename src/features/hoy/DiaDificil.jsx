"use client";

import { useState } from "react";
import { A, C, CARD } from "@/design/tokens";
import { Boton } from "@/features/ui/aire";
import { MODOS_RESCATE, rescatePara } from "@/domain/hoy/rescate";

/**
 * Salvavidas para dias dificiles: en vez de "o la sesion entera o nada",
 * ofrece una version minima de 10-15 min adaptada al bloqueo real de hoy
 * (sin energia, 15 min, molestia o en casa).
 */
export function DiaDificil({ day, onHechaMinima }) {
  const [modo, setModo] = useState(null);
  const plan = modo ? rescatePara(day, modo) : null;

  return (
    <div data-dia-dificil style={{ ...CARD, padding: "12px 14px", background: A.fondo.verde, boxShadow: "none", marginTop: 8 }}>
      <div style={{ fontSize: 13.5, fontWeight: 700, color: C.text, marginBottom: 8 }}>
        Versión mínima (sin culpa)
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        {MODOS_RESCATE.map(m => {
          const activo = modo === m.id;
          return (
            <button key={m.id} className="btn" data-rescate={m.id}
              onClick={() => setModo(activo ? null : m.id)}
              style={{
                minHeight: 38, borderRadius: 10, padding: "0 10px",
                fontSize: 13.5, fontWeight: 700,
                background: activo ? A.verde : "#fff",
                color: activo ? "#fff" : C.text,
              }}>
              {m.label}
            </button>
          );
        })}
      </div>

      {plan && (
        <div data-plan-rescate={plan.id} style={{ marginTop: 10, background: "#fff", borderRadius: 12, padding: "12px 13px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{plan.titulo}</div>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: A.verde, flexShrink: 0 }}>{plan.dur}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, margin: "8px 0 10px" }}>
            {plan.pasos.map((p, i) => (
              <div key={i} style={{ fontSize: 13.5, color: "#3A3A3C", lineHeight: 1.4 }}>{p}</div>
            ))}
          </div>
          <Boton tipo="color" color={A.verde} data-hecha-minima onClick={() => onHechaMinima(plan)} style={{ minHeight: 42, fontSize: 14.5 }}>
            Hecha · cuenta el día
          </Boton>
        </div>
      )}
    </div>
  );
}
