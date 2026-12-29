---
titulo: Precio de la vivienda en Canarias y España, nominal y real
descripcion: Evolución del Índice de Precios de Vivienda del INE en Canarias y en España, en términos nominales y descontando la inflación con el IPC.
pregunta: ¿Cómo ha evolucionado el precio de la vivienda en Canarias frente a España, en términos nominales y reales?
seccion: economia
territorio: Canarias y España
periodo: Por determinar según el periodo común de IPV e IPC
temas: [vivienda, inflación]
herramienta: html
fuentes:
  - nombre: "INE, Índice de Precios de Vivienda por CCAA, base 2025 (tabla 79563)"
    url: https://www.ine.es/jaxiT3/Tabla.htm?t=79563
  - nombre: "INE, IPC por comunidades autónomas, base 2025 (tabla 76136)"
    url: https://www.ine.es/jaxiT3/Tabla.htm?t=76136
borrador: true
---

Pieza de ejemplo para probar la plantilla. Es una propuesta, no una decisión, y no
contiene datos todavía. Solo se ve con `npm run dev`; el build de producción la omite
mientras `borrador` sea `true`.

## Qué mide

El IPV del INE mide la evolución de los precios de compraventa de vivienda libre. No
mide alquileres ni precios de anuncios. La versión real se obtendría dividiendo el
índice nominal entre el IPC del mismo territorio, con ambas series en una base temporal
coherente.

## Limitaciones previstas

- El dato es autonómico: no permite hablar de islas concretas.
- El IPC mide cambios de precios en el tiempo, no diferencias de coste de vida entre territorios.
- La tabla de base 2025 no necesariamente cubre toda la historia de la operación; no se empalman bases sin documentarlo.
