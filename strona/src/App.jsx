import { useEffect, useMemo, useState } from "react";
import { useDisclosure } from "@mantine/hooks";
import {
  AppShell, Alert, Burger, Card, Center, Divider, Grid, Group, Loader, Paper, SegmentedControl, SimpleGrid, Slider,
  Stack, Text, UnstyledButton,
} from "@mantine/core";
import Scena from "./Scena.jsx";
import Wykresy from "./Wykresy.jsx";
import Bilans from "./Bilans.jsx";
import { NazwaInfo } from "./Info.jsx";
import { MiniSylwetka } from "./sylwetki.jsx";
import { KOLORY, liczba } from "./format.js";
import { usePython } from "./usePython.js";
import styl from "./App.module.css";

const ODSTEP = { base: "sm", sm: "lg" };

const POCZATKOWE = { pojazd: "SUV", v_zad: 90, Kp: 2000, Ti: 10, Td: 0, kat: 5, t_gorka: 150 };

const POJAZDY = [
  { id: "F1", opis: "bolid" },
  { id: "SUV", opis: "osobowy" },
  { id: "TIR", opis: "ciężarówka" },
];

const GRUPY = [
  { tytul: "Jazda", suwaki: [
    { klucz: "v_zad", nazwa: "Prędkość zadana", symbol: <>v<sub>zad</sub></>, min: 30, max: 200, krok: 10,
      pokaz: (x) => `${x} km/h` },
  ] },
  { tytul: "Regulator PID", suwaki: [
    { klucz: "Kp", nazwa: "Wzmocnienie", symbol: <>K<sub>p</sub> [N·s/m]</>, min: 100, max: 10000, krok: 100,
      pokaz: (x) => liczba(x) },
    { klucz: "Ti", nazwa: "Czas całkowania", symbol: <>T<sub>i</sub></>, min: 1, max: 200, krok: 1,
      pokaz: (x) => `${x} s` },
    { klucz: "Td", nazwa: "Czas różniczkowania", symbol: <>T<sub>d</sub></>, min: 0, max: 2, krok: 0.01,
      pokaz: (x) => `${liczba(x, 2)} s` },
  ] },
  { tytul: "Górka", suwaki: [
    { klucz: "kat", nazwa: "Nachylenie", symbol: "α", min: 0, max: 15, krok: 0.5, pokaz: (x) => `${liczba(x, 1)}°` },
    { klucz: "t_gorka", nazwa: "Wjazd na górkę po", symbol: <>t<sub>górka</sub></>, min: 50, max: 250, krok: 10,
      pokaz: (x) => `${x} s` },
  ] },
];

function tdMaks(m, Kp, Ti, Tp) {
  const granica = (2 * m / Kp - Tp - (Tp * Tp) / (2 * Ti)) / 2;
  return Math.min(2, Math.floor(0.45 * Math.max(granica, 0) * 100) / 100);
}

function Suwak({ nazwa, symbol, wartosc, pokaz, onChange, min, max, krok, uwaga }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <Group justify="space-between" gap={4} wrap="nowrap">
        <NazwaInfo nazwa={nazwa} symbol={symbol} fw={600} />
        <Text size="sm" fw={700} c="blue.7">{pokaz(wartosc)}</Text>
      </Group>
      <Slider mt={8} value={wartosc} onChange={onChange} min={min} max={max} step={krok} label={null} size="sm"
              thumbLabel={nazwa} disabled={max <= min}
              classNames={{ root: styl.suwak, trackContainer: styl.tor, thumb: styl.uchwyt }} />
      {uwaga && <Text size="xs" c="dimmed" mt={6}>{uwaga}</Text>}
    </div>
  );
}

function WyborPojazdu({ wartosc, onChange }) {
  return (
    <SimpleGrid cols={3} spacing={8}>
      {POJAZDY.map(({ id, opis }) => {
        const wybrany = id === wartosc;
        return (
          <UnstyledButton key={id} onClick={() => onChange(id)} aria-pressed={wybrany}
                          style={{
                            border: `1.5px solid var(--mantine-color-${wybrany ? "blue-6" : "gray-3"})`,
                            background: wybrany ? "var(--mantine-color-blue-0)" : "white",
                            borderRadius: 12, padding: "10px 4px 8px", textAlign: "center",
                            color: wybrany ? "var(--mantine-color-blue-7)" : "var(--mantine-color-gray-6)",
                            transition: "background 120ms, border-color 120ms",
                          }}>
            <Center><MiniSylwetka pojazd={id} szer={70} wys={28} /></Center>
            <Text fw={800} size="sm" mt={4} c={wybrany ? "blue.8" : "dark"}>{id}</Text>
            <Text size="xs" c="dimmed">{opis}</Text>
          </UnstyledButton>
        );
      })}
    </SimpleGrid>
  );
}

