from math import sin, pi
from plotly.subplots import make_subplots
import plotly.graph_objects as go

m = 1000.0
g = 9.81
A = 2.0
k = 0.25
F_c_min = 0.0
F_c_max = 4000.0
v_min = 0.0

t_gorka = 150.0
alfa_gorka = 5 * pi / 180

v_zad = 25.0
Kp = 500.0
Ti = 10.0
Td = 0.0

t_sim = 300
Tp = 0.1
N = int(t_sim / Tp) + 1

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

print("prędkość końcowa:", round(v[-1], 2), "m/s")
print("przeregulowanie:", round(przeregulowanie, 2), "m/s")
print("spadek na górce:", round(spadek_na_gorce, 2), "m/s")
print("uchyb ustalony:", round(uchyb_ustalony, 3), "m/s")

v_kmh = [x * 3.6 for x in v]
alfa_st = [x * 180 / pi for x in alfa]

fig = make_subplots(rows=3, cols=1, shared_xaxes=True)
fig.add_trace(go.Scatter(x=t, y=v_kmh, name="v"), row=1, col=1)
fig.add_hline(y=v_zad * 3.6, line_dash="dash", annotation_text="v_zad", row=1, col=1)
fig.add_trace(go.Scatter(x=t[:-1], y=F_c_list, name="F_c"), row=2, col=1)
fig.add_hline(y=F_c_max, line_dash="dash", annotation_text="F_c_max", row=2, col=1)
fig.add_trace(go.Scatter(x=t[:-1], y=alfa_st, name="alfa"), row=3, col=1)
fig.update_yaxes(title_text="v [km/h]", row=1, col=1)
fig.update_yaxes(title_text="F_c [N]", row=2, col=1)
fig.update_yaxes(title_text="alfa [°]", row=3, col=1)
fig.update_xaxes(title_text="t [s]", row=3, col=1)
fig.show()
