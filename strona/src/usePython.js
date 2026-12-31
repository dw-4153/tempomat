import { useEffect, useRef, useState } from "react";

export function usePython(ustawienia) {
  const [stan, setStan] = useState({ status: "laduje" });
  const [wynik, setWynik] = useState(null);
  const pracownik = useRef(null);
  const zajety = useRef(false);
  const czeka = useRef(null);

  const wyslij = (u) => {
    zajety.current = true;
    pracownik.current.postMessage({ ustawienia: u });
  };

  useEffect(() => {
    const w = new Worker(new URL("./python.worker.js", import.meta.url), { type: "module" });
    pracownik.current = w;
    w.onmessage = ({ data }) => {
      if (data.typ === "gotowe") {
        setStan({ status: "gotowe", python: data.python, pojazdy: data.pojazdy, Tp: data.Tp });
      } else if (data.typ === "wynik") {
        setWynik(data.wynik);
        zajety.current = false;
        if (czeka.current) {
          const u = czeka.current;
          czeka.current = null;
          wyslij(u);
        }
      } else if (data.typ === "blad") {
        setStan({ status: "blad", tekst: data.tekst });
        zajety.current = false;
      }
    };
    return () => {
      w.terminate();
      pracownik.current = null;
      zajety.current = false;
      czeka.current = null;
    };
  }, []);

  useEffect(() => {
    if (!pracownik.current) return;
    if (zajety.current) czeka.current = ustawienia;
    else wyslij(ustawienia);
  }, [ustawienia]);

  return { stan, wynik };
}
