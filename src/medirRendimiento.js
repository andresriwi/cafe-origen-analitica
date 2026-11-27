const { performance } = require("node:perf_hooks");
const analitica = require("./analitica");
const { generarVentas } = require("./generador");

const ventas = generarVentas(10_000);
const mediciones = [
  ["generarVentas", () => generarVentas(10_000)],
  ["valorVenta (10.000 llamadas)", () => (
    ventas.reduce((total, venta) => total + analitica.valorVenta(venta), 0)
  )],
  ["totalVendido", () => analitica.totalVendido(ventas)],
  ["totalVendidoM", () => analitica.totalVendidoM(ventas)],
  ["unidadesVendidas", () => analitica.unidadesVendidas(ventas)],
  ["unidadesVendidasM", () => analitica.unidadesVendidasM(ventas)],
  ["ventaMayor", () => analitica.ventaMayor(ventas)],
  ["ticketPromedio", () => analitica.ticketPromedio(ventas)],
  ["ventasPorCiudad", () => analitica.ventasPorCiudad(ventas, "Bogotá")],
  ["ventasPorCiudadM", () => analitica.ventasPorCiudadM(ventas, "Bogotá")],
  ["totalCiudadCadena", () => analitica.totalCiudadCadena(ventas, "Bogotá")],
  ["totalCiudadUnaPasada", () => analitica.totalCiudadUnaPasada(ventas, "Bogotá")],
  ["totalPorCiudad", () => analitica.totalPorCiudad(ventas)],
  ["primeraVenta", () => analitica.primeraVenta(ventas)],
  ["clientesRecurrentes", () => analitica.clientesRecurrentes(ventas)],
  ["unidadesPorProducto", () => analitica.unidadesPorProducto(ventas)],
  ["topProductosPorValor", () => analitica.topProductosPorValor(ventas, 3)],
  ["ventasDelDia", () => analitica.ventasDelDia(ventas, "2026-09-01")],
];

const resultados = mediciones.map(([funcion, ejecutar]) => {
  ejecutar();
  const duraciones = [];

  for (let intento = 0; intento < 3; intento += 1) {
    const inicio = performance.now();
    ejecutar();
    duraciones.push(performance.now() - inicio);
  }

  duraciones.sort((a, b) => a - b);
  return {
    funcion,
    medianaMs: Number(duraciones[1].toFixed(3)),
  };
});

console.log(`Medición sobre ${ventas.length.toLocaleString("es-CO")} ventas`);
console.table(resultados);
