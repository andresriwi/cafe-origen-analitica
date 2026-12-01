const { ventas } = require("./datos");
const {
  totalVendido,
  totalVendidoM,
  unidadesVendidas,
  unidadesVendidasM,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  clientesRecurrentes,
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap,
  comboRegaloFuerzaBruta,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano,
  ventasPorCiudad,
  ventasPorCiudadM,
} = require("./analitica");
const { generarVentas } = require("./generador");
const { catalogo } = require("./catalogo");

let todasCoinciden = true;

function verificarPar(nombre, versionCiclo, versionMetodos, datos) {
  const resultadoCiclo = versionCiclo(datos);
  const resultadoMetodos = versionMetodos(datos);
  const coinciden = Object.is(resultadoCiclo, resultadoMetodos);

  console.log(
    `${nombre}: ${coinciden ? "OK" : "DIFERENTE"}`,
    `(ciclo: ${resultadoCiclo}, métodos: ${resultadoMetodos})`,
  );

  if (!coinciden) {
    todasCoinciden = false;
  }
}

const entradas = [
  ["ventas completas", ventas],
  ["una venta", [ventas[0]]],
  ["sin ventas", []],
];

for (const [nombreEntrada, datos] of entradas) {
  console.log(`\n${nombreEntrada}:`);
  verificarPar("totalVendido", totalVendido, totalVendidoM, datos);
  verificarPar("unidadesVendidas", unidadesVendidas, unidadesVendidasM, datos);

  for (const ciudad of ["Medellín", "  MEDELLÍN  ", "Bogotá", "Cali", "Pereira"]) {
    verificarPar(
      `ventasPorCiudad (${ciudad.trim()})`,
      (registros) => ventasPorCiudad(registros, ciudad),
      (registros) => ventasPorCiudadM(registros, ciudad),
      datos,
    );
  }
}

const ventasGeneradas = generarVentas(10_000);
console.log("\nComparación de totalCiudad con 10.000 ventas generadas:");
verificarPar(
  "totalCiudadCadena vs totalCiudadUnaPasada",
  (registros) => totalCiudadCadena(registros, "  bOgOtÁ "),
  (registros) => totalCiudadUnaPasada(registros, "  bOgOtÁ "),
  ventasGeneradas,
);

function verificarRecurrentes(nombreEntrada, datos) {
  const original = [...clientesRecurrentes(datos)].sort();
  const conSet = [...clientesRecurrentesSet(datos)].sort();
  const conMap = [...clientesRecurrentesMap(datos)].sort();
  const coinciden = JSON.stringify(original) === JSON.stringify(conSet)
    && JSON.stringify(original) === JSON.stringify(conMap);

  console.log(
    `\nclientes recurrentes (${nombreEntrada}): ${coinciden ? "OK" : "DIFERENTE"}`,
    `(original: ${JSON.stringify(original)}, Set: ${JSON.stringify(conSet)}, Map: ${JSON.stringify(conMap)})`,
  );

  if (!coinciden) {
    todasCoinciden = false;
  }
}

verificarRecurrentes("ventas completas", ventas);
verificarRecurrentes("ventas generadas (5.000)", generarVentas(5_000));
verificarRecurrentes("arreglo vacío", []);
verificarRecurrentes("una compra", [{ cliente: "A" }]);
verificarRecurrentes("dos compras del mismo cliente", [{ cliente: "A" }, { cliente: "A" }]);

for (const datos of [ventas, generarVentas(5_000)]) {
  if (!(comprasPorCliente(datos) instanceof Map)) {
    todasCoinciden = false;
  }
}

const combo87000Bruto = comboRegaloFuerzaBruta(catalogo, 87_000);
const combo87000 = comboRegalo(catalogo, 87_000);
const combo61000Bruto = comboRegaloFuerzaBruta(catalogo, 61_000);
const combo61000 = comboRegalo(catalogo, 61_000);
const sinCombinacionBruto = comboRegaloFuerzaBruta(catalogo, 1);
const sinCombinacion = comboRegalo(catalogo, 1);

console.log("\nCombos de regalo:");
console.log("87.000:", JSON.stringify(combo87000Bruto), "/ optimizado:", JSON.stringify(combo87000));
console.log("61.000:", JSON.stringify(combo61000Bruto), "/ optimizado:", JSON.stringify(combo61000));
console.log("sin combinación:", sinCombinacionBruto === null && sinCombinacion === null ? "OK (null en ambas)" : "DIFERENTE");

if (
  !Array.isArray(combo87000Bruto)
  || !Array.isArray(combo87000)
  || !Array.isArray(combo61000Bruto)
  || !Array.isArray(combo61000)
  || sinCombinacionBruto !== null
  || sinCombinacion !== null
) {
  todasCoinciden = false;
}

const estrella = productoEstrellaPorCiudad(ventas);
console.log("\nProducto estrella por ciudad:", JSON.stringify(estrella));
const estrellaEsperada = {
  medellín: "Origen Huila 500 g",
  bogotá: "Origen Nariño 250 g",
  cali: "Prensa francesa",
  pereira: "Origen Huila 500 g",
};
if (JSON.stringify(estrella) !== JSON.stringify(estrellaEsperada)) {
  todasCoinciden = false;
}

const primerUnico = primerClienteUnico(ventas);
console.log("Primer cliente único:", primerUnico);
if (primerUnico !== "C04") {
  todasCoinciden = false;
}

const ventasDiariasSeptiembre = [
  320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
  480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
  710, 380, 360, 440, 500, 590, 650, 720, 400, 370,
];

const semanaBruta = mejorSemanaBruta(ventasDiariasSeptiembre, 7);
const semanaDeslizante = mejorSemana(ventasDiariasSeptiembre, 7);
console.log("\nMejor semana (septiembre):", JSON.stringify(semanaBruta), "/ deslizante:", JSON.stringify(semanaDeslizante));
if (JSON.stringify(semanaBruta) !== JSON.stringify(semanaDeslizante)) {
  todasCoinciden = false;
}

const diasAleatorios = Array.from({ length: 100_000 }, () => Math.floor(Math.random() * 1001));
const semanaAleatoriaBruta = mejorSemanaBruta(diasAleatorios, 7);
const semanaAleatoriaDeslizante = mejorSemana(diasAleatorios, 7);
console.log("Mejor semana (100.000 días):", JSON.stringify(semanaAleatoriaBruta), "/ deslizante:", JSON.stringify(semanaAleatoriaDeslizante));
if (JSON.stringify(semanaAleatoriaBruta) !== JSON.stringify(semanaAleatoriaDeslizante)) {
  todasCoinciden = false;
}

const par100000 = parMasCercano(catalogo, 100_000);
const par140000 = parMasCercano(catalogo, 140_000);
const par40000 = parMasCercano(catalogo, 40_000);
console.log("\nPar más cercano 100.000:", par100000);
console.log("Par más cercano 140.000:", par140000);
console.log("Par más cercano 40.000:", par40000 === null ? "OK (null)" : `DIFERENTE (${JSON.stringify(par40000)})`);
if (par40000 !== null) {
  todasCoinciden = false;
}

if (!todasCoinciden) {
  process.exitCode = 1;
}