---
titulo: ¿Funciona comprar cada enero la mejor acción del año anterior?
descripcion: Qué habría pasado al comprar cada enero la acción del S&P 500 y del IBEX 35 que más subió el año anterior, comparado con invertir en el índice.
pregunta: ¿Qué habría pasado comprando cada enero la acción del índice que más subió el año anterior?
seccion: mercados
territorio: Estados Unidos y España
periodo: Por determinar según la fuente de precios
temas: [bolsa, S&P 500, IBEX 35]
herramienta: html
fuentes:
  - nombre: "BME, composición histórica del IBEX 35"
    url: https://www.bolsasymercados.es/dam/descargas/indices/composicion-ibex-35-es-en.pdf
  - nombre: "Composición histórica del S&P 500 (fja05680/sp500, licencia MIT)"
    url: https://github.com/fja05680/sp500
borrador: true
---

Borrador sin resultados. No se publica hasta tener precios reales de una fuente cuyas
condiciones permitan mostrar el análisis.

## Qué mide

El 31 de diciembre se busca, entre las empresas que forman el índice ese día, la que más
subió durante el año, con dividendos. Se compra al cierre y se mantiene un año. El
resultado se compara con el del índice, también con dividendos.

## Limitaciones previstas

- Es una sola acción al año: pocos casos, y uno o dos aciertos pueden explicar casi todo.
- Si la fuente de precios no conserva las empresas que dejaron de cotizar, el resultado
  puede estar sesgado. La pieza indicará cuántas faltan cada año.
- No incluye impuestos ni comisiones.
