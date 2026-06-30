"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { useToast } from "@/components/ui/ToastProvider";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

const COURTS = [
  { id: "Campo 1", c: "Azul · Mondo WPT" },
  { id: "Campo 2", c: "Vermelho · Mondo WPT" },
];

const SLOTS = Array.from({ length: 15 }, (_, i) => `${String(8 + i).padStart(2, "0")}:00`);
const STORAGE_KEY = "padel4um_pending_reserva";

function today() {
  return new Date().toISOString().split("T")[0];
}

export default function ReservasPage() {
  const toast = useToast();
  const { session, openAuthModal } = useCustomerAuth();
  const formRef = useRef<HTMLFormElement>(null);

  const [court, setCourt] = useState(COURTS[0].id);
  const [date, setDate] = useState(today());
  const [duration, setDuration] = useState(90);
  const [time, setTime] = useState("");
  const [rent, setRent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Controlled fields — necessário para restaurar após login
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [nivel, setNivel] = useState("Iniciante");

  const [occupied, setOccupied] = useState<string[]>([]);
  const [prices, setPrices] = useState({ offpeak: 10000, peak: 25000 });
  const [confirmed, setConfirmed] = useState<{
    ref: string; court: string; date: string; time: string; price: number;
  } | null>(null);

  // Após login: restaurar dados guardados em sessionStorage
  useEffect(() => {
    if (!session) return;
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw);
      sessionStorage.removeItem(STORAGE_KEY);
      if (saved.court) setCourt(saved.court);
      if (saved.date) setDate(saved.date);
      if (saved.time) setTime(saved.time);
      if (saved.duration) setDuration(saved.duration);
      if (saved.rent !== undefined) setRent(saved.rent);
      if (saved.nome) setNome(saved.nome);
      if (saved.telefone) setTelefone(saved.telefone);
      if (saved.email) setEmail(saved.email);
      if (saved.nivel) setNivel(saved.nivel);
      toast("Dados recuperados! Confirma a reserva.");
    } catch {}
  }, [session]); // eslint-disable-line react-hooks/exhaustive-deps

  // Carregar preços
  useEffect(() => {
    fetch("/api/court-settings")
      .then((r) => r.json())
      .then((d) => setPrices({ offpeak: d.offpeak ?? 10000, peak: d.peak ?? 25000 }))
      .catch(() => {});
  }, []);

  // Carregar slots ocupados ao mudar data/campo
  useEffect(() => {
    if (!date) return;
    setTime("");
    setOccupied([]);
    fetch(`/api/reservations?data=${date}&campo=${encodeURIComponent(court)}`)
      .then((r) => r.json())
      .then((d) => setOccupied(d.occupied ?? []))
      .catch(() => {});
  }, [date, court]);

  function isPeak() {
    if (!time) return false;
    return parseInt(time, 10) >= 17;
  }

  const price = useMemo(() => {
    if (!time) return 0;
    const base = isPeak() ? prices.peak : prices.offpeak;
    const adjusted = duration === 60 ? Math.round(base * 0.7) : base;
    return adjusted + (rent ? 1500 : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time, duration, rent, prices]);

  async function confirm() {
    if (!time) { toast("Escolhe uma hora disponível."); return; }
    if (!formRef.current?.checkValidity()) { formRef.current?.reportValidity(); return; }

    // Guardar dados e pedir login
    if (!session) {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ court, date, time, duration, rent, nome, telefone, email, nivel })
      );
      openAuthModal();
      return;
    }

    setSubmitting(true);
    try {
      const r = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          nome,
          contacto: telefone,
          email: email || undefined,
          data: date,
          hora: time,
          campo: court,
          nivel,
          raquetes: rent ? "true" : "false",
          duracao: String(duration),
        }),
      });

      const d = await r.json();

      if (r.status === 409) {
        toast(d.message ?? "Horário já reservado. Escolhe outro.");
        setOccupied((prev) => [...prev, time]);
        setTime("");
        return;
      }
      if (!r.ok) {
        toast("Erro ao registar reserva. Tenta novamente ou reserva por WhatsApp.");
        return;
      }

      setConfirmed({ ref: d.ref, court, date, time, price });
    } catch {
      toast("Sem ligação. Tenta novamente.");
    } finally {
      setSubmitting(false);
    }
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
                    key={c.id}
                    className={`court-opt ${court === c.id ? "active" : ""}`}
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
                  <input
                    type="date"
                    required
                    min={today()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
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
                  const isOccupied = occupied.includes(s);
                  return (
                    <div
                      key={s}
                      className={`slot ${isOccupied ? "disabled" : ""} ${time === s ? "active" : ""}`}
                      onClick={() => !isOccupied && setTime(s)}
                    >
                      {s}
                    </div>
                  );
                })}
              </div>
              <p style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 8 }}>
                Normal: {kz(prices.offpeak)}/h (6h–16h) · Peak: {kz(prices.peak)}/h (17h–22h)
              </p>

              <h3 style={{ margin: "28px 0 14px" }}>4. Os teus dados</h3>
              <div className="form-grid">
                <div className="field">
                  <label>Nome</label>
                  <input
                    required
                    placeholder="Nome completo"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Telefone</label>
                  <input
                    required
                    placeholder="+244 9XX XXX XXX"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                  />
                </div>
                <div className="field full">
                  <label>
                    Email{" "}
                    <span style={{ color: "var(--muted)", fontWeight: 400 }}>
                      (opcional — para receber confirmação)
                    </span>
                  </label>
                  <input
                    type="email"
                    placeholder="email@exemplo.ao"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="field full">
                  <label>Nível de jogo</label>
                  <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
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
                    Quero alugar raquetes (+1.500 Kz)
                  </label>
                </div>
              </div>
            </form>

            <aside className="summary">
              {confirmed ? (
                <div className="text-center">
                  <div
                    style={{
                      width: 64, height: 64, borderRadius: "50%",
                      background: "var(--lime-500)", display: "grid",
                      placeItems: "center", margin: "0 auto 14px",
                      color: "#07182e", fontSize: 30,
                    }}
                  >
                    <Icon name="check" />
                  </div>
                  <h3>Reserva registada!</h3>
                  <p style={{ color: "var(--muted)", marginTop: 8 }}>
                    Referência <b>{confirmed.ref}</b>
                  </p>
                  <div style={{ textAlign: "left", marginTop: 18 }}>
                    <div className="summary__row"><span>Campo</span><span>{confirmed.court}</span></div>
                    <div className="summary__row"><span>Data</span><span>{new Date(confirmed.date).toLocaleDateString("pt-PT")}</span></div>
                    <div className="summary__row"><span>Hora</span><span>{confirmed.time}h</span></div>
                    <div className="summary__row total"><span>Total estimado</span><span>{kz(confirmed.price)}</span></div>
                  </div>
                  <p style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 12 }}>
                    Pagamento no clube. Apresenta a referência na receção.
                  </p>
                  <Link href="/clube" className="btn btn--ghost btn--block" style={{ marginTop: 18 }}>
                    Voltar ao clube
                  </Link>
                </div>
              ) : (
                <>
                  <h3>Resumo da reserva</h3>
                  <div className="summary__row"><span>Campo</span><span>{court}</span></div>
                  <div className="summary__row"><span>Data</span><span>{date ? new Date(date).toLocaleDateString("pt-PT") : "—"}</span></div>
                  <div className="summary__row"><span>Hora</span><span>{time ? `${time}h` : "—"}</span></div>
                  <div className="summary__row"><span>Duração</span><span>{duration} min</span></div>
                  <div className="summary__row total"><span>Total estimado</span><span>{time ? kz(price) : "—"}</span></div>
                  <button
                    className="btn btn--accent btn--block btn--lg"
                    style={{ marginTop: 18 }}
                    onClick={confirm}
                    disabled={submitting}
                  >
                    {submitting ? "A confirmar…" : "Confirmar reserva"}
                  </button>
                  {!session && (
                    <p style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 10, textAlign: "center" }}>
                      Será pedido o login ao confirmar.
                    </p>
                  )}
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
                    Pagamento no clube (Multicaixa / transferência)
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