function Parametr({ nazwa, symbol, wartosc, jednostka, kolor }) {
  return (
    <Group justify="space-between" align="flex-start" py={7} wrap="nowrap"
           style={{ borderBottom: "1px solid var(--mantine-color-gray-1)" }}>
      <NazwaInfo nazwa={nazwa} symbol={symbol} />
      <Text size="sm" fw={700} c={kolor} style={{ whiteSpace: "nowrap" }}>
        {wartosc} <Text span size="xs" c="dimmed" fw={500}>{jednostka}</Text>
      </Text>
    </Group>
  );
}

function Kafelek({ nazwa, opis, wartosc, kolor }) {
  return (
    <Paper withBorder radius="lg" p={{ base: "sm", sm: "md" }}>
      <Group gap={6} wrap="nowrap">
        <div style={{ width: 8, height: 8, borderRadius: 4, background: kolor, flexShrink: 0 }} />
        <Text fz={{ base: 13, xs: 14 }} fw={600}>{nazwa}</Text>
      </Group>
      <Text size="xs" c="dimmed" mt={2}>{opis}</Text>
      <Text fz={{ base: 24, xs: 28 }} fw={800} mt={6} style={{ whiteSpace: "nowrap" }}>
        {wartosc}<Text span size="sm" c="dimmed" fw={500}> km/h</Text>
      </Text>
    </Paper>
  );
}

function WidokSamochod({ ust, wynik }) {
  const { sily, parametry: p } = wynik;
  return (
    <Grid gutter="lg">
      <Grid.Col span={{ base: 12, lg: 8 }}>
        <Card withBorder radius="lg" p={ODSTEP}>
          <Text fw={800} size="lg">Siły działające na pojazd</Text>
          <Text size="sm" c="dimmed">Stan na końcu jazdy ({p.t_sim} s). Długości strzałek są poglądowe.</Text>
          <div style={{ margin: "12px 0 4px" }}>
            <Scena pojazd={ust.pojazd} sily={sily} />
          </div>
          <Divider mb="md" />
          <Bilans sily={sily} vKoncowa={wynik.wskazniki.v_koncowa} />
        </Card>
      </Grid.Col>

      <Grid.Col span={{ base: 12, lg: 4 }}>
        <Card withBorder radius="lg" p={ODSTEP}>
          <Group justify="space-between" align="center">
            <div>
              <Text fw={800} size="lg">{ust.pojazd}</Text>
              <Text size="sm" c="dimmed">{POJAZDY.find((x) => x.id === ust.pojazd).opis}</Text>
            </div>
            <div style={{ color: "var(--mantine-color-blue-6)" }}>
              <MiniSylwetka pojazd={ust.pojazd} szer={110} wys={44} />
            </div>
          </Group>
          <Text fw={700} size="sm" mt="md" mb={2}>Dane pojazdu</Text>
          <Parametr nazwa="Masa" symbol="m" wartosc={liczba(p.m)} jednostka="kg" />
          <Parametr nazwa="Pole przekroju zastępczego" symbol="A" wartosc={liczba(p.A, 1)} jednostka="m²" />
          <Parametr nazwa="Współczynnik oporu" symbol={<>C<sub>x</sub></>} wartosc={liczba(p.Cx, 2)} jednostka="" />
          <Parametr nazwa="Stała oporu powietrza" symbol={<>k = ½·ρ·C<sub>x</sub></>} wartosc={liczba(p.k, 3)}
                    jednostka="kg/m³" />
          <Parametr nazwa="Największa siła ciągu" symbol={<>F<sub>c max</sub></>} wartosc={liczba(p.F_c_max)}
                    jednostka="N" />
          <Text fw={700} size="sm" mt="md" mb={2}>Na górce</Text>
          <Parametr nazwa="Siła ściągająca w dół" symbol={<>F<sub>g</sub> = m·g·sin α</>} wartosc={liczba(p.F_g_gorka)}
                    jednostka="N" />
          <Parametr nazwa="Siła potrzebna do utrzymania prędkości" symbol={<>F<sub>a</sub> + F<sub>g</sub> przy v<sub>zad</sub></>}
                    wartosc={liczba(p.F_potrzebna)} jednostka="N" kolor={wynik.za_malo_mocy ? "red.7" : undefined} />
        </Card>
      </Grid.Col>
    </Grid>
  );
}

function WidokWykresy({ ust, wynik }) {
  const w = wynik.wskazniki;
  return (
    <Stack gap="lg">
      <SimpleGrid cols={{ base: 2, lg: 4 }} spacing={{ base: "sm", sm: "md" }}>
        <Kafelek nazwa="Prędkość końcowa" opis="po 300 s jazdy" wartosc={liczba(w.v_koncowa, 1)} kolor={KOLORY.v} />
        <Kafelek nazwa="Przeregulowanie" opis="o ile auto przekroczyło zadaną" wartosc={liczba(w.przeregulowanie, 1)}
                 kolor={KOLORY.v} />
        <Kafelek nazwa="Spadek na górce" opis="względem prędkości przy wjeździe" wartosc={liczba(w.spadek_na_gorce, 1)}
                 kolor={KOLORY.F_g} />
        <Kafelek nazwa="Uchyb końcowy" opis="prędkość zadana minus końcowa" wartosc={liczba(w.uchyb_ustalony, 2)}
                 kolor={KOLORY.v} />
      </SimpleGrid>
      <Card withBorder radius="lg" p={ODSTEP}>
        <Wykresy wynik={wynik} ustawienia={ust} />
      </Card>
    </Stack>
  );
}

