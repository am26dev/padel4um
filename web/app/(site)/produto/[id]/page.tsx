"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { byId, categoryLabel, PRODUCTS } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";
import { useCart } from "@/components/cart/CartProvider";

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return <span className="stars">{"★".repeat(full)}{"☆".repeat(5 - full)}</span>;
}

export default function ProdutoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { add } = useCart();

  const p = byId(id) || PRODUCTS[0];
  const cat = categoryLabel(p.category);

  const [color, setColor] = useState(p.colors?.[0]);
  const [size, setSize] = useState(p.sizes?.[0]);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"desc" | "specs" | "ship">("desc");

  const save = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const fallback = PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4);
  const relatedList = related.length ? related : fallback;

  function opts() {
    return { color: color || null, size: size || null };
  }

  return (
    <section className="section">
      <div className="container">
        <div className="breadcrumb">
          <Link href="/">Início</Link> / <Link href="/loja">Loja</Link> / <Link href={`/loja?cat=${p.category}`}>{cat}</Link> /{" "}
          <span>{p.name}</span>
        </div>

        <div className="pdp">
          <div className="pdp__gallery">
            <div className="pdp__main-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.img} alt={p.name} />
            </div>
            <div className="pdp__thumbs">
              <div className="pdp__thumb active">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.img} alt="" />
              </div>
            </div>
          </div>
          <div>
            <span className="pdp__line">
              {p.line} · {p.brand}
            </span>
            <h1>{p.name}</h1>
            <div className="pdp__meta">
              <Stars rating={p.rating} /> <span>{p.rating.toFixed(1)} · {p.reviews} avaliações</span> ·{" "}
              <span style={{ color: "var(--lime-700)", fontWeight: 600 }}>{p.stock > 0 ? "Em stock" : "Esgotado"}</span>
            </div>
            <div className="pdp__price">
              <span className="now">{kz(p.price)}</span>
              {p.oldPrice && (
                <>
                  <span className="was">{kz(p.oldPrice)}</span>
                  <span className="save">-{save}%</span>
                </>
              )}
            </div>
            <p className="pdp__desc">{p.desc}</p>
            <div className="pdp__opts">
              {p.colors && (
                <div>
                  <span className="opt-label">Cor</span>
                  <div className="swatches">
                    {p.colors.map((c) => (
                      <button key={c} className={`swatch ${color === c ? "active" : ""}`} onClick={() => setColor(c)}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {p.sizes && (
                <div>
                  <span className="opt-label">Tamanho</span>
                  <div className="swatches">
                    {p.sizes.map((s) => (
                      <button key={s} className={`swatch ${size === s ? "active" : ""}`} onClick={() => setSize(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <span className="opt-label">Quantidade</span>
                <div className="qty">
                  <button aria-label="Menos" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                    <Icon name="minus" />
                  </button>
                  <input
                    type="text"
                    value={qty}
                    inputMode="numeric"
                    aria-label="Quantidade"
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                  />
                  <button aria-label="Mais" onClick={() => setQty((q) => q + 1)}>
                    <Icon name="plus" />
                  </button>
                </div>
              </div>
            </div>
            <div className="pdp__buy">
              <button className="btn btn--dark btn--lg" onClick={() => add(p.id, qty, opts())}>
                <Icon name="cart" /> Adicionar ao carrinho
              </button>
              <button
                className="btn btn--accent btn--lg"
                onClick={() => {
                  add(p.id, qty, opts());
                  router.push("/checkout");
                }}
              >
                Comprar já
              </button>
            </div>
            <ul className="pdp__assure">
              <li>
                <Icon name="truck" /> Entrega em Luanda em 24–48h úteis
              </li>
              <li>
                <Icon name="shield" /> Pagamento seguro Pay4all (é-Kwanza · Multicaixa Express)
              </li>
              <li>
                <Icon name="refresh" /> 14 dias para trocas e devoluções
              </li>
              <li>
                <Icon name="check" /> Produto original Bullpadel com garantia oficial
              </li>
            </ul>
          </div>
        </div>

        <div className="pdp-tabs">
          <div className="pdp-tabs__nav">
            <button className={tab === "desc" ? "active" : ""} onClick={() => setTab("desc")}>
              Descrição
            </button>
            <button className={tab === "specs" ? "active" : ""} onClick={() => setTab("specs")}>
              Especificações
            </button>
            <button className={tab === "ship" ? "active" : ""} onClick={() => setTab("ship")}>
              Envio & Devoluções
            </button>
          </div>
          <div className={`pdp-tab-panel ${tab === "desc" ? "active" : ""}`}>
            <p>{p.desc}</p>
            <p style={{ marginTop: 14 }}>
              Disponível na Padel4um, a loja de padel de referência em Angola e clube no Hotel Fórum, Luanda. Equipamento
              oficial Bullpadel para todos os níveis de jogo.
            </p>
          </div>
          <div className={`pdp-tab-panel ${tab === "specs" ? "active" : ""}`}>
            <table className="spec-table">
              <tbody>
                {Object.entries(p.specs || {}).map(([k, v]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={`pdp-tab-panel ${tab === "ship" ? "active" : ""}`}>
            <p>
              <b>Entrega em Luanda.</b> Entregas em Luanda em 24–48h úteis. Para outras províncias, consulta
              disponibilidade antes de efetuar a encomenda.
            </p>
            <p style={{ marginTop: 14 }}>
              <b>Trocas e devoluções.</b> Tens 14 dias para trocar ou devolver qualquer artigo nas condições originais.
              Reembolso garantido pelo mesmo método de pagamento Pay4all.
            </p>
            <p style={{ marginTop: 14 }}>
              <b>Garantia.</b> Todos os produtos Bullpadel são originais e cobertos pela garantia oficial do fabricante.
            </p>
          </div>
        </div>

        <div style={{ marginTop: 70 }}>
          <div className="section-head">
            <span className="eyebrow">Também vais gostar</span>
            <h2>Produtos relacionados</h2>
          </div>
          <div className="product-grid">
            {relatedList.map((x) => (
              <ProductCard product={x} key={x.id} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
