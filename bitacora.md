# Bitácora de trabajo

## Minireto 1: Primer tueste: el repositorio y los datos
- Se creó esta bitácora para registrar cada cambio del proyecto.
- Se revisó la estructura inicial del repositorio y se confirmó que el proyecto está en un estado base con archivos principales en `src/`.
- `src/datos.js`: se representaron las 12 ventas de la tabla y se exportaron como `ventas`.
- `src/explorar.js`: se importaron las ventas y se agregó la salida de la cantidad de registros, el primer y último registro, el producto del elemento en el índice 4 y la tabla completa con `console.table`.


## Diccionario de datos

| Propiedad | Tipo | Significado |
|---|---|---|
| `id` | Número (`number`) | Identificador numérico de cada registro de venta. |
| `fecha` | Cadena de texto (`string`) | Fecha de la venta en formato `AAAA-MM-DD`. |
| `cliente` | Cadena de texto (`string`) | Código que identifica al cliente, por ejemplo `C01`. |
| `producto` | Cadena de texto (`string`) | Nombre o descripción del producto vendido. |
| `ciudad` | Cadena de texto (`string`) | Ciudad asociada a la venta. |
| `cantidad` | Número (`number`) | Cantidad de unidades registradas en la venta; incluye un registro con valor `0`. |
| `precio` | Número (`number`) | Precio registrado para el producto. La moneda no está especificada en los datos. |

## Casos borde detectados

- **Inconsistencia en el formato de ciudad:** aparecen `Medellín` y `medellín`, que probablemente representan la misma ciudad. **Decisión:** normalizar las ciudades a una forma canónica (por ejemplo, `Medellín`) antes de agrupar o comparar; conservar el valor original si se requiere trazabilidad.
- **Cantidad igual a cero:** el registro con `id` 8 tiene `cantidad: 0`, por lo que no representa unidades vendidas aunque esté en la tabla de ventas. **Decisión:** no eliminar ni cambiar el dato sin confirmar la fuente; marcarlo para revisión y excluirlo de cálculos de unidades efectivamente vendidas hasta aclararlo.
- **Códigos de cliente repetidos:** `C01`, `C02` y `C03` aparecen en más de una venta. Esto puede ser legítimo porque un cliente puede comprar varias veces, pero podría confundirse con duplicación de registros. **Decisión:** mantener cada venta como registro independiente y no deduplicar por `cliente`; verificar duplicados usando el identificador de venta (`id`) y el resto de los datos.
- **Clientes sin catálogo de referencia:** los códigos `C01`–`C08` no incluyen información que permita validar a qué cliente corresponde cada código. **Decisión:** conservarlos como identificadores opacos y solicitar un catálogo de referencia solo si se necesita validar o enriquecer la identidad del cliente.

## Minireto 2: Los números del día: recorrer, filtrar y acumular

**Regla de validación:** recorrer cada registro de `ventas`. Si `cantidad` no es numérica o es negativa, o `precio` no es numérico o es negativo, marcar el registro para revisión y no incluirlo en los indicadores. Si `cantidad` es `0`, marcarlo para revisión y excluirlo de los cálculos como venta sin unidades. Una fila válida con cantidad mayor que cero cuenta como una compra, incluso si comparte código de cliente con otra fila.

### Venta total (ingresos)

```text
iniciar totalVentas en 0
recorrer cada venta con un ciclo
  si la venta pasa la regla de validación
    calcular subtotal = cantidad * precio
    acumular subtotal en totalVentas
mostrar totalVentas
```

### Unidades vendidas

```text
iniciar totalUnidades en 0
recorrer cada venta con un ciclo
  si la venta pasa la regla de validación
    acumular cantidad en totalUnidades
mostrar totalUnidades
```

### Venta más grande por transacción

```text
iniciar ventaMayor en null
iniciar registroVentaMayor en null
recorrer cada venta con un ciclo
  si la venta pasa la regla de validación
    calcular subtotal = cantidad * precio
    si ventaMayor es null o subtotal > ventaMayor
      asignar subtotal a ventaMayor
      guardar la venta actual en registroVentaMayor
si ventaMayor sigue en null
  informar que no hay ventas válidas para comparar
si no
  mostrar ventaMayor y registroVentaMayor
```

### Ticket promedio por compra

```text
iniciar totalTickets en 0
iniciar cantidadCompras en 0
recorrer cada venta con un ciclo
  si la venta pasa la regla de validación
    calcular subtotal = cantidad * precio
    acumular subtotal en totalTickets
    incrementar cantidadCompras en 1
si cantidadCompras es mayor que 0
  calcular ticketPromedio = totalTickets / cantidadCompras
  mostrar ticketPromedio
si no
  informar que no se puede calcular porque no hay compras válidas
```
Algoritmo PSeInt

En ese recorrido, `totalVentas` acumula los subtotales, `totalUnidades` acumula las cantidades, `mayorVenta` conserva el máximo y `cantidadCompras` funciona como contador para el promedio. La bandera `hayVentasValidas` permite detectar que no existe máximo cuando no se encontró ninguna compra válida.

Con los valores de ejemplo, el algoritmo debe mostrar total vendido `985000`, unidades `21`, venta mayor `168000` (registro 10) y ticket promedio `89545.4545...`.

**Criterio del ticket promedio:** cada fila válida representa una compra; no se agrupan ni se cuentan clientes únicos. La venta más grande se compara por el subtotal de la transacción (`cantidad * precio`), no solo por el precio unitario.

