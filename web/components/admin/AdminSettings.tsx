"use client";

import { useEffect, useState } from "react";

type Prices = { offpeak: number; peak: number };

export function AdminSettings() {
  const [prices, setPrices] = useState<Prices>({ offpeak: 10000, peak: 25000 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/court-settings")
      .then((r) => r.json())
      .then((d) => setPrices({ offpeak: d.offpeak, peak: d.peak }))
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    setMsg("");
    try {
      const [r1, r2] = await Promise.all([
        fetch("/api/admin/settings/court_price_offpeak", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: prices.offpeak }),
        }),
        fetch("/api/admin/settings/court_price_peak", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: prices.peak }),
        }),
      ]);
      if (r1.ok && r2.ok) {
        setMsg("Preços guardados com sucesso.");
      } else {
        setMsg("Erro ao guardar. Tenta novamente.");
      }
    } catch {
      setMsg("Erro de rede. Tenta novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="admin-cms-topbar">
        <h1>Configurações</h1>
      </div>

      <div className="panel" style={{ maxWidth: 480 }}>
        <h2 style={{ marginBottom: 6 }}>Preços dos campos</h2>
        <p style={{ color: "var(--muted)", marginBottom: 20, fontSize: ".9rem" }}>
          Preços base por hora de aluguer (sem raquetes).
        </p>

        {loading ? (
          <p style={{ color: "var(--muted)" }}>A carregar…</p>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            <div className="field">
              <label>Preço normal · 6h – 16h (Kz)</label>
              <input
                type="number"
                min={0}
                step={500}
                value={prices.offpeak}
                onChange={(e) =>
                  setPrices((p) => ({ ...p, offpeak: Number(e.target.value) }))
                }
              />
            </div>
            <div className="field">
              <label>Preço peak · 17h – 22h (Kz)</label>
              <input
                type="number"
                min={0}
                step={500}
                value={prices.peak}
                onChange={(e) =>
                  setPrices((p) => ({ ...p, peak: Number(e.target.value) }))
                }
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 4 }}>
              <button className="btn btn--accent" onClick={save} disabled={saving}>
                {saving ? "A guardar…" : "Guardar preços"}
              </button>
              {msg && (
                <span
                  style={{
                    fontSize: ".85rem",
                    color: msg.includes("Erro") ? "var(--error, #e23b4e)" : "var(--success, #22c55e)",
                  }}
                >
                  {msg}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
