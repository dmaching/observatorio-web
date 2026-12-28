---
titulo: ¿Compensa ganar más que el salario mínimo?
descripcion: Cuánto queda de cada 1.000 € extra por encima del SMI tras IRPF y cotizaciones, en 2016 y en 2026, y cómo ha cambiado el IRPF del salario desde 2007.
pregunta: De cada 1.000 € que ganas por encima del salario mínimo, ¿cuántos te quedan después de impuestos?
seccion: economia
territorio: España (territorio común)
periodo: 2007-2026
temas: [IRPF, salarios, salario mínimo, inflación]
conclusiones:
  - En 2026, de los primeros 3.000 € brutos por encima del SMI quedan 715 € netos. En 2016 quedaban unos 2.810 €, en euros de 2026.
  - De 10.000 € por encima del SMI quedan 5.239 € netos en 2026, frente a 7.243 € en 2016.
  - La causa principal está en dos rebajas para sueldos bajos que se pierden muy deprisa al subir el salario, no en los tramos del impuesto.
  - Quien cobra el SMI no paga IRPF en 2026, y ese salario compra más que el SMI de 2016.
herramienta: html
visualizacion:
  tipo: iframe
  src: /dashboards/compensa-ganar-mas-salario-minimo/
  alto: 2130
fuentes:
  - nombre: "BOE, Ley 35/2006 del IRPF y sus versiones"
    url: https://www.boe.es/buscar/doc.php?id=BOE-A-2006-20764
    consultado: 2026-12-28
  - nombre: "Agencia Tributaria, Manual práctico de Renta 2024: reducción por rendimientos del trabajo"
    url: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2024/c03-rendimientos-trabajo/rendimiento-neto-trabajo-integrar-base-imponible/fase-3-determinacion-rendimiento-neto-reducido.html
    consultado: 2026-12-28
  - nombre: "Agencia Tributaria, nota sobre la reforma del IRPF de 2015"
    url: https://www3.agenciatributaria.gob.es/static_files/Sede/Tema/Estadisticas/Estadisticas_impuesto/Irpf_patrimonio/Irpf/Documentacion/Nota_impacto_reforma_IRPF_2015.pdf
    consultado: 2026-12-28
  - nombre: "Ministerio de Hacienda, deducción para rentas bajas de 2026"
    url: https://www.hacienda.gob.es/es-ES/Prensa/Noticias/Paginas/2026/20260217-NP-CM-SMI-DEDUCCION-2026.aspx
    consultado: 2026-12-28
  - nombre: "Ministerio de Agricultura, evolución del salario mínimo interprofesional"
    url: https://servicio.mapa.gob.es/estadistica/pags/anuario/2018/CAPITULOSPDF/CAPITULO11/pdfc11_1.5.pdf
    consultado: 2026-12-28
  - nombre: "INE, Índice de Precios de Consumo, noviembre de 2026"
    url: https://www.ine.es/dyngs/Prensa/IPC1126.pdf
    consultado: 2026-12-28
    actualizadoFuente: 2026-12-15
borrador: true
---

## Qué mide

Se calcula, con las reglas de cada año, el salario neto anual de una persona asalariada
soltera, sin hijos y sin otras rentas. Al bruto se le restan el IRPF y la cotización que paga
el trabajador. Después se mide cuánto neto añade cada 1.000 € brutos por encima del salario
mínimo (SMI) de ese año.

Todos los importes están en euros de 2026: 1.000 € de 2026 equivalen a unos 760 € de 2016.

## Por qué los primeros euros rinden tan poco

Quien cobra poco tiene dos rebajas fiscales. La **reducción por rendimientos del trabajo**
resta hasta 7.302 € del sueldo que tributa y desaparece hacia los 21.100 € brutos. La
**deducción ligada al SMI** resta hasta 590,89 € del impuesto y desaparece en 20.048 €.

Las dos se pierden al subir el sueldo. Al pasar de 17.094 € a 18.094 € brutos en 2026:

| | 17.094 € | 18.094 € |
| --- | ---: | ---: |
| Reducción por trabajo | 5.323 € | 3.687 € |
| Sueldo que tributa (base) | 8.660 € | 11.231 € |
| Impuesto antes de la deducción | 591 € | 1.079 € |
| Deducción ligada al SMI | 591 € | 391 € |
| IRPF final | 0 € | 689 € |

El sueldo sube 1.000 €, pero la base sube 2.571 €. Con la cotización, quedan 246 € netos.

En 2016 el efecto ya existía. Era más suave y aparecía entre 4.000 y 8.000 € por encima del
SMI. En esa franja, hoy queda más de cada 1.000 € que entonces.

## Qué pasa con el impuesto sobre todo el salario

Los tramos que afectan a estos sueldos no cambian desde 2015-2016, y los precios han subido
cerca de un 31 % desde 2015. Un salario de 27.094 € de 2026 pagaba de IRPF el 12,5 % en 2007,
el 13,9 % en 2014, el 12,0 % en 2016 y el 15,2 % en 2026. El año de partida cambia el relato:
2016 recoge la rebaja aprobada en 2015.

## Qué cambiaría con otras reglas

Se comparan dos escenarios ilustrativos sobre 2026. El primero sube los tramos, el mínimo
personal y los 2.000 € de gastos deducibles con la inflación desde 2015. El segundo retira
las dos rebajas más despacio: la reducción pierde 0,60 € por euro (hoy, 1,75 y 1,14) y la
deducción 0,05 € (hoy, 0,20).

| Salario bruto | IRPF 2026 | Con la inflación | Retirada lenta |
| ---: | ---: | ---: | ---: |
| 17.094 € | 0 € | 0 € | 0 € |
| 20.000 € | 2.035 € | 1.432 € | 724 € |
| 24.000 € | 3.243 € | 2.552 € | 2.323 € |
| 27.094 € | 4.111 € | 3.246 € | 3.716 € |
| 35.000 € | 6.329 € | 5.234 € | 6.329 € |
| 100.000 € | 31.022 € | 27.556 € | 31.022 € |

Ninguno es gratis. Subir los tramos alivia a casi todos y, en euros, más a quien más gana. La
retirada lenta se concentra en los sueldos bajos, pero reparte la pérdida: entre unos 21.000 y
29.000 € quedaría menos de cada euro extra que hoy. Esta pieza no estima el coste para las
cuentas públicas.

## Limitaciones

- Es un caso tipo calculado con la ley, no la media de los contribuyentes.
- Usa una escala autonómica igual a la estatal. Cada comunidad fija la suya: con la escala
  canaria de 2025, el IRPF de 27.094 € sería de 3.988 € en lugar de 4.111 €. País Vasco y
  Navarra tienen su propio impuesto.
- Calcula el impuesto anual. La retención de la nómina puede ser distinta.
- Cada año parte de su SMI: unos 12.070 € de 2026 en 2016 y 17.094 € en 2026. No compara a dos
  personas con el mismo salario real.
- No incluye la cotización que paga la empresa.
- El IPC medio de 2026 es provisional.
- No permite concluir que bajar el impuesto aumente el consumo.
