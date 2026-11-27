# Rendimiento del motor de analítica Café Origen

## Alcance y método

Este informe clasifica las funciones de `src/analitica.js` y las utilidades de `src/generador.js`. Se analiza el espacio auxiliar sin contar las ventas de entrada; sí se considera la memoria de las colecciones devueltas y de las estructuras temporales. `n` es el número de ventas, `p` el número de productos distintos, `q` el número de ciudades distintas y `r` el número de clientes recurrentes.

Los tiempos se midieron con Node.js sobre un conjunto generado de 10.000 ventas. `src/medirRendimiento.js` hace una llamada de calentamiento y registra la mediana de tres ejecuciones con `performance.now()` para cada función exportada que recibe el conjunto. Para `valorVenta` mide 10.000 llamadas en una reducción. Los resultados dependen del equipo, carga del sistema, motor JavaScript y datos generados; son evidencia de esta corrida, no garantías de latencia.

Para las funciones instrumentadas, se registra el contador de operaciones de `src/medir.js` con 10.000 ventas válidas: totalVendido `50.000`, ventaMayor `69.999`, totalPorCiudad `80.005` y primeraVenta `2`. Estos conteos siguen la definición del contador del proyecto (visitas y comparaciones/condiciones contadas), no equivalen a instrucciones de CPU.

## Complejidad por función

| Función | Qué hace | Tiempo | Espacio auxiliar | Justificación | Evidencia con 10.000 ventas |
|---|---|---:|---:|---|---:|
| `valorVenta` | Calcula cantidad por precio para una venta. | O(1) | O(1) | Un número fijo de accesos y una multiplicación. | 0,250 ms para 10.000 llamadas en `reduce`. |
| `crearContador` | Prepara el callback que incrementa un contador opcional. | O(1) | O(1) | Crea un cierre y conserva una referencia al objeto contador. | Sin medición aislada; se invoca una vez por llamada instrumentada. |
| `esVentaValida` | Valida cantidad y precio de una venta. | O(1) | O(1) | Número fijo de comprobaciones por venta. | Incluida en las mediciones de indicadores que recorren ventas. |
| `normalizarCiudad` | Recorta, colapsa espacios y pasa a minúsculas una ciudad. | O(s) | O(s) | Recorre y transforma una cadena de longitud `s`; si el tamaño de los nombres es acotado, O(1) respecto de `n`. | Incluida en funciones por ciudad; no medida aisladamente. |
| `totalVendido` | Suma subtotales de ventas válidas. | O(n) | O(1) | Un recorrido y acumulador escalar. | 0,579 ms; 50.000 operaciones. |
| `totalVendidoM` | Suma subtotales válidos con `filter`, `map` y `reduce`. | O(n) | O(n) | Los métodos examinan arreglos de hasta `n` y crean arreglos filtrado y transformado. | 0,611 ms. |
| `unidadesVendidas` | Suma las unidades de ventas válidas. | O(n) | O(1) | Un recorrido y un acumulador. | 0,403 ms. |
| `unidadesVendidasM` | Suma unidades válidas con métodos de arreglo. | O(n) | O(n) | `filter` y `map` crean arreglos proporcionales a `n`. | 0,578 ms. |
| `ventaMayor` | Devuelve la venta válida con mayor subtotal. | O(n) | O(1) | Recorre todas las ventas y conserva el máximo actual. | 0,644 ms; 69.999 operaciones. |
| `ticketPromedio` | Calcula el promedio por venta válida. | O(n) | O(1) | Un recorrido, total y contador escalar. | 0,471 ms. |
| `ventasPorCiudad` | Suma ventas válidas de una ciudad normalizada. | O(n) | O(1) | Revisa todas las ventas y acumula coincidencias en un escalar. | 1,148 ms. |
| `ventasPorCiudadM` | Calcula el mismo total con métodos de arreglo. | O(n) | O(n) | Filtra coincidencias, mapea subtotales y reduce; crea arreglos temporales. | 1,188 ms. |
| `totalCiudadCadena` | Normaliza ciudades, filtra ventas, mapea subtotales y suma. | O(n) | O(n) | Hace cuatro pasadas sobre el conjunto (la segunda y tercera pueden tener menos elementos); elimina constantes en tiempo, pero crea tres arreglos intermedios. | 0,943 ms. |
| `totalCiudadUnaPasada` | Suma el total de una ciudad con un único ciclo. | O(n) | O(1) | Una visita por venta, sin colecciones intermedias. | 1,105 ms. |
| `totalPorCiudad` | Agrupa subtotales por ciudad. | O(n) esperado | O(q), peor caso O(n) | Una pasada y diccionarios de totales/nombres, más el objeto de salida. El acceso a claves se considera O(1) esperado. | 2,369 ms; 80.005 operaciones. |
| `primeraVenta` | Devuelve la primera venta o `null`. | O(1) | O(1) | Solo comprueba longitud y lee el primer elemento. | <0,001 ms; 2 operaciones. |
| `clientesRecurrentes` | Busca clientes que aparecen en más de una venta. | O(n³) peor caso; O(n²) sin el coste de `includes` | O(r), peor caso O(n) | Compara pares y, cuando hay coincidencia, busca en un arreglo mediante `includes`, que puede examinar hasta `r` resultados. | 362,391 ms. |
| `agruparPorProducto` | Acumula un valor por producto válido. | O(n) esperado | O(p), peor caso O(n) | Una pasada y un diccionario con una entrada por producto. | No exportada ni medida aislada; su trabajo está incluido en `unidadesPorProducto` y `topProductosPorValor`. |
| `unidadesPorProducto` | Devuelve unidades agrupadas por producto. | O(n) esperado | O(p), peor caso O(n) | Llama al agrupador y construye el objeto de salida. | 1,108 ms. |
| `topProductosPorValor` | Agrupa ingresos, ordena productos y devuelve los primeros `k`. | O(n + p log p) esperado | O(p), peor caso O(n) | Agrupa en una pasada y ordena las `p` claves; también crea arreglos/objetos para el ranking. | 1,124 ms, con cinco productos posibles en el generador. |
| `ventasDelDia` | Filtra ventas de una fecha. | O(n) | O(n) | `filter` revisa todas las ventas y devuelve un arreglo de coincidencias. | 0,233 ms. |
| `enteroAleatorio` | Obtiene un entero aleatorio dentro de un rango. | O(1) | O(1) | Operaciones escalares y constantes. | Incluida en la medición del generador. |
| `generarVentas` | Produce un arreglo de `n` ventas. | O(n) | O(n) | Construye y devuelve una venta por iteración. | 1,891 ms. |

