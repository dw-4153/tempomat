export const KOLORY = {
  v: "#228be6",
  F_c: "#fd7e14",
  F_a: "#7950f2",
  F_g: "#12b886",
  m_g: "#868e96",
};

export function liczba(x, miejsca = 0) {
  if (Math.abs(x) < 0.5 * 10 ** -miejsca) x = 0;
  return new Intl.NumberFormat("pl-PL", {
    minimumFractionDigits: miejsca,
    maximumFractionDigits: miejsca,
    useGrouping: "always",
  })
    .format(x)
    .replace("-", "−");
}

export function skalaOsi(max) {
  const surowy = Math.max(max, 1e-9) / 4;
  const rzad = 10 ** Math.floor(Math.log10(surowy));
  const krok = [1, 2, 2.5, 5, 10].map((k) => k * rzad).find((k) => k >= surowy);
  const gora = Math.ceil(max / krok) * krok;
  const ticks = [];
  for (let x = 0; x <= gora + krok / 2; x += krok) ticks.push(+x.toFixed(6));
  return { gora, ticks };
}
