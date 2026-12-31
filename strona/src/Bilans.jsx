import { Text } from "@mantine/core";
import { KOLORY, liczba } from "./format.js";
import { NazwaInfo } from "./Info.jsx";
import styl from "./Bilans.module.css";

function stanPojazdu(sily, vKoncowa) {
  if (vKoncowa < 0.1) return { opis: "pojazd stoi (model nie pozwala na cofanie)", kolor: "red.7" };
  if (Math.abs(sily.F_wyp) < 1) return { opis: "prędkość stała", kolor: "teal.7" };
  if (sily.F_wyp < 0) return { opis: "pojazd zwalnia", kolor: "red.7" };
  return { opis: "pojazd przyspiesza", kolor: "blue.7" };
}

function Skladnik({ nazwa, wartosc, kolor, kolorWartosci, podpis }) {
  return (
    <div style={{ minWidth: 0 }}>
      <Text size="sm" fw={600}>
        {kolor && <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 4, background: kolor,
                                 marginRight: 6, verticalAlign: "middle" }} />}
        {nazwa}
      </Text>
      <Text fz={22} fw={800} mt={2} c={kolorWartosci} style={{ whiteSpace: "nowrap" }}>
        {liczba(wartosc)} <Text span size="sm" c="dimmed" fw={500}>N</Text>
      </Text>
      {podpis && <Text size="xs" fw={600} c={kolorWartosci}>{podpis}</Text>}
    </div>
  );
}

function Znak({ children }) {
  return <Text fz={20} c="dimmed" aria-hidden="true" style={{ alignSelf: "center" }}>{children}</Text>;
}

export default function Bilans({ sily, vKoncowa }) {
  const stan = stanPojazdu(sily, vKoncowa);
  return (
    <div className={styl.karta}>
      <NazwaInfo nazwa="Bilans sił" fw={700} mb={10} symbol={<>
        <div>F<sub>c</sub> − F<sub>a</sub> − F<sub>g</sub> = m·dv/dt</div>
        <div>F<sub>a</sub> = k·A·v²</div>
        <div>F<sub>g</sub> = m·g·sin α</div>
      </>} />
      <div className={styl.siatka}>
        <span className={styl.puste} />
        <Skladnik nazwa="Siła ciągu" wartosc={sily.F_c} kolor={KOLORY.F_c} />
        <Znak>−</Znak>
        <Skladnik nazwa="Opór powietrza" wartosc={sily.F_a} kolor={KOLORY.F_a} />
        <Znak>−</Znak>
        <Skladnik nazwa="Siła ściągająca" wartosc={sily.F_g} kolor={KOLORY.F_g} />
        <Znak>=</Znak>
        <Skladnik nazwa="Wypadkowa" wartosc={sily.F_wyp} kolorWartosci={stan.kolor}
                  podpis={stan.opis} />
      </div>
    </div>
  );
}
