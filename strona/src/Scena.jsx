import { useElementSize } from "@mantine/hooks";
import { KOLORY, liczba } from "./format.js";
import { SYLWETKI } from "./sylwetki.jsx";

const TEKST = "#212529";

function Podpis({ x, y, anchor, litera, indeks, wartosc }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={15} fill={TEKST} paintOrder="stroke" stroke="white"
          strokeWidth={5} strokeLinejoin="round">
      <tspan fontWeight={800}>{litera}</tspan>
      {indeks && <tspan fontWeight={800} fontSize={11} dy={4}>{indeks}</tspan>}
      <tspan dy={indeks ? -4 : 0}> = {liczba(wartosc)} N</tspan>
    </text>
  );
}

export default function Scena({ pojazd, sily }) {
  const { ref, width } = useElementSize();
  const waska = width > 0 && width < 480;
  const alfa = (sily.alfa * Math.PI) / 180;
  const s = Math.sin(alfa);
  const c = Math.cos(alfa);
  const obroc = ([x, y]) => [x * c - y * s, x * s + y * c];

  const syl = SYLWETKI[pojazd];
  const xs = syl.bryly.flat().map((p) => p[0]);
  const ys = syl.bryly.flat().map((p) => p[1]);
  const przod = Math.max(...xs);
  const tyl = Math.min(...xs);
  const L = przod - tyl;
  const H = Math.max(...ys);
  const a = 0.25 * L;
  const R = przod + a + 0.06 * L;

  const S = obroc([0, 0.45 * H]);
  const lewy = obroc([-R, 0]);
  const prawy = obroc([R, 0]);
  const dol = Math.min(lewy[1], S[1] - a) - (waska ? 0.26 : 0.14) * L;
  const gora = Math.max(prawy[1], obroc([przod + a, 0.85 * H])[1], obroc([tyl, H])[1]) + (waska ? 0.28 : 0.16) * L;

  const W = waska ? 420 : 620;
  const margines = 105;
  const skala = (W - 2 * margines) / (prawy[0] - lewy[0]);
  const wysokosc = (gora - dol) * skala;
  const px = ([x, y]) => [margines + (x - lewy[0]) * skala, (gora - y) * skala];
  const sciezka = (punkty) => punkty.map((p) => px(obroc(p)).join(",")).join(" ");

  const strzalki = [
    { id: "F_c", od: obroc([przod, 0.3 * H]), do: obroc([przod + a, 0.3 * H]) },
    { id: "F_a", od: obroc([przod + a, 0.85 * H]), do: obroc([przod, 0.85 * H]) },
    { id: "F_g", od: obroc([tyl, 0.15 * H]), do: obroc([tyl - a, 0.15 * H]) },
    { id: "m_g", od: S, do: [S[0], S[1] - a] },
  ];
  const punkt = (id, ktory) => px(strzalki.find((x) => x.id === id)[ktory]);
  const fc = punkt("F_c", "do");
  const fa = punkt("F_a", "od");
  const fg = punkt("F_g", "do");
  const mg = punkt("m_g", "do");

  const r = 0.42 * L;
  const luk = Array.from({ length: 21 }, (_, i) => (alfa * i) / 20)
    .map((u) => px([lewy[0] + r * Math.cos(u), lewy[1] + r * Math.sin(u)]).join(","))
    .join(" ");
  const [lx, ly] = px(lewy);
  const [prx, pry] = px(prawy);

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${wysokosc}`} width="100%" role="img" style={{ display: "block" }}
         aria-label={`Siły działające na pojazd ${pojazd} na drodze o nachyleniu ${liczba(sily.alfa, 1)} stopnia`}>
      <defs>
        {Object.entries(KOLORY).map(([id, kolor]) => (
          <marker key={id} id={`grot-${id}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5"
                  markerHeight="4.5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={kolor} />
          </marker>
        ))}
        <linearGradient id="grunt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e9ecef" />
          <stop offset="100%" stopColor="#f8f9fa" />
        </linearGradient>
      </defs>

      <polygon points={[px(lewy), px(prawy), px([prawy[0], dol]), px([lewy[0], dol])].map((p) => p.join(",")).join(" ")}
               fill="url(#grunt)" />
      <line x1={lx} y1={ly} x2={prx} y2={pry} stroke="#495057" strokeWidth={5} strokeLinecap="round" />

      {alfa > 0 && (
        <g>
          <line x1={lx} y1={ly} x2={lx + 0.55 * L * skala} y2={ly} stroke="#adb5bd" strokeDasharray="5 4" />
          <polyline points={luk} fill="none" stroke={KOLORY.F_g} strokeWidth={2} />
          <text x={waska ? lx : lx + 0.05 * L * skala} y={ly + 22} textAnchor={waska ? "middle" : "start"} fontSize={14}
                fill={TEKST}>α = {liczba(sily.alfa, 1)}°</text>
        </g>
      )}

      {syl.bryly.map((b, i) => (
        <polygon key={`b${i}`} points={sciezka(b)} fill="#e7f5ff" stroke="#1c7ed6" strokeWidth={2} strokeLinejoin="round" />
      ))}
      {syl.szyby.map((b, i) => (
        <polygon key={`s${i}`} points={sciezka(b)} fill="white" stroke="#1c7ed6" strokeWidth={1.5} strokeLinejoin="round" />
      ))}
      {syl.kola.map(([x, rk], i) => {
        const [cx, cy] = px(obroc([x, rk]));
        return (
          <g key={`k${i}`}>
            <circle cx={cx} cy={cy} r={rk * skala} fill="#343a40" />
            <circle cx={cx} cy={cy} r={0.4 * rk * skala} fill="#ced4da" />
          </g>
        );
      })}

      {strzalki.map((st) => {
        const [x1, y1] = px(st.od);
        const [x2, y2] = px(st.do);
        return <line key={st.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke={KOLORY[st.id]} strokeWidth={3.5}
                     markerEnd={`url(#grot-${st.id})`} />;
      })}
      <circle cx={px(S)[0]} cy={px(S)[1]} r={5} fill="white" stroke={TEKST} strokeWidth={2} />

      <Podpis x={fc[0] + 10} y={fc[1] + 20} anchor="start" litera="F" indeks="c" wartosc={sily.F_c} />
      <Podpis x={fa[0] + 10} y={fa[1] - 10} anchor="start" litera="F" indeks="a" wartosc={sily.F_a} />
      <Podpis x={fg[0] - 10} y={fg[1] - 10} anchor="end" litera="F" indeks="g" wartosc={sily.F_g} />
      <Podpis x={mg[0]} y={mg[1] + 22} anchor="middle" litera="m·g" wartosc={sily.m_g} />
    </svg>
  );
}
