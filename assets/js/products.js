/* ==========================================================================
   PADEL4UM — Catálogo (fotos reais Bullpadel + merch do clube)
   Preços em Kwanzas (AOA).
   ========================================================================== */

const CATEGORIES = [
  { id: "raquetes",   label: "Raquetes" },
  { id: "bolas",      label: "Bolas" },
  { id: "sacos",      label: "Pastas & Sacos" },
  { id: "tshirts",    label: "T-shirts & Regatas" },
  { id: "calcao",     label: "Calção" },
  { id: "saia",       label: "Saias" },
  { id: "calcado",    label: "Calçado" },
  { id: "acessorios", label: "Acessórios" },
];

const IMG = "assets/img/products/";

function P(o) {
  return Object.assign({
    brand: "Bullpadel", gender: "unisex", rating: 4.7, reviews: 18,
    stock: 15, isNew: false, line: "Coleção Bullpadel", colors: null, sizes: null, badge: null, oldPrice: null,
  }, o);
}

const PRODUCTS = [
  /* ---------------- T-SHIRTS & REGATAS ---------------- */
  P({ id: "tshirt-tech-vermelha", name: "T-shirt Técnica Bullpadel Vermelha", category: "tshirts", gender: "homem",
      price: 28500, oldPrice: 34000, rating: 4.8, reviews: 42, badge: "sale", img: IMG+"02.jpg",
      sizes: ["S","M","L","XL","XXL"], colors: ["Vermelho"],
      desc: "T-shirt técnica de competição Bullpadel em tecido respirável de secagem rápida. Liberdade total de movimento no court.",
      specs: { Material: "Poliéster técnico", Tecnologia: "Dry-fit anti-humidade", Corte: "Athletic fit", Lavagem: "Máquina 30°" } }),
  P({ id: "tshirt-tech-preta", name: "T-shirt Técnica Bullpadel Preta", category: "tshirts", gender: "homem",
      price: 28500, rating: 4.8, reviews: 37, isNew: true, badge: "new", img: IMG+"04.jpg",
      sizes: ["S","M","L","XL","XXL"], colors: ["Preto"],
      desc: "T-shirt técnica Bullpadel preta com detalhes em contraste. Tecido leve e respirável para o máximo desempenho.",
      specs: { Material: "Poliéster técnico", Tecnologia: "Dry-fit", Corte: "Athletic fit", Lavagem: "Máquina 30°" } }),
  P({ id: "tshirt-tech-branca", name: "T-shirt Técnica Bullpadel Branca", category: "tshirts", gender: "homem",
      price: 28500, rating: 4.7, reviews: 29, img: IMG+"11.jpg",
      sizes: ["S","M","L","XL","XXL"], colors: ["Branco"],
      desc: "T-shirt técnica Bullpadel branca, clássica e versátil. Conforto e respirabilidade durante todo o jogo.",
      specs: { Material: "Poliéster técnico", Tecnologia: "Dry-fit", Corte: "Athletic fit", Lavagem: "Máquina 30°" } }),
  P({ id: "tshirt-tech-branca-2", name: "T-shirt Técnica Bullpadel Performance", category: "tshirts", gender: "homem",
      price: 31000, oldPrice: 36000, rating: 4.8, reviews: 21, badge: "sale", img: IMG+"26.jpg",
      sizes: ["S","M","L","XL"], colors: ["Branco/Preto"],
      desc: "Versão Performance com painéis de ventilação nas mangas. Para quem joga ao mais alto nível.",
      specs: { Material: "Poliéster técnico", Tecnologia: "Mesh de ventilação", Corte: "Athletic fit", Lavagem: "Máquina 30°" } }),
  P({ id: "regata-laranja", name: "Regata Bullpadel Mulher Laranja", category: "tshirts", gender: "mulher",
      price: 26000, oldPrice: 31000, rating: 4.9, reviews: 33, badge: "sale", img: IMG+"01.jpg",
      sizes: ["XS","S","M","L","XL"], colors: ["Laranja"],
      desc: "Regata feminina Bullpadel em tecido elástico e leve, com corte desportivo costas nadador. Frescura e liberdade de movimento.",
      specs: { Material: "Poliéster/Elastano", Tecnologia: "Dry-fit", Corte: "Costas nadador", Lavagem: "Máquina 30°" } }),
  P({ id: "regata-preta", name: "Regata Bullpadel Mulher Preta", category: "tshirts", gender: "mulher",
      price: 26000, rating: 4.8, reviews: 27, isNew: true, badge: "new", img: IMG+"05.jpg",
      sizes: ["XS","S","M","L","XL"], colors: ["Preto"],
      desc: "Regata feminina preta com painel em contraste. Tecido técnico de secagem rápida para o teu melhor jogo.",
      specs: { Material: "Poliéster/Elastano", Tecnologia: "Dry-fit", Corte: "Costas nadador", Lavagem: "Máquina 30°" } }),
  P({ id: "regata-branca", name: "Regata Bullpadel Mulher Branca", category: "tshirts", gender: "mulher",
      price: 26000, rating: 4.7, reviews: 19, img: IMG+"09.jpg",
      sizes: ["XS","S","M","L","XL"], colors: ["Branco"],
      desc: "Regata feminina branca, leve e elegante. O essencial para treinar e competir com estilo.",
      specs: { Material: "Poliéster/Elastano", Tecnologia: "Dry-fit", Corte: "Costas nadador", Lavagem: "Máquina 30°" } }),

  /* ---------------- CALÇÃO ---------------- */
  P({ id: "calcao-preto", name: "Calção Técnico Bullpadel Preto", category: "calcao", gender: "homem",
      price: 24000, oldPrice: 29000, rating: 4.7, reviews: 31, badge: "sale", img: IMG+"12.jpg",
      sizes: ["S","M","L","XL","XXL"], colors: ["Preto"],
      desc: "Calção técnico Bullpadel com tecido elástico e leve, ideal para a competição. Conforto e mobilidade total.",
      specs: { Material: "Poliéster elástico", Bolsos: "Laterais", Corte: "Regular", Lavagem: "Máquina 30°" } }),
  P({ id: "calcao-branco", name: "Calção Técnico Bullpadel Branco", category: "calcao", gender: "homem",
      price: 24000, rating: 4.6, reviews: 16, img: IMG+"18.jpg",
      sizes: ["S","M","L","XL"], colors: ["Branco"],
      desc: "Calção técnico branco Bullpadel, leve e fresco. Perfeito para os dias quentes de Luanda no court.",
      specs: { Material: "Poliéster elástico", Bolsos: "Laterais", Corte: "Regular", Lavagem: "Máquina 30°" } }),

  /* ---------------- SAIAS ---------------- */
  P({ id: "saia-preta", name: "Saia-Calção Bullpadel Mulher Preta", category: "saia", gender: "mulher",
      price: 27000, oldPrice: 32000, rating: 4.9, reviews: 38, badge: "sale", img: IMG+"06.jpg",
      sizes: ["XS","S","M","L","XL"], colors: ["Preto"],
      desc: "Saia-calção feminina Bullpadel com short interior e bolso para bola. Liberdade de movimento e estilo no court.",
      specs: { Material: "Poliéster/Elastano", Interior: "Short com bolso p/ bola", Corte: "Feminino", Lavagem: "Máquina 30°" } }),
  P({ id: "saia-branca", name: "Saia-Calção Bullpadel Mulher Branca", category: "saia", gender: "mulher",
      price: 27000, rating: 4.8, reviews: 24, isNew: true, badge: "new", img: IMG+"08.jpg",
      sizes: ["XS","S","M","L","XL"], colors: ["Branco"],
      desc: "Saia-calção branca com short interior. Elegância e função para treino e competição.",
      specs: { Material: "Poliéster/Elastano", Interior: "Short com bolso p/ bola", Corte: "Feminino", Lavagem: "Máquina 30°" } }),

  /* ---------------- PASTAS & SACOS (merch Padel4um) ---------------- */
  P({ id: "tote-padel4um-preto", name: "Tote Bag Padel4um Club Preta", category: "sacos", gender: "unisex", brand: "Padel4um",
      price: 9500, rating: 4.9, reviews: 52, isNew: true, badge: "top", img: IMG+"saco-1.jpg", line: "Merch Padel4um",
      colors: ["Preto"],
      desc: "Saco tote oficial do clube Padel4um em algodão resistente. Leva o teu equipamento com a identidade do clube.",
      specs: { Material: "Algodão canvas", Tipo: "Tote bag", Estampa: "Logo Padel4um", Uso: "Treino / dia-a-dia" } }),
  P({ id: "tote-padel4um-vermelho", name: "Tote Bag Padel4um Club Edição Vermelha", category: "sacos", gender: "unisex", brand: "Padel4um",
      price: 9500, rating: 4.8, reviews: 30, img: IMG+"saco-5.jpg", line: "Merch Padel4um",
      colors: ["Preto/Vermelho"],
      desc: "Edição especial do tote Padel4um com logótipo a vermelho. Estilo e clube no mesmo saco.",
      specs: { Material: "Algodão canvas", Tipo: "Tote bag", Estampa: "Logo Padel4um vermelho", Uso: "Treino / dia-a-dia" } }),
];