- `src/analitica.js`: se creó y exportó `valorVenta(venta)`, que calcula el subtotal de una venta multiplicando `cantidad` por `precio`, como función reutilizable para los indicadores.
- `src/analitica.js`: se añadieron `totalVendido(ventas)`, `unidadesVendidas(ventas)` y `ventaMayor(ventas)` usando ciclos `for...of`. Las tres excluyen registros con cantidad cero, cantidades o precios no numéricos y valores negativos; `ventaMayor` devuelve el registro completo o `null` si no encuentra ventas válidas.
- `src/analitica.js`: se añadió y exportó `ticketPromedio(ventas)`, que acumula el valor de cada venta válida y lo divide entre la cantidad de ventas válidas (cantidad mayor que cero); devuelve `null` cuando no hay ventas válidas para evitar división por cero.
- `src/analitica.js`: se añadió y exportó `ventasPorCiudad(ventas, ciudad)`, que suma el valor de las ventas válidas de la ciudad solicitada. La comparación ignora diferencias de mayúsculas, espacios al inicio o al final y espacios consecutivos; si la ciudad buscada no es texto o queda vacía, devuelve `0`.

### Pruebas por tamaño de entrada y criterio para arreglo vacío

Se probaron las funciones que reciben el arreglo de ventas con el arreglo completo, un arreglo de un solo elemento (`ventas[0]`) y un arreglo vacío. Para `ventasPorCiudad` se consultó `Medellín` en los tres casos.

| Entrada | `totalVendido` | `unidadesVendidas` | `ventaMayor` | `ticketPromedio` | `ventasPorCiudad(..., "Medellín")` |
|---|---:|---:|---|---:|---:|
| Arreglo completo | `985000` | `21` | Registro `id: 10` | `89545.45` aprox. | `356000` |
| Un elemento (`id: 1`) | `84000` | `2` | Registro `id: 1` | `84000` | `84000` |
| Arreglo vacío | `0` | `0` | `null` | `null` | `0` |

**Decisión para entradas vacías:** los acumuladores (`totalVendido`, `unidadesVendidas` y `ventasPorCiudad`) devuelven `0`; `ventaMayor` devuelve `null` porque no hay un registro que retornar; `ticketPromedio` devuelve `null` porque el promedio no está definido sin ventas y no se debe dividir entre cero. `valorVenta` recibe una venta individual, no un arreglo, por lo que se probó aparte con `ventas[0]` y devolvió `84000`.

### Verificación manual con tabla de traza

Se recorrieron las ventas en orden. Para cada cantidad mayor que cero se calculó `cantidad × precio`, se sumó al acumulado y se contó una venta válida. El registro `id: 8`, con cantidad `0`, se excluye según la regla definida.

| ID | Operación manual | Subtotal incluido | Acumulado de ventas | Ventas válidas acumuladas |
|---:|---|---:|---:|---:|
| 1 | `2 × 42000` | `84000` | `84000` | 1 |
| 2 | `1 × 26000` | `26000` | `110000` | 2 |
| 3 | `1 × 95000` | `95000` | `205000` | 3 |
| 4 | `1 × 42000` | `42000` | `247000` | 4 |
| 5 | `3 × 45000` | `135000` | `382000` | 5 |
| 6 | `2 × 26000` | `52000` | `434000` | 6 |
| 7 | `1 × 120000` | `120000` | `554000` | 7 |
| 8 | Cantidad `0`: se excluye | `—` | `554000` | 7 |
| 9 | `2 × 45000` | `90000` | `644000` | 8 |
| 10 | `4 × 42000` | `168000` | `812000` | 9 |
| 11 | `1 × 95000` | `95000` | `907000` | 10 |
| 12 | `3 × 26000` | `78000` | `985000` | 11 |

El cálculo manual da **total vendido = 985000** y **11 ventas válidas**; por tanto, `ticketPromedio = 985000 / 11 = 89545.4545…` (aprox. `89545.45`). La ejecución del programa devolvió `totalVendido(ventas) = 985000` y `ticketPromedio(ventas) = 89545.45454545454`, coincidiendo con la traza manual.

## Minireto 3: indicadores con métodos de arreglo

- Antes de modificar, se verificó que las versiones con ciclos `totalVendido`, `unidadesVendidas` y `ventasPorCiudad` ya existían, pero sus equivalentes con sufijo `M` no estaban implementados.
- `src/analitica.js`: se añadieron y exportaron `totalVendidoM`, `unidadesVendidasM` y `ventasPorCiudadM`, construidas con `filter`, `map` y `reduce`. Reutilizan la misma validación de venta y, en el caso de ciudad, la misma normalización que las funciones con ciclos.
- Se compararon, con igualdad estricta, cada versión `M` y su ciclo para el arreglo completo, un arreglo de un elemento y un arreglo vacío. También se compararon ventas por ciudad para `Medellín`, incluyendo espacios sobrantes y variación de mayúsculas. Todos los pares devolvieron exactamente el mismo resultado: total general `985000`, unidades `21`, total de Medellín `356000`; para arreglo vacío, `0` en los tres indicadores.
- `src/verificar.js`: se creó un ejecutable que invoca ambas versiones de cada indicador con los mismos datos y muestra `OK` o `DIFERENTE`. Compara total y unidades, además de ventas por ciudad para Medellín (incluyendo espacios y mayúsculas), Bogotá, Cali y Pereira; ejecuta los casos con ventas completas, una venta y arreglo vacío, y termina con código de error si algún par no coincide.

### Agrupaciones y rankings de ventas

