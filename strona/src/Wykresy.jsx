import { Group, Text } from "@mantine/core";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";
import { KOLORY, liczba, skalaOsi } from "./format.js";
import { NazwaInfo } from "./Info.jsx";

const SZARY = "#868e96";
const CZAS = [0, 50, 100, 150, 200, 250, 300];

function Wykres({ dane, klucz, nazwa, symbol, jednostka, miejsca, kolor, maks, linia, tGorka, ostatni }) {
  const { gora, ticks } = skalaOsi(maks);
  const podpisGorki = tGorka < 150 ? "insideBottomLeft" : "insideBottomRight";
  return (
    <div>
      <Group gap={8} align="baseline" mb={2}>
        <div style={{ width: 10, height: 10, borderRadius: 3, background: kolor, alignSelf: "center" }} />
        <NazwaInfo nazwa={nazwa} symbol={symbol} fw={700} />
        <Text size="xs" c="dimmed">[{jednostka}]</Text>
      </Group>
      <ResponsiveContainer width="100%" height={ostatni ? 196 : 170}>
        <AreaChart data={dane} syncId="tempomat" margin={{ top: 8, right: 16, left: 4, bottom: ostatni ? 22 : 0 }}>
          <defs>
            <linearGradient id={`wypelnienie-${klucz}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={kolor} stopOpacity={0.2} />
              <stop offset="100%" stopColor={kolor} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#f1f3f5" />
          <XAxis dataKey="t" type="number" domain={[0, 300]} ticks={CZAS} tickLine={false}
                 axisLine={{ stroke: "#dee2e6" }} tick={{ fontSize: 12, fill: SZARY }}
                 label={ostatni ? { value: "czas [s]", position: "insideBottom", offset: -16, fontSize: 12, fill: SZARY } : undefined} />
          <YAxis domain={[0, gora]} ticks={ticks} width={62} tickLine={false} axisLine={false}
                 tick={{ fontSize: 12, fill: SZARY }} tickFormatter={(x) => liczba(x, Number.isInteger(x) ? 0 : 1)} />
          <Tooltip
            separator=": "
            formatter={(w) => [`${liczba(w, miejsca)} ${jednostka}`, nazwa.toLowerCase()]}
            labelFormatter={(t) => `czas ${liczba(t, 1)} s`}
            contentStyle={{ borderRadius: 8, borderColor: "#dee2e6", fontSize: 13 }}
          />
          {linia && (
            <ReferenceLine y={linia.y} stroke="#adb5bd" strokeDasharray="5 4"
                           label={{ value: linia.tekst, position: "insideTopRight", fontSize: 12, fill: SZARY }} />
          )}
          <ReferenceLine x={tGorka} stroke="#adb5bd" strokeDasharray="2 3"
                         label={klucz === "v" ? { value: "wjazd na górkę", position: podpisGorki, fontSize: 12, fill: SZARY } : undefined} />
          <Area type="linear" dataKey={klucz} stroke={kolor} strokeWidth={2.5} fill={`url(#wypelnienie-${klucz})`}
                isAnimationActive={false} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Wykresy({ wynik, ustawienia }) {
  const dane = wynik.przebiegi;
  const p = wynik.parametry;
  const vMaks = Math.max(ustawienia.v_zad, ...dane.map((d) => d.v)) * 1.1;
  return (
    <>
      <Wykres dane={dane} klucz="v" nazwa="Prędkość" symbol="v" jednostka="km/h" miejsca={1} kolor={KOLORY.v}
              maks={vMaks} tGorka={ustawienia.t_gorka}
              linia={{ y: ustawienia.v_zad, tekst: `zadana ${ustawienia.v_zad} km/h` }} />
      <Wykres dane={dane} klucz="F_c" nazwa="Siła ciągu silnika" symbol={<>F<sub>c</sub></>} jednostka="N" miejsca={0}
              kolor={KOLORY.F_c} maks={p.F_c_max * 1.1} tGorka={ustawienia.t_gorka}
              linia={{ y: p.F_c_max, tekst: `maksimum ${liczba(p.F_c_max)} N` }} />
      <Wykres dane={dane} klucz="alfa" nazwa="Nachylenie drogi" symbol="α" jednostka="°" miejsca={1}
              kolor={KOLORY.F_g} maks={Math.max(ustawienia.kat, 1) * 1.2} tGorka={ustawienia.t_gorka} ostatni />
    </>
  );
}
