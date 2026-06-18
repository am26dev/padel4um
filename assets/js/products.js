/* ==========================================================================
   PADEL4UM — Catálogo de produtos (fornecedor oficial: Bullpadel)
   Preços em Kwanzas (AOA). Dados de demonstração editáveis.
   ========================================================================== */

const CATEGORIES = [
  { id: "raquetes",    label: "Raquetes",     icon: "racket" },
  { id: "calcado",     label: "Calçado",      icon: "shoe" },
  { id: "textil",      label: "Têxtil",       icon: "shirt" },
  { id: "sacos",       label: "Sacos & Mochilas", icon: "bag" },
  { id: "bolas",       label: "Bolas",        icon: "ball" },
  { id: "acessorios",  label: "Acessórios",   icon: "grip" },
];

const LINES = ["Proline", "Performance", "Tourline", "Next", "Cloud", "LTD Collection", "Premier Padel", "Junior"];

/* helper to keep data compact */
function P(o) {
  return Object.assign({
    brand: "Bullpadel", gender: "unisex", rating: 4.6, reviews: 24,
    stock: 12, isNew: false, colors: ["Azul"], sizes: null, line: "Performance",
  }, o);
}

const PRODUCTS = [
  /* ---------------- RAQUETES ---------------- */
  P({ id: "vertex-04-finestra", name: "Bullpadel Vertex 04 Finestra", category: "raquetes", line: "Proline",
      price: 289000, oldPrice: 339000, rating: 4.9, reviews: 64, isNew: true, badge: "top",
      art: "racket", accent: "#c8f031",
      desc: "A raquete de potência de referência do circuito Premier Padel. Formato diamante, núcleo BlackEva MultiEVA e superfície de carbono Carbon 12K para o máximo de potência sem comprometer o controlo.",
      specs: { Formato: "Diamante", Peso: "360–375 g", Balanço: "Alto", Núcleo: "BlackEva MultiEVA", Cara: "Carbon 12K", Nível: "Avançado / Competição" },
      colors: ["Preto/Lima", "Azul"] }),
  P({ id: "hack-04", name: "Bullpadel Hack 04", category: "raquetes", line: "Proline",
      price: 305000, oldPrice: null, rating: 4.9, reviews: 88, isNew: true, badge: "new",
      art: "racket", accent: "#1b50a0",
      desc: "A escolha de Paquito Navarro. Equilíbrio entre potência e maneabilidade com tecnologia Air Release System e superfície rugosa Xtend Carbon 12K para o máximo efeito.",
      specs: { Formato: "Diamante", Peso: "360–375 g", Balanço: "Médio-Alto", Núcleo: "MultiEVA", Cara: "Xtend Carbon 12K", Nível: "Avançado" },
      colors: ["Azul/Preto"] }),
  P({ id: "vertex-04-w", name: "Bullpadel Vertex 04 Woman", category: "raquetes", line: "Proline", gender: "mulher",
      price: 265000, oldPrice: 299000, rating: 4.8, reviews: 41, badge: "sale",
      art: "racket", accent: "#e23b4e",
      desc: "Versão feminina da Vertex 04, mais leve e com balanço ajustado para velocidade de braço. Potência de elite num formato confortável.",
      specs: { Formato: "Lágrima", Peso: "350–365 g", Balanço: "Médio", Núcleo: "BlackEva", Cara: "Carbon 12K", Nível: "Avançado" },
      colors: ["Coral", "Lila"] }),
  P({ id: "neuron-04", name: "Bullpadel Neuron 04", category: "raquetes", line: "Performance",
      price: 232000, oldPrice: null, rating: 4.7, reviews: 35,
      art: "racket", accent: "#2d6cc9",
      desc: "Formato redondo e ponto doce amplo. Ideal para quem procura controlo, conforto e prevenção de lesões com a tecnologia Vibradrive.",
      specs: { Formato: "Redondo", Peso: "355–370 g", Balanço: "Baixo", Núcleo: "MultiEVA", Cara: "Carbon", Nível: "Intermédio" },
      colors: ["Azul/Branco"] }),
  P({ id: "ionic-power", name: "Bullpadel Ionic Power", category: "raquetes", line: "Performance",
      price: 198000, oldPrice: 224000, rating: 4.6, reviews: 52, badge: "sale",
      art: "racket", accent: "#aed31f",
      desc: "Potência acessível para o jogador intermédio. Formato lágrima versátil que oferece um bom equilíbrio entre ataque e defesa.",
      specs: { Formato: "Lágrima", Peso: "360–375 g", Balanço: "Médio", Núcleo: "EVA", Cara: "Fibra de vidro / Carbono", Nível: "Intermédio" },
      colors: ["Verde/Preto"] }),
  P({ id: "tourline-23", name: "Bullpadel Tour 23", category: "raquetes", line: "Tourline",
      price: 124000, oldPrice: 149000, rating: 4.5, reviews: 73, badge: "sale",
      art: "racket", accent: "#f5d300",
      desc: "A porta de entrada perfeita ao padel de qualidade. Leve, equilibrada e tolerante — feita para aprender e evoluir sem lesões.",
      specs: { Formato: "Redondo", Peso: "350–365 g", Balanço: "Baixo", Núcleo: "EVA Soft", Cara: "Fibra de vidro", Nível: "Iniciante" },
      colors: ["Amarelo/Azul"] }),
  P({ id: "next-pro", name: "Bullpadel Next Pro", category: "raquetes", line: "Next",
      price: 156000, oldPrice: null, rating: 4.6, reviews: 28, isNew: true, badge: "new",
      art: "racket", accent: "#4d8be6",
      desc: "Tecnologia de gama alta num preço acessível. Excelente relação qualidade-preço para o jogador que sobe de nível.",
      specs: { Formato: "Lágrima", Peso: "355–370 g", Balanço: "Médio", Núcleo: "MultiEVA", Cara: "Carbono", Nível: "Intermédio" },
      colors: ["Azul"] }),
  P({ id: "elite-w", name: "Bullpadel Elite Woman", category: "raquetes", line: "Performance", gender: "mulher",
      price: 142000, oldPrice: null, rating: 4.5, reviews: 19,
      art: "racket", accent: "#e23b4e",
      desc: "Raquete feminina de controlo, leve e manejável. Conforto e precisão para um jogo consistente.",
      specs: { Formato: "Redondo", Peso: "345–360 g", Balanço: "Baixo", Núcleo: "EVA", Cara: "Carbono", Nível: "Intermédio" },
      colors: ["Lila/Branco"] }),
  P({ id: "junior-3", name: "Bullpadel Junior 3.0", category: "raquetes", line: "Junior", gender: "junior",
      price: 78000, oldPrice: 92000, rating: 4.7, reviews: 31, badge: "sale",
      art: "racket", accent: "#c8f031",
      desc: "Raquete específica para os mais novos: leve, segura e equilibrada para que aprendam com a técnica correta.",
      specs: { Formato: "Redondo", Peso: "330–345 g", Balanço: "Baixo", Núcleo: "EVA Soft", Cara: "Fibra de vidro", Nível: "Júnior" },
      colors: ["Azul/Lima"] }),

  /* ---------------- CALÇADO ---------------- */
  P({ id: "vertex-grip-shoe", name: "Bullpadel Vertex Grip 24", category: "calcado", line: "Performance", gender: "homem",
      price: 138000, oldPrice: 162000, rating: 4.8, reviews: 47, badge: "sale",
      art: "shoe", accent: "#1b50a0",
      desc: "Sapatilha de padel com sola espiga (fishbone) para máxima aderência em terra batida e tração nas mudanças de direção.",
      specs: { Tipo: "Espiga / Mista", Drop: "9 mm", Amortecimento: "EVA + gel calcanhar", Reforço: "Toe-cap anti-arrasto", Uso: "Outdoor / Indoor" },
      sizes: ["39","40","41","42","43","44","45"], colors: ["Azul/Lima"] }),
  P({ id: "next-pro-shoe", name: "Bullpadel Next Pro Shoe", category: "calcado", line: "Next", gender: "homem",
      price: 112000, oldPrice: null, rating: 4.6, reviews: 22, isNew: true, badge: "new",
      art: "shoe", accent: "#2d6cc9",
      desc: "Estabilidade e conforto a um preço acessível. Sola híbrida para todo o tipo de superfícies de padel.",
      specs: { Tipo: "Mista", Drop: "10 mm", Amortecimento: "EVA", Reforço: "Toe-cap", Uso: "Outdoor / Indoor" },
      sizes: ["40","41","42","43","44","45"], colors: ["Preto/Azul"] }),
  P({ id: "vertex-shoe-w", name: "Bullpadel Vertex Woman", category: "calcado", line: "Performance", gender: "mulher",
      price: 132000, oldPrice: 158000, rating: 4.7, reviews: 33, badge: "sale",
      art: "shoe", accent: "#e23b4e",
      desc: "Sapatilha feminina com forma específica, leve e com excelente sujeição lateral para mudanças de direção rápidas.",
      specs: { Tipo: "Espiga", Drop: "9 mm", Amortecimento: "EVA + gel", Reforço: "Toe-cap", Uso: "Outdoor" },
      sizes: ["36","37","38","39","40","41"], colors: ["Coral/Branco"] }),

  /* ---------------- TÊXTIL ---------------- */
  P({ id: "polo-tech", name: "Bullpadel Polo Técnico Mikan", category: "textil", line: "Performance", gender: "homem",
      price: 34000, oldPrice: 42000, rating: 4.7, reviews: 58, badge: "sale",
      art: "shirt", accent: "#c8f031",
      desc: "Polo técnico de competição em tecido respirável de secagem rápida. Liberdade de movimento total no court.",
      specs: { Material: "Poliéster técnico", Tecnologia: "Dry-fit anti-humidade", Corte: "Athletic fit", Lavagem: "Máquina 30°" },
      sizes: ["S","M","L","XL","XXL"], colors: ["Lima", "Azul-marinho", "Branco"] }),
  P({ id: "tshirt-w", name: "Bullpadel T-Shirt Evia Woman", category: "textil", line: "Performance", gender: "mulher",
      price: 29000, oldPrice: null, rating: 4.6, reviews: 27, isNew: true, badge: "new",
      art: "shirt", accent: "#e23b4e",
      desc: "T-shirt feminina técnica e leve com corte feminino e tecido elástico para o máximo conforto durante o jogo.",
      specs: { Material: "Poliéster/Elastano", Tecnologia: "Dry-fit", Corte: "Slim feminino", Lavagem: "Máquina 30°" },
      sizes: ["XS","S","M","L","XL"], colors: ["Coral", "Branco"] }),
  P({ id: "short-tech", name: "Bullpadel Calções Statera", category: "textil", line: "Performance", gender: "homem",
      price: 31000, oldPrice: 38000, rating: 4.5, reviews: 36, badge: "sale",
      art: "shorts", accent: "#1b50a0",
      desc: "Calções técnicos com bolsos para 2 bolas, tecido elástico e leve. Concebidos para a competição.",
      specs: { Material: "Poliéster elástico", Bolsos: "2 laterais p/ bolas", Corte: "Regular", Lavagem: "Máquina 30°" },
      sizes: ["S","M","L","XL","XXL"], colors: ["Azul-marinho", "Preto"] }),

  /* ---------------- SACOS ---------------- */
  P({ id: "paletero-vertex", name: "Bullpadel Paletero Vertex 24", category: "sacos", line: "Proline",
      price: 86000, oldPrice: 104000, rating: 4.8, reviews: 44, badge: "sale",
      art: "bag", accent: "#1b50a0",
      desc: "Paleteiro profissional com compartimento térmico para raquetes, secção para calçado e múltiplos bolsos. O saco oficial do circuito.",
      specs: { Capacidade: "3 raquetes", Compartimentos: "Térmico + calçado + valores", Alças: "Mochila + ombro", Material: "Poliéster reforçado" },
      colors: ["Azul/Lima"] }),
  P({ id: "mochila-next", name: "Bullpadel Mochila Next", category: "sacos", line: "Next",
      price: 52000, oldPrice: null, rating: 4.6, reviews: 21, isNew: true, badge: "new",
      art: "bag", accent: "#2d6cc9",
      desc: "Mochila compacta com porta-raquetes, ideal para o treino do dia-a-dia. Leve, resistente e versátil.",
      specs: { Capacidade: "1–2 raquetes", Compartimentos: "Principal + portátil + lateral", Alças: "Mochila acolchoada", Material: "Poliéster" },
      colors: ["Preto/Azul"] }),

  /* ---------------- BOLAS ---------------- */
  P({ id: "bolas-premier", name: "Bullpadel Premier Pro (caixa 24 tubos)", category: "bolas", line: "Premier Padel",
      price: 96000, oldPrice: 120000, rating: 4.9, reviews: 102, badge: "sale",
      art: "ball", accent: "#c8f031",
      desc: "A bola oficial do circuito Premier Padel. Caixa de 24 tubos (72 bolas) de competição com pressão e durabilidade homologadas FIP.",
      specs: { Conteúdo: "24 tubos / 72 bolas", Tipo: "Competição", Homologação: "FIP / Premier Padel", Pressão: "Alta durabilidade" },
      colors: ["Amarelo"] }),
  P({ id: "bolas-gb", name: "Bullpadel Gran Bull (3 bolas)", category: "bolas", line: "Performance",
      price: 5500, oldPrice: null, rating: 4.7, reviews: 64,
      art: "ball", accent: "#f5d300",
      desc: "Tubo de 3 bolas de treino com excelente relação qualidade-preço. Bom pique e durabilidade para o jogo recreativo.",
      specs: { Conteúdo: "1 tubo / 3 bolas", Tipo: "Treino", Homologação: "—", Pressão: "Standard" },
      colors: ["Amarelo"] }),

  /* ---------------- ACESSÓRIOS ---------------- */
  P({ id: "overgrip-pack", name: "Bullpadel Overgrips GB1604 (pack 12)", category: "acessorios", line: "Performance",
      price: 9800, oldPrice: 12500, rating: 4.8, reviews: 156, badge: "sale",
      art: "grip", accent: "#1b50a0",
      desc: "Pack de 12 overgrips perfurados e aderentes. Absorção do suor e tacto suave para uma pega segura durante todo o jogo.",
      specs: { Quantidade: "12 unidades", Tipo: "Perfurado", Espessura: "0,6 mm", Tacto: "Aderente seco" },
      colors: ["Sortido", "Preto", "Branco"] }),
  P({ id: "protector-racket", name: "Bullpadel Protetor de Raquete", category: "acessorios", line: "Performance",
      price: 4200, oldPrice: null, rating: 4.6, reviews: 73, isNew: true, badge: "new",
      art: "protector", accent: "#2d6cc9",
      desc: "Protetor transparente para a cabeça da raquete. Prolonga a vida útil da tua pá contra raspões nas paredes.",
      specs: { Material: "Policarbonato", Compatibilidade: "Universal", Adesivo: "3M de alta fixação", Cor: "Transparente" },
      colors: ["Transparente"] }),
  P({ id: "hesacore-grip", name: "Bullpadel Hesacore Tour Grip", category: "acessorios", line: "Performance",
      price: 16500, oldPrice: 19000, rating: 4.7, reviews: 41, badge: "sale",
      art: "grip", accent: "#aed31f",
      desc: "Punho ergonómico de estrutura hexagonal que reduz a tensão na mão e antebraço, prevenindo lesões e melhorando o controlo.",
      specs: { Tecnologia: "Hexagonal Hesacore", Benefício: "Menos epicondilite", Compatibilidade: "Universal", Inclui: "Grip + overgrip" },
      colors: ["Preto"] }),
];

