"use client";

import { useState } from "react";
import { A, C, CARD } from "@/design/tokens";
import { Boton, Icono, Segmentado } from "@/features/ui/aire";
import { recomendarMantenimiento } from "@/domain/hoy/recomendar-mantenimiento";

/**
 * MODO MANTENIMIENTO — "Hoy me apetece entrenar".
 *
 * En dias limpios no hay obligacion. Si hoy te apetece moverte, toca aqui:
 * analiza tu ultimo entreno/carrera/molestia y, si hace falta, te pregunta
 * con un toque antes de proponerte la sesion exacta que tiene sentido hoy.
 */
export function ApeteceEntrenar({ day, dias, checked, gps, ritmoReal, workoutWeights, painLog, onEmpezar, onHecha }) {
  const [abierta, setAbierta] = useState(false);
  const [preferencia, setPreferencia] = useState("auto");
  const [tiempo, setTiempo] = useState(30);
  const [molestia, setMolestia] = useState(null);

  if (!abierta) {
    return (
      <button className="btn" data-apetece-entrenar onClick={() => setAbierta(true)}
        style={{ ...CARD, width: "100%", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", textAlign: "left" }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: A.azul }}>Hoy me apetece entrenar</div>
          <div style={{ fontSize: 12.5, color: C.textDim, marginTop: 1 }}>Te propongo algo según lo último que hiciste</div>
        </div>
        <Icono nombre="flecha" tam={18} color={A.azul} grosor={2.4} />
      </button>
    );
  }

  const rec = recomendarMantenimiento({
    day, dias, checked, gps, ritmoReal, workoutWeights, painLog,
    preferencia, tiempo, molestia,
  });
  const p = rec.propuesta;

  return (
    <div data-apetece-panel style={{ ...CARD, padding: "14px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontSize: 15.5, fontWeight: 700, color: C.text }}>Propuesta de hoy</div>
        <button className="btn" onClick={() => setAbierta(false)} style={{ fontSize: 14, fontWeight: 600, color: C.textDim, minHeight: 32 }}>
          Cerrar
        </button>
      </div>

      {/* Preguntas rapidas de 1 toque para afinar */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
        <Segmentado
          opciones={[["auto", rec.duda ? "¿Qué te tira?" : "Auto"], ["correr", "Correr"], ["fuerza", "Pesas"]]}
          valor={preferencia}
          cambiar={setPreferencia}
        />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          <Segmentado
            opciones={[[15, "15m"], [30, "30m"], [45, "45m"]]}
            valor={tiempo}
            cambiar={setTiempo}
          />
          <Segmentado
            opciones={[["ninguna", "Bien"], ["pierna", "Pierna"], ["superior", "Arriba"]]}
            valor={rec.molEfectiva}
            cambiar={setMolestia}
          />
        </div>
      </div>

      <div style={{ background: C.surfaceMuted, borderRadius: 14, padding: "12px 14px", marginBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: C.text }}>{p.titulo}</div>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: A.azul, flexShrink: 0 }}>{p.dur}</span>
        </div>
        <div style={{ fontSize: 13, color: C.textDim, marginTop: 4, lineHeight: 1.4 }}>{rec.motivo}</div>
        {p.what && <div style={{ fontSize: 13.5, color: C.text, marginTop: 8, lineHeight: 1.45 }}>{p.what}</div>}
        {p.ejercicios && (
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
            {p.ejercicios.map((e, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: C.text }}>
                <span>{e.nombre}</span>
                <span className="mono" style={{ color: C.textDim, flexShrink: 0, marginLeft: 8 }}>{e.series}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <Boton tipo="color" color={A.azul} data-empezar-propuesta onClick={() => onEmpezar(p)} style={{ flex: 1, minHeight: 44, fontSize: 15 }}>
          Empezar
        </Boton>
        <Boton tipo="suave" data-hecha-propuesta onClick={() => { onHecha(p); setAbierta(false); }} style={{ width: "auto", padding: "0 16px", minHeight: 44, fontSize: 14.5 }}>
          Ya la hice
        </Boton>
      </div>
    </div>
  );
}
