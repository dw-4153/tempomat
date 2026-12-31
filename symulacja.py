from math import sin, pi
import json

g = 9.81
rho = 1.2
F_c_min = 0.0
v_min = 0.0
t_sim = 300
Tp = 0.1
N = int(t_sim / Tp) + 1

pojazdy = {
    "F1": {"m": 800.0, "A": 1.5, "Cx": 0.9, "F_c_max": 15000.0},
    "SUV": {"m": 2000.0, "A": 2.8, "Cx": 0.38, "F_c_max": 8000.0},
    "TIR": {"m": 40000.0, "A": 10.0, "Cx": 0.6, "F_c_max": 30000.0},
}


def symulacja(pojazd, v_zad_kmh, Kp, Ti, Td, kat, t_gorka):
    m = pojazdy[pojazd]["m"]
    A = pojazdy[pojazd]["A"]
    Cx = pojazdy[pojazd]["Cx"]
    F_c_max = pojazdy[pojazd]["F_c_max"]
    k = 0.5 * rho * Cx

    v_zad = v_zad_kmh / 3.6
    alfa_gorka = kat * pi / 180

    t = [0.0]
    v = [0.0]
    alfa = []
    e = []
    F_c_list = []
    suma_e = 0.0

    for n in range(N):
        if t[-1] < t_gorka:
            alfa.append(0.0)
        else:
            alfa.append(alfa_gorka)

        e.append(v_zad - v[-1])
        if len(e) > 1:
            de = e[-1] - e[-2]
        else:
            de = 0.0
        suma_e = suma_e + e[-1]
        F_c = Kp * (e[-1] + Tp / Ti * suma_e + Td / Tp * de)
        F_c_ogr = min(max(F_c, F_c_min), F_c_max)
        if F_c != F_c_ogr:
            suma_e = suma_e - e[-1]
        F_c_list.append(F_c_ogr)

        t.append(t[-1] + Tp)
        v_next = v[-1] + Tp / m * (F_c_ogr - k * A * v[-1] ** 2 - m * g * sin(alfa[-1]))
        v.append(max(v_next, v_min))

    i_gorka = min(int(t_gorka / Tp), N)
    przeregulowanie = max(max(v) - v_zad, 0.0)
    spadek_na_gorce = v[i_gorka] - min(v[i_gorka:])
    if alfa_gorka == 0:
        spadek_na_gorce = 0.0
    uchyb_ustalony = v_zad - v[-1]
    F_g_gorka = m * g * sin(alfa_gorka)
    F_potrzebna = k * A * v_zad ** 2 + F_g_gorka

    F_c_kon = F_c_list[-1]
    F_a_kon = k * A * v[-2] ** 2
    F_g_kon = m * g * sin(alfa[-1])

    przebiegi = []
    for i in range(N):
        przebiegi.append({
            "t": round(t[i], 1),
            "v": round(v[i] * 3.6, 2),
            "F_c": round(F_c_list[i], 1),
            "alfa": round(alfa[i] * 180 / pi, 2),
        })

    return {
        "parametry": {"m": m, "A": A, "Cx": Cx, "k": k, "F_c_max": F_c_max, "Tp": Tp, "t_sim": t_sim,
                      "F_g_gorka": F_g_gorka, "F_potrzebna": F_potrzebna},
        "wskazniki": {"v_koncowa": v[-1] * 3.6, "przeregulowanie": przeregulowanie * 3.6,
                      "spadek_na_gorce": spadek_na_gorce * 3.6, "uchyb_ustalony": uchyb_ustalony * 3.6},
        "sily": {"F_c": F_c_kon, "F_a": F_a_kon, "F_g": F_g_kon, "m_g": m * g,
                 "F_wyp": F_c_kon - F_a_kon - F_g_kon, "alfa": alfa[-1] * 180 / pi},
        "za_malo_mocy": F_potrzebna > F_c_max,
        "przebiegi": przebiegi,
    }


def symulacja_json(pojazd, v_zad_kmh, Kp, Ti, Td, kat, t_gorka):
    return json.dumps(symulacja(pojazd, v_zad_kmh, Kp, Ti, Td, kat, t_gorka))