- `totalPorCiudad(ventas)`
  - **¿Qué recorro?** Cada registro de venta.
  - **¿Qué filtro?** Solo ventas válidas con ciudad de texto no vacía.
  - **¿Qué transformo?** Normalizo la ciudad quitando espacios sobrantes, reduciendo espacios consecutivos e ignorando mayúsculas; el nombre de salida conserva la primera forma legible encontrada.
  - **¿Qué acumulo?** El subtotal (`cantidad × precio`) de cada venta válida.
  - **¿Cómo agrupo?** En un objeto diccionario por ciudad normalizada, para que diferencias como `Bogotá` y `Bogotá ` pertenezcan al mismo grupo.
- `unidadesPorProducto(ventas)`
  - **¿Qué recorro?** Cada registro de venta.
  - **¿Qué filtro?** Solo ventas válidas con nombre de producto de texto no vacío.
  - **¿Qué transformo?** Tomo el nombre del producto y su cantidad; conservo el nombre tal como está en los datos.
  - **¿Qué acumulo?** Las unidades (`cantidad`) vendidas.
  - **¿Cómo agrupo?** En un objeto diccionario usando el nombre del producto como clave.
- `topProductosPorValor(ventas, k)`
  - **¿Qué recorro?** Cada registro de venta para construir los totales por producto.
  - **¿Qué filtro?** Solo ventas válidas con nombre de producto de texto no vacío.
  - **¿Qué transformo?** Cada venta válida a su subtotal (`cantidad × precio`) y los acumulados a elementos `{ producto, total }`.
  - **¿Qué acumulo?** El dinero generado por las ventas de cada producto.
  - **¿Cómo agrupo?** En un objeto diccionario por producto; después ordeno una lista nueva de mayor a menor total y tomo los primeros `k`, sin modificar el arreglo recibido. En empates, ordeno alfabéticamente por producto. `k` debe ser un entero no negativo; de lo contrario, se lanza `RangeError`.
- Resultados comprobados con los datos actuales: por ciudad, Medellín `356000`, Bogotá `276000`, Cali `185000` y Pereira `168000`; por unidades, Huila `7`, Nariño `6`, Sierra `5`, Prensa francesa `2` y Molino manual `1`. El top 3 por valor es Huila (`294000`), Sierra (`225000`) y Prensa francesa (`190000`).
- Se comprobó que `topProductosPorValor` no modifica el arreglo original, que `k = 0` devuelve una lista vacía, que un `k` mayor al número de productos devuelve todos y que `k` negativo o fraccionario produce `RangeError`.
- Se ejecutó `node src/verificar.js`: todos los pares ciclo/métodos mostraron `OK` para los datos completos, una venta y el arreglo vacío.

## Minireto 4: reporte de negocio y depuración

- `src/reporte.js`: se integraron el resumen general, las ventas por ciudad, las unidades por producto, el top 3 por valor y resúmenes para `2026-09-01` (con ventas) y `2026-09-07` (sin ventas). Los importes se presentan en pesos colombianos con `toLocaleString("es-CO")`, con etiquetas alineadas y una indicación explícita de ticket no aplicable cuando no hay ventas válidas.
- `src/analitica.js`: se añadió `ventasDelDia(ventas, fecha)`, que devuelve los registros de la fecha solicitada, sin descartar registros con cantidad cero para que sigan disponibles para revisión. Una fecha no textual o vacía devuelve `[]`.
- `README.md`: se explicó el propósito del proyecto, los comandos para ejecutarlo y las preguntas de negocio que responde.

### Depuración del problema: una ciudad aparece duplicada

- **Síntoma:** una ciudad como Bogotá aparece en dos grupos separados.
- **Entrada que lo produce:** dos registros equivalentes con `ciudad: "Bogotá"` y `ciudad: "Bogotá "`.
- **Hipótesis:** el agrupamiento usa el valor crudo como clave y no elimina los espacios sobrantes.
- **Prueba realizada:** se agrupó ese par con una implementación de referencia que usa directamente `totales[venta.ciudad]`; genera dos claves (`"Bogotá"` y `"Bogotá "`). Luego se pasó la misma entrada a `totalPorCiudad`; normaliza ambas claves y produce un único grupo con el total combinado.
- **Causa:** las cadenas con espacio final son claves distintas en un objeto de JavaScript.
- **Corrección:** `totalPorCiudad` agrupa por el nombre normalizado (espacios recortados y colapsados, y comparación sin distinguir mayúsculas), conservando una etiqueta legible para mostrar.

### Depuración del problema: ticket promedio `NaN` en un día sin ventas

- **Síntoma:** el ticket promedio aparece como `NaN` al consultar una fecha sin ventas.
- **Entrada que lo produce:** el arreglo vacío devuelto por `ventasDelDia(ventas, "2026-09-07")`.
- **Hipótesis:** se divide el total entre el número de ventas sin comprobar si el divisor es cero.
- **Prueba realizada:** la operación ingenua `totalVendido(diaSinVentas) / diaSinVentas.length` produce `NaN` (`0 / 0`). `ticketPromedio(diaSinVentas)` devuelve `null`, y el reporte lo presenta como “No aplica (sin ventas válidas)”, sin imprimir `NaN`.
- **Causa:** no hay ventas válidas para definir el promedio y la división `0 / 0` no tiene resultado numérico.
- **Corrección:** `ticketPromedio` retorna `null` si no encuentra ventas válidas; el reporte comprueba explícitamente ese valor antes de formatear el importe. La misma protección se aplica al promedio del día sin ventas.
- **Verificación final:** `node src/reporte.js` presentó los resúmenes general, por ciudad, por producto y de ambos días. Se comprobó que la salida no contiene `NaN` ni `undefined` y que cada ciudad normalizada aparece en un solo grupo. `node src/verificar.js` terminó correctamente con todos los pares en `OK`; `git diff --check` no reportó problemas.

