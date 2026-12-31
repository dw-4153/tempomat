# Tempomat – regulacja prędkości samochodu

Projekt z przedmiotu Podstawy automatyki.
Autor: Dominik Wojciechowski

**Strona z symulacją: https://tempomat.dw-dev.pl** (działa w przeglądarce, niczego nie trzeba instalować)

## Cel projektu

Tempomat ma rozpędzić samochód do zadanej prędkości i ją utrzymać, także wtedy, gdy auto wjedzie na górkę.
Prędkością steruje regulator PID, który dobiera siłę ciągu silnika. Górka jest zakłóceniem.

| Element układu regulacji | W tym projekcie |
|---|---|
| Obiekt | samochód |
| Wielkość regulowana | prędkość `v` |
| Wartość zadana | prędkość zadana `v_zad` |
| Uchyb | `e = v_zad − v` |
| Wielkość sterująca | siła ciągu `F_c` |
| Zakłócenie | nachylenie drogi `α` (górka) |

## Model samochodu

```math
m \cdot \frac{dv}{dt} = F_c - F_a - F_g
```

- `F_c` – siła ciągu silnika,
- `F_a = k · A · v²` – opór powietrza, gdzie `k = ½ · ρ · Cx`,
- `F_g = m · g · sin α` – siła ściągająca samochód w dół na górce.

Pole przekroju zastępczego pojazdu `A` jest osobnym parametrem i nie wchodzi w skład współczynnika `k`.

Równanie jest rozwiązywane metodą Eulera z krokiem `Tp = 0,1 s`, symulacja trwa 300 s:

```math
v_{n+1} = v_n + \frac{T_p}{m} \left( F_c - k \cdot A \cdot v_n^2 - m \cdot g \cdot \sin\alpha \right)
```

## Regulator PID

```math
F_c = K_p \left( e_n + \frac{T_p}{T_i} \sum_{i=0}^{n} e_i + \frac{T_d}{T_p} \left( e_n - e_{n-1} \right) \right)
```

- **Ograniczenie siły:** `F_c` mieści się w zakresie od 0 do `F_c_max`, bo silnik ma skończoną moc. Model nie hamuje.
- **Anti-windup:** gdy siła jest ograniczona, suma uchybów nie rośnie. Dzięki temu regulator nie przesadza z siłą
  po wyjściu z ograniczenia.
- **Człon D:** domyślnie wyłączony (`Td = 0`), ponieważ do tego zadania wystarcza regulator PI.

## Parametry

Wartości w programie `main.py`:

| Symbol | Znaczenie | Wartość |
|---|---|---|
| `m` | masa | 1000 kg |
| `A` | pole przekroju zastępczego | 2,0 m² |
| `k` | współczynnik oporu powietrza | 0,25 kg/m³ |
| `F_c_max` | największa siła ciągu | 4000 N |
| `v_zad` | prędkość zadana | 25 m/s (90 km/h) |
| `Kp` | wzmocnienie | 500 N·s/m |
| `Ti` | czas całkowania | 10 s |
| `Td` | czas różniczkowania | 0 s |
| `t_gorka` | moment wjazdu na górkę | 150 s |
| `alfa_gorka` | nachylenie górki | 5° |

Na stronie można wybrać jeden z trzech pojazdów (wartości przykładowe):

| Pojazd | `m` [kg] | `A` [m²] | `Cx` | `F_c_max` [N] |
|---|---|---|---|---|
| F1 | 800 | 1,5 | 0,90 | 15 000 |
| SUV | 2000 | 2,8 | 0,38 | 8 000 |
| TIR | 40 000 | 10,0 | 0,60 | 30 000 |

## Wyniki

Dla parametrów z `main.py`:

| Wskaźnik | Wartość |
|---|---|
| Prędkość końcowa | 25,0 m/s |
| Przeregulowanie | 0,49 m/s |
| Spadek prędkości na górce | 1,27 m/s |
| Uchyb ustalony | 0,0 m/s |

Po wjeździe na górkę prędkość na chwilę spada, a regulator zwiększa siłę ciągu i przywraca prędkość zadaną.
Dzięki członowi całkującemu uchyb ustalony wynosi zero.

Regulator nie pomoże, gdy silnik jest za słaby. TIR na górce 5° potrzebuje około 36 450 N, żeby jechać 90 km/h,
a ma najwyżej 30 000 N, więc zwalnia. Można to sprawdzić na stronie.

## Strona

Po lewej stronie wybiera się pojazd i ustawia suwakami prędkość zadaną, nastawy regulatora oraz górkę.
Wyniki są w dwóch widokach:

- **Samochód** – siły działające na pojazd i ich bilans na końcu jazdy,
- **Wykresy** – prędkość, siła ciągu i nachylenie drogi w czasie oraz wskaźniki jakości regulacji.

Symbole i wzory pokazują się po najechaniu na ikonkę „i”. Obliczenia wykonuje Python (`symulacja.py`)
uruchomiony w przeglądarce, a strona tylko pokazuje wyniki.
