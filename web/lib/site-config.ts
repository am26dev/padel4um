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
    titleLine1: "Equipa-te com a",
    titleLine2Em: "Bullpadel",
    text: "Raquetes, têxtil, calçado e acessórios da marca de referência. Produtos originais, entregues em toda a Angola.",
    primary: { label: "Ver loja", href: "/loja" },
    secondary: { label: "Produto da semana", href: "#produto-semana" },
  },
  {
    tag: "Clube Padel4um · Hotel Fórum, Luanda",
    accent: "green",
    bg: PHO + "comunidade.jpg",
    titleLine1: "Bem-vindo ao",
    titleLine2Em: "Padel4um",
    text: "2 campos Mondo WPT, aulas com treinadores certificados e uma comunidade de padel a crescer em Luanda. Joga e evolui connosco.",
    primary: { label: "Reservar campo", href: "/reservas" },
    secondary: { label: "Marcar aula", href: "/aulas" },
  },
  {
    tag: "Nova coleção têxtil",
    accent: "green",
    bg: PHO + "treino.jpg",
    titleLine1: "Estilo dentro e",
    titleLine2Em: "fora do court",
    text: "T-shirts, regatas, saias e calções Bullpadel. Conforto técnico para jogar e representar o teu clube.",
    primary: { label: "Ver têxtil", href: "/loja?cat=tshirts" },
    secondary: { label: "Ver saldos", href: "/loja?sale=1" },
  },
];

export type NavChild = { label: string; href: string; strong?: boolean };
export type NavItem = { label: string; href: string; children?: NavChild[] };

export const NAV: NavItem[] = [
  { label: "Padel4um", href: "/" },
  {
    label: "Loja de Padel",
    href: "/loja",
    children: [
      ...CATEGORIES.map((c) => ({ label: c.label, href: `/loja?cat=${c.id}` })),
      { label: "Ver toda a loja", href: "/loja", strong: true },
    ],
  },
  { label: "Campos", href: "/clube" },
  { label: "Serviços", href: "/servicos" },
  { label: "Parceiros & Marcas", href: "/parceiros" },
  { label: "Sobre nós", href: "/sobre" },
  { label: "Contacto", href: "/contactos" },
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
