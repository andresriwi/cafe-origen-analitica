# Bitácora de trabajo

## 2026-11-17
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

## 2026-11-18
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

## 2026-11-23
## Día 2
## Minireto 1: generar datos y contar operaciones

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
