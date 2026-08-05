"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { kz } from "@/lib/money";
import { categoryLabel } from "@/lib/products";
import { useProduct } from "@/hooks/useProducts";
import { useCart } from "@/components/cart/CartProvider";

export default function ProdutoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { add } = useCart();

  const { data, isLoading, isError } = useProduct(id);
  const product = data?.product;

  const [color, setColor] = useState<string | undefined>();
  const [size, setSize] = useState<string | undefined>();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"desc" | "specs" | "ship">("desc");

  if (isLoading) {
    return (
      <section className="section">
        <div className="container">
          <p
            style={{
              color: "var(--muted)",
              textAlign: "center",
              padding: "60px 0",
            }}
          >
            A carregar produto…
          </p>
        </div>
      </section>
    );
  }

  if (isError || !product) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <h3>Produto não encontrado</h3>
            <p>
              <Link href="/loja" style={{ color: "var(--blue-600)" }}>
                Voltar à loja
              </Link>
            </p>
          </div>
        </div>
      </section>
    );
  }

  const cat = categoryLabel(product.category);
  const p = product;

  return (
    <section className="section">
      <div className="container">
        <div className="breadcrumb">
          <Link href="/">Início</Link> / <Link href="/loja">Loja</Link> /{" "}
          {cat && (
            <>
              <Link href={`/loja?cat=${p.category}`}>{cat}</Link> /{" "}
            </>
          )}
          <span>{p.name}</span>
        </div>

        <div className="pdp">
          <div className="pdp__gallery">
            <div className="pdp__main-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.images?.[0] || "/assets/img/brand/favicon.svg"}
                alt={p.name}
              />
            </div>
            {p.images && p.images.length > 1 && (
              <div className="pdp__thumbs">
                {p.images.map((img, i) => (
                  <div className="pdp__thumb active" key={i}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" />
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <span className="pdp__line">{p.brand}</span>
            <h1>{p.name}</h1>
            <div className="pdp__meta">
              <span style={{ color: "var(--lime-700)", fontWeight: 600 }}>
                {p.isService
                  ? "Serviço disponível"
                  : p.stock > 0
                    ? `Em stock (${p.stock})`
                    : "Esgotado"}
              </span>
            </div>
            <div className="pdp__price">
              <span className="now">{kz(p.price)}</span>
            </div>
            <p className="pdp__desc">
              {p.desc ||
                "Produto Bullpadel original — qualidade e desempenho garantidos."}
            </p>
            <div className="pdp__opts">
              {p.colors && p.colors.length > 0 && (
                <div>
                  <span className="opt-label">Cor</span>
                  <div className="swatches">
                    {p.colors.map((c) => (
                      <button
                        key={c}
                        className={`swatch ${color === c ? "active" : ""}`}
                        onClick={() => setColor(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {p.sizes && p.sizes.length > 0 && (
                <div>
                  <span className="opt-label">Tamanho</span>
                  <div className="swatches">
                    {p.sizes.map((s) => (
                      <button
                        key={s}
                        className={`swatch ${size === s ? "active" : ""}`}
                        onClick={() => setSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <span className="opt-label">Quantidade</span>
                <div className="qty">
                  <button
                    aria-label="Menos"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    <Icon name="minus" />
                  </button>
                  <input
                    type="text"
                    value={qty}
                    inputMode="numeric"
                    aria-label="Quantidade"
                    onChange={(e) =>
                      setQty(Math.max(1, Number(e.target.value) || 1))
                    }
                  />
                  <button
                    aria-label="Mais"
                    onClick={() => setQty((q) => q + 1)}
                  >
                    <Icon name="plus" />
                  </button>
                </div>
              </div>
            </div>
            <div className="pdp__buy">
              <button
                className="btn btn--dark btn--lg"
                onClick={() =>
                  add(p.id, qty, {
                    color,
                    size,
                    name: p.name,
                    price: p.price,
                    img: p.img,
                  })
                }
              >
                <Icon name="cart" /> Adicionar ao carrinho
              </button>
              <button
                className="btn btn--accent btn--lg"
                onClick={() => {
                  add(p.id, qty, {
                    color,
                    size,
                    name: p.name,
                    price: p.price,
                    img: p.img,
                  });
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
                <Icon name="shield" /> Pagamento seguro Pay4all (é-Kwanza ·
                Multicaixa Express)
              </li>
              <li>
                <Icon name="refresh" /> 14 dias para trocas e devoluções
              </li>
              <li>
                <Icon name="check" /> Produto original Bullpadel com garantia
                oficial
              </li>
            </ul>
          </div>
        </div>

        <div className="pdp-tabs">
          <div className="pdp-tabs__nav">
            {/*  <button className={tab === "desc" ? "active" : ""} onClick={() => setTab("desc")}>Descrição</button> */}
            <button
              className={tab === "specs" ? "active" : ""}
              onClick={() => setTab("specs")}
            >
              Especificações
            </button>
            <button
              className={tab === "ship" ? "active" : ""}
              onClick={() => setTab("ship")}
            >
              Envio & Devoluções
            </button>
          </div>
          <div className={`pdp-tab-panel ${tab === "desc" ? "active" : ""}`}>
            <p>
              {p.desc ||
                "Produto Bullpadel original. Disponível na Padel4um, a loja de padel de referência em Angola e clube no Hotel Fórum, Luanda."}
            </p>
          </div>
          {tab === "specs" && (
            <div className="pdp-tab-panel active">
              {p.specs && Object.keys(p.specs).length > 0 ? (
                <table className="spec-table">
                  <tbody>
                    {Object.entries(p.specs).map(([k, v]) => (
                      <tr key={k}>
                        <td>{k}</td>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>Especificações disponíveis em breve.</p>
              )}
            </div>
          )}
          <div className={`pdp-tab-panel ${tab === "ship" ? "active" : ""}`}>
            <p>
              <b>Entrega em Luanda.</b> Entregas em Luanda em 24–48h úteis. Para
              outras províncias, consulta disponibilidade antes de efetuar a
              encomenda.
            </p>
            <p style={{ marginTop: 14 }}>
              <b>Trocas e devoluções.</b> Tens 14 dias para trocar ou devolver
              qualquer artigo nas condições originais. Reembolso garantido pelo
              mesmo método de pagamento Pay4all.
            </p>
            <p style={{ marginTop: 14 }}>
              <b>Garantia.</b> Todos os produtos Bullpadel são originais e
              cobertos pela garantia oficial do fabricante.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
