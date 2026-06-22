export function kz(n: number) {
  return new Intl.NumberFormat("pt-AO", { maximumFractionDigits: 0 }).format(Math.round(n)) + " Kz";
}
