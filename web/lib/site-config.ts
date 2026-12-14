const PHO = "/assets/img/photos/";

const CATEGORY_IDS = {
  raquetes: "139361345",
  tshirts: "175355711",
  saia: "154723593",
  sacos: "139500609",
  calcao: "175355711",
  bolas: "133308855",
  calcado: "154811055",
} as const;

export function resolveShopCategory(category: string | null) {
  if (!category) return "";
  if (Object.prototype.hasOwnProperty.call(CATEGORY_IDS, category)) {
    return CATEGORY_IDS[category as keyof typeof CATEGORY_IDS];
  }
  return category;
}

export const SHOP_CATEGORIES = [
  { id: CATEGORY_IDS.raquetes, label: "Raquetes de padel", image: PHO + "loja-raquetes.jpg" },
  { id: CATEGORY_IDS.tshirts, label: "Têxtil", image: "/assets/img/products/02.jpg" },
  { id: CATEGORY_IDS.saia, label: "Roupa feminina", image: "/assets/img/products/6.jpg" },
  { id: CATEGORY_IDS.sacos, label: "Pastas", image: PHO + "sacos-parede.jpg" },
  { id: CATEGORY_IDS.calcado, label: "Calçado", image: "/assets/img/products/shoe-comfort.jpg" },
  { id: CATEGORY_IDS.bolas, label: "Bolas de padel", image: PHO + "jogo.jpg" },
];

export type HeroSlide = {
  tag: string;
  accent: "green" | "blue" | "red" | "yellow";
  bg: string;
  titleLine1: string;
  titleLine2Em: string;
  text: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    tag: "Loja oficial Bullpadel em Angola",
    accent: "blue",
    bg: PHO + "loja-raquetes.jpg",
    titleLine1: "Loja de Padel",
    titleLine2Em: "Bullpadel",
    text: "Raquetes, têxtil, calçado e acessórios da marca de referência. Produtos originais, entregues em toda a Angola.",
    primary: { label: "Ver loja", href: "/loja" },
    secondary: { label: "Ver categorias", href: "#categorias" },
  },
  {
    tag: "Nova coleção têxtil",
    accent: "blue",
    bg: PHO + "treino.jpg",
    titleLine1: "Estilo dentro e",
    titleLine2Em: "fora do court",
    text: "T-shirts, regatas, saias e calções Bullpadel. Conforto técnico para jogar e treinar.",
    primary: { label: "Ver têxtil", href: "/loja?cat=" + CATEGORY_IDS.tshirts },
    secondary: { label: "Ver catálogo", href: "/loja" },
  },
];

export type NavChild = { label: string; href: string; strong?: boolean };
export type NavItem = { label: string; href: string; children?: NavChild[] };

export const PADEL4ALL_URL = "https://react.padel4all.ao";

export const NAV: NavItem[] = [
  {
    label: "Loja de Padel",
    href: "/loja",
    children: [
      ...SHOP_CATEGORIES.map((c) => ({ label: c.label, href: `/loja?cat=${c.id}` })),
      { label: "Ver toda a loja", href: "/loja", strong: true },
    ],
  },
  { label: "Apoio à compra", href: "/contactos" },
  { label: "Padel4All", href: PADEL4ALL_URL },
];
