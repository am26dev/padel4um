"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

const SHIP_FREE = 200000;

const METHODS = [
  { id: "mcx", logo: "Multicaixa", name: "Multicaixa Express", desc: "Autoriza o pagamento na app Multicaixa Express em até 90 segundos." },
  { id: "transfer", logo: "Transf.", name: "Transferência Bancária", desc: "Recebe o IBAN para transferir. Confirmamos o pedido após validação." },
  { id: "ref", logo: "Referência", name: "Pagamento por Referência", desc: "Recebe uma referência para pagar em qualquer ATM, Multicaixa ou homebanking." },
];

export default function CheckoutPage() {
  const router = useRouter();
  const toast = useToast();
  const { cart, total, clear } = useCart();
  const { session, loading: authLoading } = useCustomerAuth();
  const formRef = useRef<HTMLFormElement>(null);

  const [method, setMethod] = useState(METHODS[0].id);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ orderId: string; methodId: string } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!session) {
      router.replace("/carrinho");
      return;
    }
    if (cart.length === 0 && !success) {
      router.replace("/carrinho");
      return;
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, session, cart.length]);

  const sub = total;
  const ship = sub >= SHIP_FREE ? 0 : 5000;
  const grandTotal = sub + ship;

  const fullName: string = (session?.user?.user_metadata?.name as string) || "";
  const nameParts = fullName.trim().split(" ");
  const defaultFirst = nameParts[0] || "";
  const defaultLast = nameParts.slice(1).join(" ") || "";

  async function placeOrder() {
    const form = formRef.current;
    if (!form || !form.checkValidity()) {
      form?.reportValidity();
      return;
    }
    const data = new FormData(form);
    setSubmitting(true);

    try {
      const payload = {
        type: "FR",
        paymentMethod: method,
        client: {
          name: `${data.get("first")} ${data.get("last")}`.trim(),
          email: data.get("email"),
          phone: data.get("phone"),
          address: data.get("address"),
          city: data.get("city"),
        },
        totals: {
          subtotal: sub,
          shipping: ship,
          total: grandTotal,
        },
        items: cart.map((it) => ({
          id: it.id,
          name: it.name || "Produto",
          qty: it.qty,
          price: it.price || 0,
        })),
      };
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (r.status === 401) {
        toast("Sessão expirada. Inicia sessão novamente.");
        router.replace("/carrinho");
        return;
      }
      const result = await r.json();
      if (!r.ok || !result.ok) throw new Error("order_error");
      clear();
      setSuccess({ orderId: result.ref, methodId: method });
    } catch {
      toast("Erro ao criar pedido. Tenta novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) return null;

  if (success) {
    const m = METHODS.find((x) => x.id === success.methodId) || METHODS[0];
    return (
      <section className="section">
        <div className="container">
          <div className="form-card text-center" style={{ maxWidth: 560, marginInline: "auto" }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "var(--lime-500)",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 18px",
              }}
            >
              <span style={{ color: "#07182e", fontSize: 36, lineHeight: 0 }}>
                <Icon name="check" />
              </span>
            </div>
            <h2>Pedido recebido!</h2>
            <p style={{ color: "var(--muted)", marginTop: 10 }}>
              Obrigado pela tua compra na Padel4um. Enviámos os detalhes de pagamento para o teu email. O teu
              pedido <b>{success.orderId}</b> está a ser preparado.
            </p>
            <div style={{ marginTop: 18 }}>
              <div className="pay-opt active" style={{ maxWidth: 380, margin: "0 auto" }}>
                <span className="pay-opt__logo">{m.logo}</span>
                <span className="pay-opt__info">
                  <b>{m.name}</b>
                  <span>Total a pagar: {kz(grandTotal)}</span>
                </span>
              </div>
            </div>
            <Link href="/loja" className="btn btn--accent" style={{ marginTop: 22 }}>
              Continuar a comprar
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/carrinho">Carrinho</Link> / <span>Finalizar compra</span>
          </div>
          <h1>Finalizar compra</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="checkout-steps">
            <div className="step active"><b>1</b> Dados</div>
            <div className="step active"><b>2</b> Pagamento</div>
            <div className="step"><b>3</b> Confirmação</div>
          </div>
          <form className="cart-layout checkout-layout" ref={formRef} onSubmit={(e) => e.preventDefault()}>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div className="form-card">
                <h3 style={{ marginBottom: 18 }}>Dados de contacto & entrega</h3>
                <div className="form-grid">
                  <div className="field"><label>Nome</label><input required name="first" placeholder="Primeiro nome" defaultValue={defaultFirst} /></div>
                  <div className="field"><label>Apelido</label><input required name="last" placeholder="Apelido" defaultValue={defaultLast} /></div>
                  <div className="field"><label>Email</label><input required type="email" name="email" placeholder="email@exemplo.ao" defaultValue={session?.user?.email ?? ""} /></div>
                  <div className="field"><label>Telefone</label><input required name="phone" placeholder="+244 9XX XXX XXX" /></div>
                  <div className="field full"><label>Morada</label><input required name="address" placeholder="Rua, número, bairro" /></div>
                  <div className="field"><label>Cidade / Província</label><input required name="city" placeholder="Luanda" /></div>
                  <div className="field"><label>Ponto de referência</label><input name="ref" placeholder="Opcional" /></div>
                  <div className="field full"><label>Notas do pedido</label><textarea name="notes" placeholder="Instruções de entrega (opcional)"></textarea></div>
                </div>
              </div>

              <div className="form-card">
                <h3 style={{ marginBottom: 6 }}>Método de pagamento</h3>
                <p style={{ color: "var(--muted)", fontSize: ".9rem", marginBottom: 18 }}>
                  <Icon name="lock" /> Pagamento 100% seguro e protegido. Escolhe o teu método:
                </p>
                <div className="pay-list">
                  {METHODS.map((m) => (
                    <label className={`pay-opt ${method === m.id ? "active" : ""}`} key={m.id}>
                      <input type="radio" name="pay" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} />
                      <span className="pay-opt__logo">{m.logo}</span>
                      <span className="pay-opt__info">
                        <b>{m.name}</b>
                        <span>{m.desc}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <aside className="summary">
              <h3>O teu pedido</h3>
              <div>
                {cart.map((it) => (
                  <div className="summary__row" key={it.key}>
                    <span>{it.qty}× {it.name || "Produto"}</span>
                    <span>{kz((it.price || 0) * it.qty)}</span>
                  </div>
                ))}
                <div className="summary__row">
                  <span>Envio</span>
                  <span>{ship === 0 ? "Grátis" : kz(ship)}</span>
                </div>
              </div>
              <div className="summary__row total">
                <span>Total</span>
                <span>{kz(grandTotal)}</span>
              </div>
              <button
                type="button"
                className="btn btn--accent btn--block btn--lg"
                style={{ marginTop: 18 }}
                disabled={submitting}
                onClick={placeOrder}
              >
                {submitting ? "A processar…" : "Pagar agora"}
              </button>
              <ul className="pdp__assure" style={{ marginTop: 18, border: 0, paddingTop: 0 }}>
                <li><Icon name="shield" /><span style={{ fontSize: ".85rem" }}>Encriptação SSL · dados protegidos</span></li>
                <li><Icon name="lock" /><span style={{ fontSize: ".85rem" }}>Gateway Pay4all certificado</span></li>
                <li><Icon name="refresh" /><span style={{ fontSize: ".85rem" }}>14 dias para devolução</span></li>
              </ul>
            </aside>
          </form>
        </div>
      </section>
    </>
  );
}