## Día 2
## Minireto 5: generar datos y contar operaciones

### Predicción antes de medir

Antes de ejecutar las funciones con historiales grandes, predigo que al multiplicar `n` por 10:

| Función | Predicción del crecimiento de operaciones | Justificación inicial |
|---|---:|---|
| `totalVendido` | Aproximadamente ×10 | Recorre todas las ventas una vez y valida cada elemento. |
| `ventaMayor` | Aproximadamente ×10 | Recorre todas las ventas una vez y compara cada subtotal con el máximo actual. |
| `totalPorCiudad` | Aproximadamente ×10 | Recorre las ventas una vez y acumula cada subtotal en un grupo; la lista de ciudades generada tiene un máximo fijo de cinco. |
| `primeraVenta` | ×1 (sin crecimiento) | Comprueba si hay elementos y, si los hay, consulta el primero. |

### Implementación y medición

- `src/generador.js`: se agregó `generarVentas(n)`, que genera ventas con los campos del Día 1, identificadores consecutivos, fechas de septiembre de 2026, productos y precios fijos, cinco ciudades, entre `1` y `floor(n / 3)` clientes distintos (con un mínimo de uno cuando `n` es pequeño) y cantidades entre `1` y `5`. Se rechazan tamaños que no sean enteros no negativos.
- `src/analitica.js`: `totalVendido`, `ventaMayor` y `totalPorCiudad` aceptan un contador opcional `{ operaciones: 0 }`. Cada versión incrementa el contador por elemento visitado y por cada condición/comparación evaluada. Se agregó `primeraVenta`, que devuelve la primera venta o `null` para el arreglo vacío y cuenta su comprobación de longitud y el acceso al primer elemento.
- `src/medir.js`: ejecuta las cuatro funciones para `n = 100`, `1.000`, `10.000` y `100.000`, y muestra los conteos con `console.table`.

### Resultados observados y clasificación

| `n` | `totalVendido` | `ventaMayor` | `totalPorCiudad` | `primeraVenta` |
|---:|---:|---:|---:|---:|
| 100 | 500 | 699 | 805 | 2 |
| 1.000 | 5.000 | 6.999 | 8.005 | 2 |
| 10.000 | 50.000 | 69.999 | 80.005 | 2 |
| 100.000 | 500.000 | 699.999 | 800.005 | 2 |

- **`totalVendido`: O(n).** El ciclo visita cada venta y ejecuta la validación; al multiplicar `n` por diez, las operaciones también se multiplican exactamente por diez (por ejemplo, `5.000` a `50.000`).
- **`ventaMayor`: O(n).** Recorre el arreglo completo, valida cada venta y compara su subtotal con el máximo. Los conteos crecen aproximadamente diez veces por cada aumento de diez veces en `n` (`699` a `6.999`, luego `69.999` y `699.999`).
- **`totalPorCiudad`: O(n).** Recorre cada venta y luego cada grupo de ciudad. En el generador hay como máximo cinco ciudades, así que el recorrido adicional queda acotado; incluso si se consideran hasta `n` ciudades distintas, el trabajo sigue siendo lineal. Los conteos observados (`805`, `8.005`, `80.005`, `800.005`) confirman ese crecimiento.
- **`primeraVenta`: O(1).** Solo comprueba la longitud y accede al primer elemento; el contador se mantiene en `2` para todos los tamaños.

Las mediciones coinciden con la predicción: ninguna de estas cuatro funciones tiene dos ciclos anidados que recorran el historial, por lo que ninguna se clasifica como O(n²). Las cifras representan el modelo de operaciones instrumentado (visitas y condiciones/comparaciones), no tiempo de reloj.

## Minireto 6: el reporte que se volvió lento

### Verificación con las ventas iniciales

Se agregó `clientesRecurrentes(ventas)` a `src/analitica.js`, conservando el algoritmo de ciclos anidados propuesto. Al ejecutarlo con las 12 ventas de `src/datos.js`, devuelve `["C01", "C02", "C03"]`, como se esperaba.

### Traza manual para cinco ventas

Para ilustrar las comparaciones, se toma este arreglo pequeño:

| Índice | Cliente |
|---:|---|
| 0 | A |
| 1 | B |
| 2 | A |
| 3 | C |
| 4 | B |

El ciclo interior compara cada par de índices `i < j` exactamente una vez:

| `i` | Pares comparados |
|---:|---|
| 0 | (0,1), (0,2), (0,3), (0,4) |
| 1 | (1,2), (1,3), (1,4) |
| 2 | (2,3), (2,4) |
| 3 | (3,4) |

Son **10 comparaciones entre pares de clientes** (`A` con `A` y `B` con `B` son coincidencias). Además, cuando encuentra A repetido, `includes` se ejecuta con el arreglo vacío y no compara elementos; cuando encuentra B repetido, `includes` comprueba el único elemento guardado (A), haciendo **1 comparación adicional**. Total para esta traza: **11 comparaciones de igualdad** si se cuentan también las búsquedas de `includes`.

Para `n` ventas, la comparación de todos los pares realiza exactamente:

```text
(n - 1) + (n - 2) + ... + 1 = n(n - 1) / 2
```

Por lo tanto, solo el ciclo anidado es O(n²).

### Medición de tiempo

`src/medir.js` mide con `console.time` y `console.timeEnd` el algoritmo para `n = 1.000`, `2.000`, `4.000`, `8.000` y `16.000`, usando historiales del generador.

