const { performance } = require("node:perf_hooks");
const { construirReporte, imprimirReporte } = require("./reporte");
const { clientesRecurrentes } = require("./analitica");
const { generarVentas } = require("./generador");

const tamanos = [10_000, 100_000];
const resultados = [];

for (const n of tamanos) {
  const ventas = generarVentas(n);
  const versiones = [
    ["v0.1 (búsqueda cuadrática)", clientesRecurrentes],
    ["v1.0 (Set)", undefined],
  ];

  for (const [version, calcularRecurrentes] of versiones) {
    const salidaOriginal = console.log;
    const inicio = performance.now();
    try {
      const reporte = construirReporte(ventas, calcularRecurrentes);
      console.log = () => {};
      imprimirReporte(reporte, `benchmark ${version}`);
    } finally {
      console.log = salidaOriginal;
    }

    resultados.push({
      n,
      version,
      milisegundos: Number((performance.now() - inicio).toFixed(3)),
    });
  }
}

console.table(resultados);
