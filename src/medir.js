const {
  totalVendido,
  ventaMayor,
  totalPorCiudad,
  primeraVenta,
  clientesRecurrentes,
} = require("./analitica");
const { generarVentas } = require("./generador");
const { ventas: ventasDia1 } = require("./datos");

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

const recurrentesDia1 = clientesRecurrentes(ventasDia1);
const recurrentesEsperados = ["C01", "C02", "C03"];
if (JSON.stringify(recurrentesDia1) !== JSON.stringify(recurrentesEsperados)) {
  throw new Error(
    `clientesRecurrentes devolvió ${JSON.stringify(recurrentesDia1)}; `
    + `se esperaba ${JSON.stringify(recurrentesEsperados)}.`,
  );
}
console.log("Clientes recurrentes del Día 1:", recurrentesDia1.join(", "));

for (const n of [1_000, 2_000, 4_000, 8_000, 16_000]) {
  const ventas = generarVentas(n);
  const etiqueta = `clientesRecurrentes n=${n}`;
  console.time(etiqueta);
  clientesRecurrentes(ventas);
  console.timeEnd(etiqueta);
}