| n | Tiempo medido |
|---:|---:|
| 1.000 | 7,682 ms |
| 2.000 | 42,484 ms |
| 4.000 | 87,429 ms |
| 8.000 | 248,491 ms |
| 16.000 | 962,228 ms |

Al duplicar `n`, los tiempos de estas corridas crecieron aproximadamente ×5,53, ×2,06, ×2,84 y ×3,87, respectivamente. Con tamaños mayores la tendencia se acerca a ×4, como predice O(n²), aunque el costo fijo, el JIT de JavaScript y la variación de la distribución aleatoria afectan las mediciones pequeñas.

### Costo oculto de `includes` y proyección

`recurrentes.includes(cliente)` recorre linealmente el arreglo de resultados en el peor caso. Si hay `r` clientes recurrentes, una llamada puede costar O(r). En el peor caso general hay O(n²) pares y cada coincidencia puede provocar una búsqueda de hasta O(n), por lo que esta implementación puede llegar a **O(n³)**; el ciclo anidado por sí solo es O(n²). Con la distribución aleatoria del generador, el coste medido puede diferir de ese peor caso.

Usando el último dato de 16.000 ventas y el modelo cuadrático, la estimación previa para 100.000 fue `0,962228 s × (100.000 / 16.000)² ≈ 37,6 s`, menor a dos minutos, así que se ejecutó:

| n | Tiempo medido |
|---:|---:|
| 100.000 | 52,369 s |

Con el valor medido a 100.000 y el mismo modelo cuadrático, la proyección para 1.000.000 es `52,369 s × 10² ≈ 5.236,9 s`, es decir, **aproximadamente 1 h 27 min**. Es una proyección para la distribución aleatoria del generador, no una garantía: con entradas adversas, el costo de `includes` puede acercar el tiempo al peor caso cúbico, y no se ejecutó el tamaño de un millón.

### Conclusión para la gerente

El reporte compara cada venta con muchas otras; al crecer el historial, la cantidad de comparaciones aumenta mucho más rápido que la cantidad de ventas. Por eso, algo que parece instantáneo con pocos datos puede tardar varios minutos cuando se analiza un año completo.

## Minireto 7: complejidad espacial y recorrido por ciudad

### Comparación de las dos versiones

- `totalCiudadCadena(ventas, ciudad)` normaliza la ciudad de cada registro con `map`, conserva solo ventas válidas de la ciudad con `filter`, calcula cada subtotal con otro `map` y los suma con `reduce`.
- `totalCiudadUnaPasada(ventas, ciudad)` normaliza y valida cada venta, y acumula el subtotal en una sola pasada, sin construir arreglos intermedios.
- `src/verificar.js` genera 10.000 ventas y compara ambas funciones para `"  bOgOtÁ "`; ambas producen el mismo total. La prueba también verifica implícitamente la normalización de espacios y mayúsculas.

Para `n` ventas y `m` ventas coincidentes, la cadena realiza cuatro recorridos: el primer `map` y `filter` examinan `n` registros; el segundo `map` y el `reduce` examinan `m`. Crea tres arreglos intermedios, de tamaños `n`, hasta `n` y hasta `n`. Por tanto, su tiempo es O(n + m) = **O(n)** y su espacio auxiliar es **O(n)**. La versión de una pasada visita cada venta una vez: tiempo **O(n)** y espacio auxiliar **O(1)**, aparte de almacenamiento para el resultado numérico. Se conserva la versión encadenada como ejemplo para comparar legibilidad y memoria; para el motor se elige `totalCiudadUnaPasada`, porque procesa historiales grandes en un servidor con memoria limitada, manteniendo el estilo legible del método de ciudad existente.

Aunque la cadena recorre el arreglo cuatro veces, su tiempo no es O(4n): en Big O se omiten los factores constantes, así que **O(4n) = O(n)**. La diferencia relevante aquí es el número de pasadas y la memoria temporal, no el orden asintótico temporal.

### Complejidad espacial de las funciones del motor

Se analiza el espacio máximo ocupado respecto de `n`, sin contar el arreglo de entrada. Para agrupaciones, `q` es el número de ciudades distintas y `p` el número de productos distintos (`q, p ≤ n`). Se asume que el tamaño de las cadenas de campos es acotado al crecer el número de ventas.

| Función o grupo | Espacio auxiliar | Justificación |
|---|---:|---|
| `valorVenta`, `esVentaValida`, `normalizarCiudad`, `primeraVenta` | O(1) | Trabajan con una venta o unos pocos valores; no conservan colecciones proporcionales a `n`. |
| `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad`, `totalCiudadUnaPasada` | O(1) | Un acumulador y un número fijo de variables durante el recorrido. |
| `totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM`, `totalCiudadCadena`, `ventasDelDia` | O(n) | `filter`/`map`/`reduce` o `filter` producen uno o más arreglos cuyo tamaño puede crecer con las ventas. |
| `totalPorCiudad` | O(q), peor caso O(n) | Guarda totales y nombres por ciudad distinta y crea las entradas del objeto de salida. |
| `agruparPorProducto`, `unidadesPorProducto` | O(p), peor caso O(n) | Mantienen una entrada por producto distinto; `unidadesPorProducto` también crea el objeto de salida. |
| `clientesRecurrentes` | O(n) | El arreglo de clientes recurrentes puede crecer hasta el número de ventas. |
| `topProductosPorValor` | O(p), peor caso O(n) | Crea entradas, objetos mapeados y arreglos para ordenar productos distintos; `slice` crea además la lista final de hasta el límite solicitado. |
| `crearContador` | O(1) | Construye un cierre y maneja un solo contador. |
| `enteroAleatorio` | O(1) | Calcula un valor y no crea colecciones. |
| `generarVentas` | O(n) | Construye y devuelve el arreglo con las `n` ventas. |