/* destaques */
const FEATURED_IDS = ["tshirt-tech-vermelha", "regata-laranja", "saia-preta", "tote-padel4um-preto", "calcao-preto", "tshirt-tech-preta", "regata-preta", "tshirt-tech-branca-2"];
const NEW_IDS = ["tshirt-tech-preta", "regata-preta", "saia-branca", "tote-padel4um-preto"];
const PRODUCT_OF_WEEK = "tshirt-tech-vermelha";

/* Hero (4 slides) com fotos reais */
const PHO = "assets/img/photos/";
const HERO_SLIDES = [
  { tag: "Clube Padel4um · Hotel Fórum, Luanda", accent: "green", bg: PHO+"comunidade.jpg",
    title: ["Bem-vindo ao", "<em>Padel4um</em>"],
    text: "Muito mais do que uma loja — o ponto de encontro da comunidade de padel de Angola. Joga, equipa-te e evolui connosco.",
    primary: { label: "Reservar campo", href: "reservas.html" },
    secondary: { label: "Conhecer o clube", href: "clube.html" } },
  { tag: "Loja oficial Bullpadel em Angola", accent: "blue", bg: PHO+"loja-raquetes.jpg",
    title: ["Equipa-te com a", "<em>Bullpadel</em>"],
    text: "Raquetes, têxtil, calçado e acessórios da marca de referência. Produtos originais, entregues em toda a Angola.",
    primary: { label: "Ver loja", href: "loja.html" },
    secondary: { label: "Produto da semana", href: "#produto-semana" } },
  { tag: "Aulas para todos os níveis", accent: "green", bg: PHO+"jogo.jpg",
    title: ["Joga e", "<em>evolui</em> connosco"],
    text: "Do iniciante ao competição. Aulas individuais e de grupo com treinadores certificados nos nossos campos Mondo WPT.",
    primary: { label: "Marcar aula", href: "aulas.html" },
    secondary: { label: "Ver serviços", href: "aulas.html" } },
  { tag: "Nova coleção têxtil", accent: "green", bg: PHO+"treino.jpg",
    title: ["Estilo dentro e", "<em>fora do court</em>"],
    text: "T-shirts, regatas, saias e calções Bullpadel. Conforto técnico para jogar e representar o teu clube.",
    primary: { label: "Ver têxtil", href: "loja.html?cat=tshirts" },
    secondary: { label: "Ver saldos", href: "loja.html?sale=1" } },
];

window.PADEL = { CATEGORIES, PRODUCTS, FEATURED_IDS, NEW_IDS, PRODUCT_OF_WEEK, HERO_SLIDES };