`s` representa la longitud de una cadena. Las complejidades de agrupación suponen acceso promedio constante a las propiedades del objeto JavaScript; si se consideran muchas claves o campos de longitud no acotada, el coste concreto puede variar.

## Proyección a 1.000.000 de ventas

Para las funciones lineales se proyecta aproximadamente 100 veces el tiempo observado con 10.000 ventas. En las funciones que crean colecciones el tamaño y la proporción de coincidencias también afectan el resultado. El generador conserva cinco ciudades y cinco productos, por lo que `q` y `p` permanecen acotados en esta proyección. Los números son estimaciones, no SLO ni promesas de producción.

| Reporte o función | Medición a 10.000 | Modelo de proyección | Estimación a 1.000.000 |
|---|---:|---|---:|
| `generarVentas` (crear la entrada, no análisis) | 1,891 ms | O(n), ×100 | ≈ 0,189 s |
| `valorVenta` (10.000 llamadas) | 0,250 ms | O(1) por llamada; ×100 llamadas por venta | ≈ 25 ms para 1.000.000 llamadas |
| `totalVendido` | 0,579 ms | O(n), ×100 | ≈ 0,058 s |
| `totalVendidoM` | 0,611 ms | O(n), ×100 | ≈ 0,061 s |
| `unidadesVendidas` | 0,403 ms | O(n), ×100 | ≈ 0,040 s |
| `unidadesVendidasM` | 0,578 ms | O(n), ×100 | ≈ 0,058 s |
| `ventaMayor` | 0,644 ms | O(n), ×100 | ≈ 0,064 s |
| `ticketPromedio` | 0,471 ms | O(n), ×100 | ≈ 0,047 s |
| `ventasPorCiudad` | 1,148 ms | O(n), ×100 | ≈ 0,115 s |
| `ventasPorCiudadM` | 1,188 ms | O(n), ×100 | ≈ 0,119 s |
| `totalCiudadCadena` | 0,943 ms | O(n), ×100; espacio O(n) | ≈ 0,094 s |
| `totalCiudadUnaPasada` | 1,105 ms | O(n), ×100; espacio O(1) | ≈ 0,111 s |
| `totalPorCiudad` | 2,369 ms | O(n) esperado, ×100 | ≈ 0,237 s |
| `primeraVenta` | <0,001 ms | O(1), no crece con n | <0,001 ms |
| `clientesRecurrentes` | 362,391 ms | Extrapolación empírica aproximadamente cuadrática, ×10.000 | ≈ 3.624 s (60 min) |
| `unidadesPorProducto` | 1,108 ms | O(n) con `p` fijo, ×100 | ≈ 0,111 s |
| `topProductosPorValor` | 1,124 ms | O(n + p log p), `p` fijo, ×100 | ≈ 0,112 s |
| `ventasDelDia` | 0,233 ms | O(n), ×100 | ≈ 0,023 s |