Las funciones de agrupación no son O(1) espacial solo porque recorran el arreglo una vez: sus diccionarios guardan resultados para cada clave distinta. Asimismo, `topProductosPorValor` necesita memoria proporcional al número de productos distintos para construir y ordenar el ranking. Las cadenas temporales usadas al normalizar ciudades dependen de la longitud del nombre; bajo la suposición usual de campos de longitud acotada, no cambian la clasificación espacial respecto de `n`.

### Revisión del informe y respuesta

- **Observación del compañero revisor:** la primera versión de `RENDIMIENTO.md` afirmaba una mediana con calentamiento para 10.000 ventas, pero `src/medir.js` no reproducía esa cifra de `clientesRecurrentes` ni medía de esa forma el resto de las funciones.
- **Respuesta/corrección:** acepté la observación. Agregué `src/medirRendimiento.js`, que genera un conjunto de 10.000 ventas, calienta cada función, mide tres ejecuciones con `performance.now()` y reporta la mediana. Volví a ejecutar el benchmark; la mediana de `clientesRecurrentes` fue `362,391 ms`. Actualicé la tabla, las proyecciones de 1.000.000 y los riesgos en `RENDIMIENTO.md` usando esos resultados, y añadí el comando para repetir la medición. La cifra anterior fue reemplazada.


## Día 3
## Minireto 9: clientes recurrentes en tiempo real

### Método de resolución

1. **Entender:** la entrada es un arreglo de ventas, donde cada registro incluye el identificador `cliente`; la salida es la lista de clientes que aparecen al menos dos veces. Las entradas pueden estar vacías o tener una sola compra. Un identificador inválido o vacío no representa un cliente válido para este análisis.
2. **Ejemplos y casos borde:** las 12 ventas del Día 1 producen `C01`, `C02` y `C03`; `[]` devuelve `[]`; una sola venta de `A` devuelve `[]`; dos ventas de `A` devuelven `["A"]`. Como las tres implementaciones pueden conservar distintos órdenes, las comprobaciones comparan los resultados ordenados.
3. **Fuerza bruta:** `clientesRecurrentes` compara cada venta `i` con las posteriores `j` y usa `includes` para evitar duplicados. Esto realiza aproximadamente `n(n-1)/2` comparaciones de pares, con complejidad temporal O(n²) solo por los ciclos, y puede volverse O(n³) al incluir las búsquedas lineales de `includes` en el peor caso. La medición previa llegó a aproximadamente 52,369 s con 100.000 ventas.
4. **Optimización:** dos conjuntos permiten marcar clientes ya vistos y agregar la primera repetición a los recurrentes. También se puede contar cada cliente en un `Map`. Ambas estructuras ofrecen búsqueda, inserción y actualización en tiempo promedio constante.

### Implementaciones

- `clientesRecurrentesSet(ventas)` usa `vistos` y `recurrentes`. Cuando un cliente válido aparece por segunda vez, se conserva en el segundo conjunto. Complejidad O(n) promedio en tiempo y O(r) en espacio, donde `r` es el número de clientes distintos o recurrentes según el caso.
- `comprasPorCliente(ventas)` construye un `Map` que relaciona cada identificador válido con su cantidad de compras. Complejidad O(n) promedio en tiempo y O(c) en espacio, donde `c` es el número de clientes distintos.
- `clientesRecurrentesMap(ventas)` obtiene las frecuencias y conserva las claves cuya cantidad supera uno. Complejidad O(n) promedio en tiempo y O(c) en espacio auxiliar.

Las tres versiones ignoran identificadores que no sean cadenas no vacías. El identificador se conserva sin convertir mayúsculas o espacios; el diccionario de datos no define una normalización adicional para clientes.

### Verificaciones

Se compararon los resultados originales, con `Set` y con `Map` con los datos del Día 1 y con 5.000 ventas generadas. Las pruebas también cubrieron arreglo vacío, una compra y dos compras del mismo cliente. En todos los casos, los tres resultados ordenados coinciden.

### Medición comparativa

| n | original | Set | Map |
|---:|---:|---:|---:|
| 1.000 | 5,199 ms | 0,175 ms | 0,250 ms |
| 10.000 | 396,347 ms | 1,287 ms | 1,977 ms |
| 100.000 | omitida: aproximadamente 52,369 s medido anteriormente | 24,352 ms | 9,930 ms |

La versión original no se ejecutó de nuevo con 100.000 ventas porque su medición previa excedió ampliamente el límite exigido de un segundo. Las implementaciones con `Set` y `Map` quedaron muy por debajo de ese límite en la medición disponible.

### Intercambio entre tiempo y memoria

Las soluciones optimizadas usan memoria adicional proporcional a la cantidad de clientes distintos: dos conjuntos en la versión `Set` y un mapa de frecuencias en la versión `Map`. A cambio, eliminan los pares repetidos y las búsquedas lineales sobre `recurrentes`. Es un intercambio favorable para el marketplace, porque el tiempo disminuye de minutos o segundos a decenas de milisegundos con 100.000 ventas. La versión con `Map` además proporciona una estructura reutilizable para otros análisis de compras por cliente.

## Minireto 11: mejor semana y presupuesto exacto

### Fuerza bruta de la mejor semana

