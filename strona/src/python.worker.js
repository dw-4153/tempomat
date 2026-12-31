import kodPythona from "../../symulacja.py?raw";

const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
let symulacjaJson = null;

async function uruchomPythona() {
  const { loadPyodide } = await import("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.mjs");
  const pyodide = await loadPyodide({ indexURL: PYODIDE });
  pyodide.runPython(kodPythona);
  symulacjaJson = pyodide.globals.get("symulacja_json");
  const wersja = pyodide.runPython("import sys; sys.version.split()[0]");
  const dane = JSON.parse(pyodide.runPython("json.dumps({'pojazdy': pojazdy, 'Tp': Tp})"));
  postMessage({ typ: "gotowe", python: wersja, pojazdy: dane.pojazdy, Tp: dane.Tp });
}

const gotowe = uruchomPythona().catch((e) => postMessage({ typ: "blad", tekst: String(e) }));

onmessage = async ({ data }) => {
  await gotowe;
  if (!symulacjaJson) return;
  try {
    const u = data.ustawienia;
    const tekst = symulacjaJson(u.pojazd, u.v_zad, u.Kp, u.Ti, u.Td, u.kat, u.t_gorka);
    postMessage({ typ: "wynik", wynik: JSON.parse(tekst) });
  } catch (e) {
    postMessage({ typ: "blad", tekst: String(e) });
  }
};
