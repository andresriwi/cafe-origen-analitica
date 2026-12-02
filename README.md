# Café Origen — Motor de analítica v1.0

Motor de análisis de ventas para el equipo comercial de Café Origen. Resume ingresos y unidades, agrupa productos y ciudades, detecta clientes recurrentes y clientes para campañas, sugiere combos y encuentra la mejor semana del periodo. Está implementado en JavaScript y no requiere dependencias externas.

## Requisitos

- Node.js 18 o posterior.
- Clonar o descargar este repositorio.

## Ejecutar la demostración

Desde la raíz del proyecto:

```bash
# Reporte con las ventas reales de muestra del Día 1
node src/reporte.js

# Reporte con 100.000 ventas realistas generadas
node src/reporte.js 100000
```

El mismo comando acepta cualquier entero no negativo como tamaño del historial. Con datos generados muestra el resumen general, resultados por ciudad y producto, clientes recurrentes, producto estrella por ciudad, combos de campaña, cliente para cupón y mejor ventana consecutiva de siete días.

## Preguntas que responde

- ¿Cuánto se vendió, cuántas unidades se vendieron y cuál fue la venta más grande?
- ¿Cuál es el ticket promedio y cuánto se vendió por ciudad?
- ¿Qué productos lideran las ventas por unidades y por valor?
- ¿Qué clientes compraron más de una vez y cuál fue el primer cliente con una sola compra?
- ¿Cuál es el producto más vendido por ciudad?
- ¿Qué dos productos suman exactamente $87.000 y qué par queda más cerca sin superar $100.000?
- ¿Cuál fue la mejor semana de siete días consecutivos del periodo?

## Laboratorio y verificación

```bash
node src/verificar.js
node src/medir.js
node src/medirRendimiento.js
node src/medirRecurrentes.js
node src/medirSemanas.js
node src/medirReportes.js
```

- `verificar.js` comprueba equivalencias, casos borde y resultados de campañas.
- `medir.js`, `medirRendimiento.js`, `medirRecurrentes.js` y `medirSemanas.js` miden operaciones o algoritmos específicos.
- `medirReportes.js` compara la carga completa usando la solución cuadrática legada y la versión optimizada v1.0; la corrida de referencia a 100.000 ventas puede tardar cerca de un minuto.
- Las mediciones dependen del hardware, la carga y los datos aleatorios. Consulta [RENDIMIENTO.md](./RENDIMIENTO.md) para metodología, complejidades, resultados y proyecciones.

## Algoritmos y uso en Café Origen

La columna “Estabilidad” usa su sentido habitual en ordenamiento: un algoritmo estable conserva el orden relativo de elementos con claves iguales. Para algoritmos que no ordenan, no aplica.

| Algoritmo | Complejidad temporal | Estabilidad | Uso en el producto |
|---|---:|---|---|
| Recorrido y acumulación | O(n) | No aplica | Totales, unidades, ticket promedio, máximos y ventas por ciudad. |
| `filter` / `map` / `reduce` | O(n) | No aplica | Versiones expresivas de indicadores; usan arreglos intermedios. |
| Comparación de pares con `includes` (legado) | O(n³) peor caso | No aplica | Referencia histórica de clientes recurrentes; no se usa en el reporte v1.0. |
| Conteo con `Set` | O(n) promedio | No aplica | Clientes recurrentes del reporte final, evitando búsquedas lineales repetidas. |
| Frecuencias con `Map` | O(n) promedio | No aplica | Compras por cliente, producto estrella por ciudad y primer cliente único. |
| Complementos con `Map` | O(p) promedio | No aplica | Encuentra dos productos que suman exactamente el valor de una tarjeta. |
| Ventana deslizante de tamaño fijo | O(n) | No aplica | Mejor semana de siete días consecutivos. |
| Ordenamiento nativo de catálogo | O(p log p) | Estable en JavaScript moderno (ES2019+) | Ordena una copia de precios antes de buscar un par por presupuesto; los empates conservan su orden. |
| Dos punteros sobre datos ordenados | O(p) | No aplica | Busca el par de productos de mayor suma que no supera el presupuesto. Incluyendo el ordenamiento previo, el costo total es O(p log p). |
| Ordenamiento del ranking por valor | O(p log p) | Estable en JavaScript moderno (ES2019+) | Ordena productos por ingreso; el comparador además define orden alfabético para empates. |
| Fuerza bruta por pares (referencia) | O(p²) | No aplica | `comboRegaloFuerzaBruta`, conservada para comparar con la búsqueda optimizada. |

## Decisiones técnicas

1. **Evitar comparaciones repetidas.** Para detectar clientes recurrentes usamos `Set` y para frecuencias por cliente o ciudad usamos `Map`. El costo esperado pasa de comparar pares (y hacer búsquedas repetidas) a una pasada lineal, con memoria adicional proporcional a las claves distintas.
2. **Elegir la estrategia según la forma de los datos.** Para una ventana fija de siete días usamos ventana deslizante O(n). Para presupuestos sobre precios ordenados usamos dos punteros O(p); cuando la entrada no está ordenada, incluimos el costo de ordenar O(p log p). Los complementos exactos se resuelven con `Map` en O(p) promedio.
3. **Cuidar memoria y mantener evidencia.** Para indicadores que solo acumulan un escalar preferimos una pasada O(1) en memoria auxiliar frente a cadenas que crean varios arreglos O(n). Conservamos verificaciones y laboratorios para comparar versiones; las mediciones son específicas del entorno y se repiten antes de fijar compromisos de servicio.

## Estructura del proyecto

```text
src/
  analitica.js          Indicadores, campañas y algoritmos del motor
  catalogo.js           Productos y precios para las tarjetas
  datos.js              Doce ventas de muestra del Día 1
  generador.js          Generador de historiales de venta
  reporte.js            Demostración final por consola
  verificar.js          Verificación de resultados y casos borde
  medir.js              Conteo de operaciones
  medirRendimiento.js   Mediciones analíticas con 10.000 ventas
  medirRecurrentes.js   Comparación de estrategias Set y Map
  medirSemanas.js       Comparación de fuerza bruta y ventana deslizante
  medirReportes.js      Comparación de informe legado y v1.0
RENDIMIENTO.md          Complejidad, evidencia y proyecciones
bitacora.md             Registro de retos y decisiones de la semana
```