`mejorSemanaBruta(dias, k)` suma desde cero cada bloque posible. Si `n` es el número de días, puede haber `n-k+1` bloques y cada uno se suma `k` veces, así que la complejidad es O(nk). Para `k = 7` fijo, el coste se comporta como O(n), pero conserva el factor constante de sumar siete valores por posición. Si `k` crece con `n`, la complejidad puede llegar a O(nk), peor caso O(n²). El espacio adicional es O(1). Devuelve el total máximo y el índice de inicio; si `k` no es válido o excede el arreglo, devuelve `null` o lanza `RangeError` según corresponda.

### Ventana deslizante

`mejorSemana(dias, k)` suma la primera ventana una sola vez y luego resta el elemento que sale y suma el elemento que entra. Con `n` días y `k` fijo, hace O(n) operaciones después de la suma inicial y usa O(1) memoria adicional. Empata en el primer índice encontrado, conservando la primera mejor semana.

Las tres primeras ventanas de septiembre son:

| Posición inicial | Días incluidos | Total |
|---:|---|---:|
| 0 | 320 + 410 + 280 + 390 + 510 + 620 + 700 | 3230 |
| 1 | 410 + 280 + 390 + 510 + 620 + 700 + 300 | 3210 |
| 2 | 280 + 390 + 510 + 620 + 700 + 300 + 290 | 3090 |

Al pasar de la posición 0 a la 1 se resta 320 y se suma 300. Así continúa hasta comparar todas las ventanas. Para los datos de septiembre, ambas versiones coinciden en el máximo `3670` con inicio `23` (día 24 si se cuenta desde uno). Con 100.000 días aleatorios también coincidieron dentro de la misma corrida, aunque el índice exacto cambia con cada ejecución.

En una medición aparte con 100.000 días aleatorios, fuerza bruta tardó `0,876 ms` y la ventana deslizante `0,234 ms`. Para `k = 7` fijo ambas tienen complejidad teórica O(n), pero la ventana evita las sumas repetidas y hace menos trabajo; con `k` variable, la ventaja teórica se vuelve más clara: fuerza bruta O(nk), ventana O(n).

### Dos punteros para el presupuesto

`parMasCercano(precios, presupuesto)` copia el catálogo recibido y lo ordena por precio creciente, sin modificar el arreglo original. Usa dos índices: izquierdo inicia en el menor precio y derecho en el mayor. Si la suma cabe en el presupuesto, guarda el par y mueve el izquierdo para intentar una suma mayor; si supera el presupuesto, mueve el derecho hacia precios menores.

Para presupuesto 100.000:

| izquierda | derecho | Precio izquierdo | Precio derecho | Suma | Acción |
|---:|---:|---:|---:|---:|---|
| 18.000 | 120.000 | 18.000 | 120.000 | 138.000 | Suma mayor que el presupuesto: mover derecha |
| 18.000 | 95.000 | 18.000 | 95.000 | 113.000 | Mover derecha |
| 18.000 | 79.000 | 18.000 | 79.000 | 97.000 | Guardar; mover izquierda |
| 26.000 | 79.000 | 26.000 | 79.000 | 105.000 | Mover derecha |
| 26.000 | 45.000 | 26.000 | 45.000 | 71.000 | Guardar no mejora |

El mejor resultado fue Filtros de papel x100 (18.000) + Origen Huila 1 kg (79.000), suma 97.000. Con 140.000 encontró Origen Sierra 500 g (45.000) + Prensa francesa (95.000), suma exacta 140.000. Con 40.000 devolvió `null`, porque el par válido más barato suma 44.000.

### Complejidad del presupuesto

Ordenar `p` precios cuesta O(p log p) tiempo y O(p) espacio auxiliar por la copia y el orden según la implementación. Después, recorrerlos con dos punteros cuesta O(p). Por tanto, la función completa es **O(p log p)** en tiempo y **O(p)** en espacio. Si los precios ya estuvieran garantizados como ordenados, solo quedaría el recorrido de dos punteros: O(p) tiempo y O(1) espacio adicional aparte de la entrada.

## MiniReto 12: integración y entrega del motor v1.0

### Reporte final

- `src/reporte.js` ahora ejecuta todo el análisis en un único comando y usa las versiones optimizadas: clientes recurrentes con `Set`, producto estrella y cliente único con `Map`, totales agrupados, combo exacto con complementos, presupuesto con dos punteros y mejor semana con ventana deslizante.
- El comando `node src/reporte.js` usa las ventas reales del Día 1; `node src/reporte.js 100000` genera y reporta 100.000 ventas de prueba. El periodo diario se agrega con una pasada y se completa con días sin ventas antes de aplicar la ventana de siete días.
- El reporte presenta resumen general, resultados por ciudad y producto, top 10 por valor, clientes recurrentes, producto estrella por ciudad, combos, cliente para cupón y mejor semana; también conserva resúmenes para la primera y última fecha registrada.

### Comparación v0.1 y v1.0

`src/medirReportes.js` genera los datos antes de cronometrar y compara el mismo constructor/renderizador del reporte, sustituyendo únicamente la estrategia cuadrática legada por la versión con Set. La consola se captura durante la medición para contar cálculos y formateo sin incluir I/O variable de terminal.

| Ventas | v0.1 (recurrencia cuadrática) | v1.0 (recurrencia con Set) |
|---:|---:|---:|
| 10.000 | 486,270 ms | 29,949 ms |
| 100.000 | 59.361,423 ms (59,4 s) | 232,846 ms |

Con 100.000 ventas, el benchmark v1.0 queda por debajo de un segundo y tarda aproximadamente 255 veces menos que la referencia v0.1. En una ejecución de demostración con 100.000 ventas el reporte también se mostró completo por consola; la medición automatizada excluye el costo variable de escribir la salida en terminal.