/* destaques curados */
const FEATURED_IDS  = ["vertex-04-finestra", "hack-04", "vertex-grip-shoe", "paletero-vertex", "bolas-premier", "polo-tech", "neuron-04", "overgrip-pack"];
const NEW_IDS       = ["hack-04", "next-pro", "next-pro-shoe", "mochila-next", "tshirt-w", "protector-racket"];
const PRODUCT_OF_WEEK = "vertex-04-finestra";

/* Slides do hero (4) */
const HERO_SLIDES = [
  { tag: "Novidade 2025 · Premier Padel", accent: "lime", art: "racket", artColor: "#c8f031",
    title: ["Joga com a", "<em>potência</em> dos pros"],
    text: "A nova coleção Bullpadel Proline já chegou a Angola. Raquetes do circuito Premier Padel, entregues à tua porta.",
    primary: { label: "Ver raquetes", href: "loja.html?cat=raquetes" },
    secondary: { label: "Produto da semana", href: "#produto-semana" },
    bgText: "PADEL" },
  { tag: "Clube Padel4um · Hotel Fórum", accent: "blue", art: "court", artColor: "#2d6cc9",
    title: ["Reserva o teu", "<em>campo</em> em segundos"],
    text: "2 campos exteriores com superfície Mondo WPT no coração de Luanda. Marca online e vem jogar.",
    primary: { label: "Reservar campo", href: "reservas.html" },
    secondary: { label: "Conhecer o clube", href: "clube.html" },
    bgText: "CLUB" },
  { tag: "Saldos · até -25%", accent: "red", art: "shoe", artColor: "#e23b4e",
    title: ["Equipa-te", "<em>dos pés à pá</em>"],
    text: "Calçado, têxtil e acessórios Bullpadel com descontos imperdíveis. Stock limitado para toda a Angola.",
    primary: { label: "Ver saldos", href: "loja.html?sale=1" },
    secondary: { label: "Ver calçado", href: "loja.html?cat=calcado" },
    bgText: "SALE" },
  { tag: "Aulas para todos os níveis", accent: "yellow", art: "ball", artColor: "#f5d300",
    title: ["Aprende padel", "<em>com os melhores</em>"],
    text: "Do iniciante ao competição. Aulas individuais e de grupo com treinadores certificados no Padel4um.",
    primary: { label: "Marcar aula", href: "aulas.html" },
    secondary: { label: "Ver níveis", href: "aulas.html#niveis" },
    bgText: "LEARN" },
];

/* expor no browser */
window.PADEL = { CATEGORIES, LINES, PRODUCTS, FEATURED_IDS, NEW_IDS, PRODUCT_OF_WEEK, HERO_SLIDES };
