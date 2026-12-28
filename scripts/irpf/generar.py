"""Genera el dashboard y los datos de la pieza «compensa-ganar-mas-salario-minimo».

Uso, desde la raíz del repositorio: python scripts/irpf/generar.py
Sin dependencias. Los números salen de modelo.py; no se editan a mano en el HTML.
"""
import csv
import shutil
from pathlib import Path

from modelo import IPC, SMI, cuota, neto, nom

AQUI = Path(__file__).parent
SALIDA = AQUI.parents[1] / "public/dashboards/compensa-ganar-mas-salario-minimo"
MODOS = {"hoy": {}, "indexado": {"k": IPC[2026] / IPC[2015]}, "retirada_lenta": {"lenta": True}}
SALARIOS = [50000, 27094, 20000, 17094]


def miles(n):
    return f"{round(n):,}".replace(",", ".")


def tramo_extra(y, i, **kw):
    """Neto de cada 1.000 € reales (euros de 2026) por encima del SMI de ese año."""
    s, paso = SMI[y], nom(1000, y)
    return round((neto(s + (i + 1) * paso, y, **kw) - neto(s + i * paso, y, **kw)) / paso * 1000)


def etiqueta(i):
    return f"{miles(i * 1000)} a {miles((i + 1) * 1000)}"


def barras(series):
    filas = []
    for i in range(10):
        b = "".join(
            f'<div class="barra {clase}"><svg viewBox="0 0 1000 10" preserveAspectRatio="none" aria-hidden="true">'
            f'<rect width="{v[i]}" height="10"/></svg><span><span class="oculto">{nombre}: </span>{v[i]} €</span></div>'
            for nombre, clase, v in series
        )
        filas.append(f'<li><span class="rango">{etiqueta(i)}</span><div class="par">{b}</div></li>')
    return "\n".join(filas)


def lineas(tipos, ancho, alto, clase):
    izq, der, arr, aba = 38, 66, 12, 26
    x = lambda y: izq + (y - 2007) / 19 * (ancho - izq - der)
    yy = lambda v: arr + (25 - v) / 25 * (alto - arr - aba)
    p = []
    for v in range(0, 26, 5):
        p.append(f'<line class="rejilla" x1="{izq}" x2="{ancho - der}" y1="{yy(v):.1f}" y2="{yy(v):.1f}"/>'
                 f'<text x="{izq - 6}" y="{yy(v) + 4:.1f}" text-anchor="end">{v} %</text>')
    for a in (2007, 2011, 2016, 2021, 2026):
        p.append(f'<text x="{x(a):.1f}" y="{alto - 6}" text-anchor="middle">{a}</text>')
    for n, (s, t) in enumerate(tipos.items()):
        pts = " ".join(f"{x(a):.1f},{yy(v):.1f}" for a, v in t.items())
        p.append(f'<polyline class="linea l{n}" points="{pts}"/>'
                 f'<text class="nombre" x="{ancho - der + 6}" y="{yy(t[2026]) + (-3 if s == 17094 else 4):.1f}">{miles(s)} €</text>')
    return f'<svg class="{clase}" viewBox="0 0 {ancho} {alto}" aria-hidden="true">{"".join(p)}</svg>'


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    extra = {y: [tramo_extra(y, i) for i in range(10)] for y in (2016, 2026)}
    esc = {m: [tramo_extra(2026, i, **kw) for i in range(10)] for m, kw in MODOS.items()}
    tipos = {s: {y: cuota(nom(s, y), y) / nom(s, y) * 100 for y in range(2007, 2027)} for s in SALARIOS}

    with open(SALIDA / "neto-por-cada-1000-euros.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["desde_eur2026", "hasta_eur2026", "neto_2016", "neto_2026", "neto_2026_indexado", "neto_2026_retirada_lenta"])
        w.writerows([i * 1000, (i + 1) * 1000, extra[2016][i], extra[2026][i], esc["indexado"][i], esc["retirada_lenta"][i]]
                    for i in range(10))
    with open(SALIDA / "tipo-medio-2007-2026.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio"] + [f"tipo_medio_{s}" for s in SALARIOS])
        w.writerows([y] + [f"{tipos[s][y]:.2f}" for s in SALARIOS] for y in range(2007, 2027))
    shutil.copy(AQUI / "modelo.py", SALIDA / "modelo.py")

    resumen = "; ".join(
        f"{miles(s)} euros: {tipos[s][2007]:.1f} % en 2007, {tipos[s][2016]:.1f} % en 2016 y {tipos[s][2026]:.1f} % en 2026".replace(".", ",").replace(miles(s).replace(".", ","), miles(s))
        for s in SALARIOS)
    html = (AQUI / "plantilla.html").read_text(encoding="utf-8")
    for clave, valor in {
        "BARRAS_1": barras([("2016", "gris", extra[2016]), ("2026", "azul", extra[2026])]),
        "BARRAS_2": barras([("Hoy", "azul", esc["hoy"]), ("Con la inflación", "claro", esc["indexado"]),
                            ("Retirada lenta", "borde", esc["retirada_lenta"])]),
        "LINEAS": lineas(tipos, 640, 300, "ancha") + lineas(tipos, 340, 260, "estrecha"),
        "RESUMEN": resumen,
    }.items():
        html = html.replace("{{" + clave + "}}", valor)
    (SALIDA / "index.html").write_text(html, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