Las funciones internas (`crearContador`, `esVentaValida`, `normalizarCiudad`, `agruparPorProducto` y `enteroAleatorio`) no son reportes invocados de forma independiente; su coste está incluido en las funciones públicas que las usan. Su clasificación aparece arriba. Para el resumen básico, la suma de las proyecciones de `totalVendido`, `unidadesVendidas`, `ventaMayor` y `ticketPromedio` es aproximadamente **0,210 s**; para el reporte de productos, `unidadesPorProducto` más `topProductosPorValor` suma aproximadamente **0,223 s** con el catálogo fijo del generador.

La proyección de clientes recurrentes asume un conjunto generado con la distribución actual. El peor caso de la implementación es cúbico por las búsquedas repetidas con `includes`; una entrada adversa puede superar ampliamente esa estimación. Una medición anterior del mismo algoritmo con 100.000 ventas tardó 52,369 s y proyectaría aproximadamente 5.237 s (87 min) al multiplicar el tamaño por diez. La diferencia entre ambas proyecciones muestra por qué se deben tratar como órdenes de magnitud y volver a medir en el entorno de despliegue. El informe no proyecta el coste de generar el millón de ventas como parte de cada reporte.

## Riesgos al crecer los datos

Ordenados de mayor a menor riesgo:

1. **`clientesRecurrentes` — crítico.** Los ciclos comparan pares y `includes` busca repetidamente en la lista creciente de resultados. El peor caso es O(n³); incluso en los datos aleatorios medidos, 10.000 ventas ya tardaron unos 362 ms y la extrapolación cuadrática a un millón es de aproximadamente una hora.
2. **`topProductosPorValor` — alto si crece el catálogo.** Su agrupación es lineal, pero ordenar cuesta O(p log p). Hoy el generador limita `p` a cinco; un marketplace con un catálogo de tamaño creciente elimina esa protección.
3. **Versiones encadenadas (`totalCiudadCadena`, `ventasPorCiudadM`, `totalVendidoM`, `unidadesVendidasM`) — medio.** Siguen siendo O(n) en tiempo, pero crean varias colecciones temporales de tamaño proporcional a las ventas. Su presión de memoria puede importar antes que el tiempo.
4. **Agrupaciones (`totalPorCiudad`, `unidadesPorProducto`) — medio.** Recorren en tiempo lineal esperado, pero conservan resultados por cada ciudad o producto distinto. Su espacio crece con la cardinalidad de las claves.
5. **Recorridos lineales de resumen, ciudad y fecha — bajo/moderado.** `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad`, `totalCiudadUnaPasada` y `ventasDelDia` son O(n). Aumentan proporcionalmente con los datos, pero no tienen un crecimiento cuadrático.
6. **Funciones constantes — bajo.** `primeraVenta`, `valorVenta`, `crearContador` y `enteroAleatorio` hacen trabajo O(1) por llamada. `esVentaValida` también es O(1) por registro, aunque invocarla sobre todo el historial forma parte del recorrido O(n).

El orden combina complejidad asintótica, evidencia de tiempo y memoria adicional. La clasificación distingue el peor caso del comportamiento de la muestra generada; no infiere garantías de rendimiento a partir de una sola máquina.

## Plan de optimización

La primera candidata es `clientesRecurrentes`. El trabajo repetido es comparar cada venta con las posteriores y, cada vez que encuentra una coincidencia, volver a buscar ese identificador en `recurrentes` con `includes`. Se puede mantener un `Set` de clientes ya vistos y un `Set` de clientes recurrentes: al recorrer cada venta, si el cliente ya estaba visto se agrega al conjunto de recurrentes; después se registra como visto. Así se evita volver a recorrer la lista para comprobar pertenencia y se reduce el algoritmo esperado a O(n) tiempo, con O(n) memoria adicional. Esta mejora queda como propuesta; no se implementa en este minireto.

## Reproducir

- `node src/medir.js`: conteos de operaciones y tiempos de `clientesRecurrentes` para los tamaños definidos en ese script.
- `node src/medirRendimiento.js`: tiempo mediano reproducible de cada función exportada con 10.000 ventas.
- `node src/verificar.js`: equivalencia de los indicadores y de las dos versiones de total por ciudad con 10.000 ventas generadas.
- Las mediciones puntuales de esta tabla usaron una llamada de calentamiento y tres ejecuciones por función, reportando la mediana. Se deben repetir en el servidor objetivo antes de tomar decisiones de capacidad.
