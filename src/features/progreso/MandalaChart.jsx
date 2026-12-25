"use client";

import { useState } from "react";
import { A, C, CARD } from "@/design/tokens";
import { Chevron, Tarjeta } from "@/features/ui/aire";
import { construirMandala } from "@/domain/progreso/mandala";

const COLOR_TONO = {
  bien: { fg: A.verde, bg: A.fondo.verde },
  ojo: { fg: A.naranja, bg: A.fondo.naranja },
  gris: { fg: C.textDim, bg: C.surfaceMuted },
};

/**
 * Mandala Chart en Progreso:
 *   - Vista compacta 3x3 con el objetivo central y las 4 claves con su estado ("Vas bien" / "Ojo").
 *   - Tocar una clave abre su propio bloque 3x3 con las 8 acciones que dependen de ti.
 */
export function MandalaChart({ parte }) {
  const [abierto, setAbierto] = useState(false);
  const [activaId, setActivaId] = useState("7k");
  const mandala = construirMandala({ parte });
  const porId = Object.fromEntries(mandala.claves.map(c => [c.id, c]));
  const activa = porId[activaId] || mandala.claves[0];

  const CeldaClave = ({ c }) => {
    const col = COLOR_TONO[c.tono] || COLOR_TONO.gris;
    const sel = activa.id === c.id;
    return (
      <button className="btn" data-mandala-clave={c.id} onClick={() => setActivaId(c.id)} style={{
        borderRadius: 12, padding: "8px 6px", textAlign: "center", minHeight: 68,
        background: col.bg, outline: sel ? "2px solid " + col.fg : "none", outlineOffset: -2,
        display: "flex", flexDirection: "column", justifyContent: "center", gap: 2,
      }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: C.text, lineHeight: 1.2 }}>{c.titulo.split(" · ")[1] || c.titulo}</div>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: col.fg, fontVariantNumeric: "tabular-nums" }}>
          {c.valor || c.estado}
        </div>
      </button>
    );
  };

  const CeldaMeta = ({ titulo, valor }) => (
    <div style={{
      borderRadius: 12, padding: "8px 6px", textAlign: "center", minHeight: 68,
      background: C.surfaceMuted, display: "flex", flexDirection: "column", justifyContent: "center", gap: 2,
    }}>
      <div style={{ fontSize: 10.5, fontWeight: 600, color: C.textDim }}>{titulo}</div>
      <div style={{ fontSize: 13, fontWeight: 800, color: C.text }}>{valor}</div>
    </div>
  );

  const bienCount = mandala.claves.filter(c => c.tono === "bien").length;

  return (
    <Tarjeta data-mandala style={{ padding: 0, marginBottom: 12, overflow: "hidden" }}>
      <button className="btn" data-mandala-toggle onClick={() => setAbierto(!abierto)}
        style={{ width: "100%", padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, textAlign: "left", minHeight: 52 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15.5, fontWeight: 700, color: C.text }}>Mapa 2027 (Mandala)</div>
          <div style={{ fontSize: 12.5, color: C.textDim, marginTop: 1 }}>{mandala.centro.veredicto}</div>
        </div>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: bienCount >= 3 ? A.verde : C.textDim, fontVariantNumeric: "tabular-nums" }}>
          {bienCount}/4
        </span>
        <Chevron abierto={abierto} />
      </button>

      {abierto && (
        <div style={{ padding: "0 14px 14px", borderTop: "1px solid " + C.divider }}>
          {/* Bloque central 3x3: objetivo en medio, 4 claves en cruz */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 12 }}>
            <CeldaMeta titulo="Constancia" valor={mandala.centro.pct != null ? mandala.centro.pct + " %" : "—"} />
            <CeldaClave c={porId["7k"]} />
            <CeldaMeta titulo="Ritmo" valor="4:45/km" />

            <CeldaClave c={porId.hombro} />
            <div style={{
              borderRadius: 12, padding: "8px 6px", textAlign: "center", minHeight: 68,
              background: "#1C1C1E", color: "#fff",
              display: "flex", flexDirection: "column", justifyContent: "center", gap: 2,
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#AEAEB2" }}>2027</div>
              <div style={{ fontSize: 12.5, fontWeight: 800, lineHeight: 1.2 }}>7K + Vida</div>
            </div>
            <CeldaClave c={porId.panza} />

            <CeldaMeta titulo="Clave" valor="3 salidas" />
            <CeldaClave c={porId.cuello} />
            <CeldaMeta titulo="Comida" valor="Prot. fija" />
          </div>

          {/* Bloque 3x3 de la clave seleccionada: 8 acciones alrededor */}
          <div data-mandala-detalle={activa.id} style={{ ...CARD, marginTop: 10, padding: "12px", background: C.surfaceMuted, boxShadow: "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{activa.titulo}</div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: (COLOR_TONO[activa.tono] || COLOR_TONO.gris).fg }}>
                {activa.estado}{activa.tendencia ? " · " + activa.tendencia : ""}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 5 }}>
              {[...activa.acciones.slice(0, 4), null, ...activa.acciones.slice(4, 8)].map((ac, i) =>
                ac === null ? (
                  <div key="centro" style={{
                    borderRadius: 10, padding: "8px 6px", textAlign: "center", minHeight: 52,
                    background: (COLOR_TONO[activa.tono] || COLOR_TONO.gris).bg,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11.5, fontWeight: 800, color: (COLOR_TONO[activa.tono] || COLOR_TONO.gris).fg,
                  }}>
                    {activa.titulo.split(" · ")[1] || activa.titulo}
                  </div>
                ) : (
                  <div key={i} style={{
                    borderRadius: 10, padding: "7px 6px", textAlign: "center", minHeight: 52,
                    background: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, fontWeight: 600, color: C.text, lineHeight: 1.25,
                  }}>
                    {ac}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </Tarjeta>
  );
}