export default function App() {
  const [wybrane, setWybrane] = useState(POCZATKOWE);
  const [widok, setWidok] = useState("samochod");
  const [panel, { toggle: przelaczPanel }] = useDisclosure(false);
  const [dane, setDane] = useState(null);

  const tdMax = dane ? tdMaks(dane.pojazdy[wybrane.pojazd].m, wybrane.Kp, wybrane.Ti, dane.Tp) : 2;
  const ust = useMemo(() => ({ ...wybrane, Td: Math.min(wybrane.Td, tdMax) }), [wybrane, tdMax]);
  const { stan, wynik } = usePython(ust);
  useEffect(() => {
    if (stan.status === "gotowe") setDane({ pojazdy: stan.pojazdy, Tp: stan.Tp });
  }, [stan]);
  const ustaw = (klucz) => (wartosc) => setWybrane((u) => ({ ...u, [klucz]: wartosc }));
  const uwagi = { Td: tdMax < 2 ? `maks. ${liczba(tdMax, 2)} s dla tego pojazdu i wzmocnienia` : null };
  const limity = { Td: tdMax };

  return (
    <AppShell header={{ height: 64 }} navbar={{ width: 330, breakpoint: 767.9, collapsed: { mobile: !panel } }}
              padding={ODSTEP}>
      <AppShell.Header px={ODSTEP}>
        <Group h="100%" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger opened={panel} onClick={przelaczPanel} hiddenFrom="sm" size="sm"
                    aria-label={panel ? "Zamknij ustawienia" : "Otwórz ustawienia"} aria-expanded={panel} />
            <Text fz={{ base: 15, xs: 18 }} fw={800} lh={1.1}>Podstawy automatyki: Tempomat</Text>
          </Group>
          <Text fz={{ base: 12, xs: 14 }} maw={{ base: 100, xs: "none" }} c="dimmed" ta="right" style={{ flexShrink: 0 }}>
            Autor: <Text span inherit fw={600} c="dark">Dominik Wojciechowski</Text>
          </Text>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="lg" style={{ overflowY: "auto" }} className={styl.panel} data-otwarty={panel || undefined}>
        <Text fw={800} size="sm" mb={10}>Pojazd</Text>
        <WyborPojazdu wartosc={ust.pojazd} onChange={ustaw("pojazd")} />
        {GRUPY.map((grupa) => (
          <div key={grupa.tytul}>
            <Divider my="lg" />
            <Text fw={800} size="sm" mb={12}>{grupa.tytul}</Text>
            {grupa.suwaki.map((s) => (
              <Suwak key={s.klucz} {...s} max={limity[s.klucz] ?? s.max} uwaga={uwagi[s.klucz]}
                     wartosc={ust[s.klucz]} onChange={ustaw(s.klucz)} />
            ))}
          </div>
        ))}
        <Text size="xs" c="dimmed" mt="auto" pt="md">
          Obliczenia wykonuje plik symulacja.py, uruchomiony w przeglądarce (Pyodide).
        </Text>
      </AppShell.Navbar>

      <AppShell.Main bg="gray.0">
        <SegmentedControl value={widok} onChange={setWidok} radius="xl" size="md" mb="lg"
                          w={{ base: "100%", xs: "auto" }}
                          data={[{ value: "samochod", label: "Samochód" }, { value: "wykresy", label: "Wykresy" }]} />

        {stan.status === "blad" && (
          <Alert color="red" variant="light" radius="lg" mb="lg" title="Python nie wystartował"
                 style={{ overflowWrap: "anywhere" }}>
            {stan.tekst}. Sprawdź połączenie z internetem: Python ładuje się przy pierwszym wejściu na stronę.
          </Alert>
        )}

        {!wynik && stan.status !== "blad" && (
          <Center h={400}>
            <Stack align="center" gap="xs">
              <Loader />
              <Text fw={700}>Uruchamiam Pythona w przeglądarce…</Text>
              <Text size="sm" c="dimmed">Pierwsze wczytanie trwa kilka sekund.</Text>
            </Stack>
          </Center>
        )}

        {wynik && widok === "samochod" && <WidokSamochod ust={ust} wynik={wynik} />}
        {wynik && widok === "wykresy" && <WidokWykresy ust={ust} wynik={wynik} />}
      </AppShell.Main>
    </AppShell>
  );
}
