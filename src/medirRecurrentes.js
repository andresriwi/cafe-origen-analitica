const { performance } = require("node:perf_hooks");
const {
  clientesRecurrentes,
  clientesRecurrentesSet,
  clientesRecurrentesMap,
} = require("./analitica");
const { generarVentas } = require("./generador");

const tamanos = [1_000, 10_000, 100_000];
const versiones = [
  ["original", clientesRecurrentes],
  ["Set", clientesRecurrentesSet],
  ["Map", clientesRecurrentesMap],
];

const resultados = [];

for (const n of tamanos) {
  const ventas = generarVentas(n);
  const fila = { n };

  for (const [nombre, funcion] of versiones) {
    if (nombre === "original" && n >= 100_000) {
      fila[nombre] = "omitida: ≈52.369 s (medición previa)";
      continue;
    }

    funcion(ventas);
    const inicio = performance.now();
    funcion(ventas);
    fila[nombre] = Number((performance.now() - inicio).toFixed(3));
  }

  resultados.push(fila);
}

console.table(resultados);
