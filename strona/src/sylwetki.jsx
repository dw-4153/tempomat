export const SYLWETKI = {
  F1: {
    bryly: [[[-2.85, 0.2], [2.9, 0.15], [2.9, 0.28], [2.2, 0.32], [1.0, 0.48], [0.2, 0.55], [-0.1, 0.9],
             [-0.6, 0.9], [-0.9, 0.62], [-2.3, 0.62], [-2.4, 1.0], [-2.85, 1.0]]],
    szyby: [],
    kola: [[-1.9, 0.34], [1.7, 0.33]],
  },
  SUV: {
    bryly: [[[-2.35, 0.35], [-2.35, 1.45], [-2.15, 1.75], [0.75, 1.75], [1.45, 1.05], [2.25, 0.95],
             [2.4, 0.7], [2.4, 0.35]]],
    szyby: [[[-1.95, 1.12], [-1.95, 1.58], [0.65, 1.58], [1.2, 1.12]]],
    kola: [[-1.45, 0.38], [1.45, 0.38]],
  },
  TIR: {
    bryly: [[[-8.3, 1.1], [-8.3, 4.0], [5.0, 4.0], [5.0, 1.1]],
            [[-8.0, 0.75], [-8.0, 1.1], [8.2, 1.1], [8.2, 0.75]],
            [[5.4, 0.75], [5.4, 3.6], [7.6, 3.6], [8.2, 2.6], [8.2, 0.75]]],
    szyby: [[[6.9, 2.4], [6.9, 3.35], [7.5, 3.35], [7.95, 2.4]]],
    kola: [[-7.0, 0.5], [-5.8, 0.5], [-4.6, 0.5], [3.4, 0.5], [6.9, 0.5]],
  },
};

export function MiniSylwetka({ pojazd, szer = 84, wys = 34, kolor = "currentColor" }) {
  const s = SYLWETKI[pojazd];
  const xs = s.bryly.flat().map((p) => p[0]);
  const ys = s.bryly.flat().map((p) => p[1]);
  const x0 = Math.min(...xs);
  const L = Math.max(...xs) - x0;
  const H = Math.max(...ys);
  const skala = Math.min((szer - 4) / L, (wys - 4) / H);
  const dx = (szer - L * skala) / 2;
  const px = ([x, y]) => `${dx + (x - x0) * skala},${wys - 2 - y * skala}`;
  return (
    <svg width={szer} height={wys} viewBox={`0 0 ${szer} ${wys}`} aria-hidden="true">
      {s.bryly.map((b, i) => (
        <polygon key={i} points={b.map(px).join(" ")} fill={kolor} fillOpacity={0.15} stroke={kolor}
                 strokeWidth={1.5} strokeLinejoin="round" />
      ))}
      {s.kola.map(([x, r], i) => (
        <circle key={`k${i}`} cx={dx + (x - x0) * skala} cy={wys - 2 - r * skala} r={r * skala} fill={kolor} />
      ))}
    </svg>
  );
}
