const { totalVendido, ventaMayor, totalPorCiudad, primeraVenta } = require("./analitica");
const { generarVentas } = require("./generador");

const tamanos = [100, 1_000, 10_000, 100_000];
const resultados = [];

for (const n of tamanos) {
  const ventas = generarVentas(n);
  const operaciones = {
    totalVendido: { operaciones: 0 },
    ventaMayor: { operaciones: 0 },
    totalPorCiudad: { operaciones: 0 },
    primeraVenta: { operaciones: 0 },
  };

  totalVendido(ventas, operaciones.totalVendido);
  ventaMayor(ventas, operaciones.ventaMayor);
  totalPorCiudad(ventas, operaciones.totalPorCiudad);
  primeraVenta(ventas, operaciones.primeraVenta);

  resultados.push({
    n,
    totalVendido: operaciones.totalVendido.operaciones,
    ventaMayor: operaciones.ventaMayor.operaciones,
    totalPorCiudad: operaciones.totalPorCiudad.operaciones,
    primeraVenta: operaciones.primeraVenta.operaciones,
  });
}

console.table(resultados);