### Cierre de la semana: retos y estrategias

| MiniReto | Qué se construyó | Estrategia aplicada |
|---:|---|---|
| 1 | Modelo de ventas inicial y exploración de los 12 registros. | Representar los datos y detectar casos borde antes de analizarlos. |
| 2 | Ingresos, unidades, venta mayor, promedio y consultas por ciudad. | Recorridos lineales, validación y acumuladores. |
| 3 | Alternativas de indicadores con métodos de arreglo. | Comparar ciclos con `filter`, `map` y `reduce`, manteniendo resultados equivalentes. |
| 4 | Reporte de negocio y tratamiento de días sin ventas. | Componer funciones reutilizables y validar casos vacíos. |
| 5 | Generador de historiales y contadores de operaciones. | Medir crecimiento con tamaños crecientes y distinguir O(1) de O(n). |
| 6 | Diagnóstico de clientes recurrentes por pares. | Trazar fuerza bruta, contar comparaciones y detectar búsquedas repetidas con `includes`. |
| 7 | Comparación de memoria entre cadena de métodos y una pasada. | Analizar colecciones temporales y elegir O(1) auxiliar para el total por ciudad. |
| 8 | Informe técnico de rendimiento y revisión por compañero. | Medir, proyectar con cautela y documentar evidencia reproducible. |
| 9 | Recurrentes con Set y frecuencias con Map. | Reemplazar comparaciones por pares con búsqueda promedio constante; aceptar memoria adicional. |
| 10 | Combo exacto, producto estrella y cliente único. | Usar complementos y conteo de frecuencias en estructuras clave–valor. |
| 11 | Mejor semana y par bajo presupuesto. | Aplicar ventana deslizante y dos punteros sobre precios ordenados. |
| 12 | Reporte único, documentación y comparación de versiones. | Integrar las estrategias optimizadas y medir la misma carga antes/después. |

### Entrega

Se actualizaron `README.md` como guía del producto y `RENDIMIENTO.md` con complejidades de las funciones nuevas, resultados comparativos y advertencias de proyección. Verificaciones finales: `node src/verificar.js`, `node src/reporte.js`, `node src/reporte.js 100000` y `node src/medirReportes.js`.

## Minireto 10: combos de regalo y precuencias

### Catálogo y tarjetas regalo

- Se creó `src/catalogo.js` con los ocho productos y precios solicitados.
- `comboRegaloFuerzaBruta(catalogo, valor)` prueba pares `i < j` hasta encontrar `precio_i + precio_j === valor`. El catálogo con `p` productos tiene `p(p-1)/2` pares posibles, por lo que es O(p²) en tiempo y O(1) en espacio adicional.
- `comboRegalo(catalogo, valor)` recorre una sola vez los productos y usa un `Map` precio→producto. Para cada artículo calcula `complemento = valor - precio`, consulta si ya fue visto y registra el precio actual. Promedio O(p) en tiempo y O(p) en espacio.

### Traza optimizada para 87.000

La suma objetivo es 87.000:

| Producto procesado | Precio | Complemento | ¿Está en el Map? | Resultado |
|---|---:|---:|---|---|
| Nariño 250 g | 26.000 | 61.000 | No | Guardar 26.000 |
| Huila 500 g | 42.000 | 45.000 | No | Guardar 42.000 |
| Sierra 500 g | 45.000 | 42.000 | Sí: Huila 500 g | Devolver Huila 500 g + Sierra 500 g |

El resto del catálogo no se procesa. Para 61.000 se encuentra Nariño 250 g + Taza de cerámica (26.000 + 35.000); con el valor 1 no existe combinación y la función devuelve `null`.

### Producto estrella por ciudad

`productoEstrellaPorCiudad(ventas)` usa un `Map` externo por ciudad normalizada y un `Map` interno por nombre de producto. El primer recorrido cuenta apariciones; el segundo recorrido de los mapas elige la frecuencia máxima. Cuenta una aparición por registro, sin multiplicarla por `cantidad`. Si hay empate, conserva el primer producto encontrado en el recorrido de ventas. Con `n` ventas y `p` productos distintos totales:

- tiempo promedio: O(n), tras recorrer también las entradas de los mapas;
- espacio: O(p), peor caso proporcional a las apariciones distintas de ciudad/producto, acotado por O(n).

Con las 12 ventas del Día 1 devuelve Medellín→Origen Huila 500 g, Bogotá→Origen Nariño 250 g, Cali→Prensa francesa y Pereira→Origen Huila 500 g.

### Primer cliente único

`primerClienteUnico(ventas)` usa dos recorridos y un `Map` de frecuencia:

1. Cuenta cuántas veces aparece cada identificador válido.
2. Recorre las ventas otra vez y devuelve el primer cliente cuya frecuencia sea exactamente uno.

Complejidad promedio O(n) en tiempo y O(c) en espacio, donde `c` es el número de clientes distintos. Con las 12 ventas del Día 1 devuelve `C04`, porque es la primera compra cuyo cliente no vuelve a aparecer.

### Clasificación de las tres funciones

| Función | Tiempo | Espacio adicional |
|---|---:|---:|
| `comboRegaloFuerzaBruta` / `comboRegaloBruto` | O(p²) | O(1) |
| `comboRegalo` / `comboRegaloOptimizado` | O(p) promedio | O(p) |
| `productoEstrellaPorCiudad` | O(n) promedio | O(n) en el peor caso |
| `primerClienteUnico` | O(n) promedio | O(c), peor caso O(n) |