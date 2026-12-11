import { CATEGORIES } from "./products";

const PHO = "/assets/img/photos/";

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
    primary: { label: "Ver têxtil", href: "/loja?cat=tshirts" },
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
      ...CATEGORIES.map((c) => ({ label: c.label, href: `/loja?cat=${c.id}` })),
      { label: "Ver toda a loja", href: "/loja", strong: true },
    ],
  },
  { label: "Apoio à compra", href: "/contactos" },
  { label: "Padel4All", href: PADEL4ALL_URL },
];

export const CAT_IMG: Record<string, string> = {
  raquetes: "/assets/img/photos/loja-raquetes.jpg",
  tshirts: "/assets/img/products/02.jpg",
  saia: "/assets/img/products/6.jpg",
  sacos: "/assets/img/photos/sacos-parede.jpg",
  calcao: "/assets/img/products/12.jpg",
  bolas: "/assets/img/photos/jogo.jpg",
};

export const CAT_ORDER = ["raquetes", "tshirts", "saia", "sacos", "calcao", "bolas"];
