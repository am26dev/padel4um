"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { useToast } from "@/components/ui/ToastProvider";

const COURTS = [
  { id: "Campo 1", c: "Azul · Mondo WPT" },
  { id: "Campo 2", c: "Vermelho · Mondo WPT" },
];

const PRICE_DAY = 6000;
const PRICE_PEAK = 8000;
const UNAVAILABLE = ["10:00", "18:00", "19:00"];

const SLOTS = Array.from({ length: 14 }, (_, i) => `${String(8 + i).padStart(2, "0")}:00`);

function today() {
  return new Date().toISOString().split("T")[0];
}

export default function ReservasPage() {
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [court, setCourt] = useState(COURTS[0].id);
  const [date, setDate] = useState(today());
  const [duration, setDuration] = useState(90);
  const [time, setTime] = useState("");
  const [rent, setRent] = useState(false);
  const [confirmed, setConfirmed] = useState<{ ref: string; court: string; date: string; time: string; price: number } | null>(null);

  function isPeak() {
    if (!time) return false;
    const h = parseInt(time, 10);
    const wd = new Date(date).getDay();
    return h >= 17 || wd === 0 || wd === 6;
  }

  const price = useMemo(() => {
    if (!time) return 0;
    let base = isPeak() ? PRICE_PEAK : PRICE_DAY;
    if (duration === 60) base = Math.round(base * 0.7);
    if (rent) base += 3000;
    return base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time, date, duration, rent]);

  function confirm() {
    if (!time) {
      toast("Escolhe uma hora disponível.");
      return;
    }
    if (!formRef.current?.checkValidity()) {
      formRef.current?.reportValidity();
      return;
    }
    const ref = "RES-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    toast(`Reserva ${ref} confirmada para ${court}, ${time}!`);
    setConfirmed({ ref, court, date, time, price });
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Início</Link> / <Link href="/clube">Clube</Link> / <span>Reservas</span>
          </div>
          <h1>Reservar campo</h1>
          <p>Escolhe o campo, a data e a hora. Confirmação imediata.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cart-layout">
            <form className="form-card" ref={formRef} onSubmit={(e) => e.preventDefault()}>
              <h3 style={{ marginBottom: 18 }}>1. Escolhe o campo</h3>
              <div className="court-grid">
                {COURTS.map((c) => (
                  <div
                    className={`court-opt ${court === c.id ? "active" : ""}`}
                    key={c.id}
                    onClick={() => setCourt(c.id)}
                  >
                    <b>{c.id}</b>
                    <span>{c.c}</span>
                  </div>
                ))}
              </div>

              <h3 style={{ margin: "28px 0 14px" }}>2. Data</h3>
              <div className="form-grid">
                <div className="field">
                  <label>Dia</label>
                  <input type="date" required min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div className="field">
                  <label>Duração</label>
                  <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                    <option value={90}>90 minutos</option>
                    <option value={60}>60 minutos</option>
                  </select>
                </div>
              </div>

              <h3 style={{ margin: "28px 0 14px" }}>3. Hora</h3>
              <div className="slot-grid">
                {SLOTS.map((s) => {
                  const disabled = UNAVAILABLE.includes(s);
                  return (
                    <div
                      key={s}
                      className={`slot ${disabled ? "disabled" : ""} ${time === s ? "active" : ""}`}
                      onClick={() => !disabled && setTime(s)}
                    >
                      {s}
                    </div>
                  );
                })}
              </div>

              <h3 style={{ margin: "28px 0 14px" }}>4. Os teus dados</h3>
              <div className="form-grid">
                <div className="field"><label>Nome</label><input required placeholder="Nome completo" /></div>
                <div className="field"><label>Telefone</label><input required placeholder="+244 9XX XXX XXX" /></div>
                <div className="field full"><label>Email</label><input type="email" placeholder="email@exemplo.ao" /></div>
                <div className="field full">
                  <label>Nível de jogo</label>
                  <select>
                    <option>Iniciante</option>
                    <option>Intermédio</option>
                    <option>Avançado</option>
                    <option>Competição</option>
                  </select>
                </div>
                <div className="field full">
                  <label className="filter-opt" style={{ padding: 0 }}>
                    <input
                      type="checkbox"
                      style={{ width: 18, height: 18 }}
                      checked={rent}
                      onChange={(e) => setRent(e.target.checked)}
                    />{" "}
                    Quero alugar raquetes (+1.500 Kz cada)
                  </label>
                </div>
              </div>
            </form>

            <aside className="summary">
              {confirmed ? (
                <div className="text-center">
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: "50%",
                      background: "var(--lime-500)",
                      display: "grid",
                      placeItems: "center",
                      margin: "0 auto 14px",
                      color: "#07182e",
                      fontSize: 30,
                    }}
                  >
                    <Icon name="check" />
                  </div>
                  <h3>Reserva confirmada!</h3>
                  <p style={{ color: "var(--muted)", marginTop: 8 }}>
                    Referência <b>{confirmed.ref}</b>
                  </p>
                  <div style={{ textAlign: "left", marginTop: 18 }}>
                    <div className="summary__row"><span>Campo</span><span>{confirmed.court}</span></div>
                    <div className="summary__row"><span>Data</span><span>{new Date(confirmed.date).toLocaleDateString("pt-PT")}</span></div>
                    <div className="summary__row"><span>Hora</span><span>{confirmed.time}</span></div>
                    <div className="summary__row total"><span>Total</span><span>{kz(confirmed.price)}</span></div>
                  </div>
                  <Link href="/clube" className="btn btn--ghost btn--block" style={{ marginTop: 18 }}>
                    Voltar ao clube
                  </Link>
                </div>
              ) : (
                <>
                  <h3>Resumo da reserva</h3>
                  <div className="summary__row"><span>Campo</span><span>{court}</span></div>
                  <div className="summary__row"><span>Data</span><span>{date ? new Date(date).toLocaleDateString("pt-PT") : "—"}</span></div>
                  <div className="summary__row"><span>Hora</span><span>{time || "—"}</span></div>
                  <div className="summary__row"><span>Duração</span><span>{duration} min</span></div>
                  <div className="summary__row total"><span>Total</span><span>{time ? kz(price) : "—"}</span></div>
                  <button className="btn btn--accent btn--block btn--lg" style={{ marginTop: 18 }} onClick={confirm}>
                    Confirmar reserva
                  </button>
                  <a
                    href="https://wa.me/244926323261"
                    target="_blank"
                    rel="noopener"
                    className="btn btn--ghost btn--block"
                    style={{ marginTop: 10 }}
                  >
                    Reservar por WhatsApp
                  </a>
                  <p style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 14, textAlign: "center" }}>
                    Pagamento no clube ou via Pay4all
                  </p>
                </>
              )}
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
