const { performance } = require("node:perf_hooks");
const { mejorSemanaBruta, mejorSemana } = require("./analitica");

const dias = Array.from({ length: 100_000 }, () => Math.floor(Math.random() * 1001));
const resultados = [];

for (const [nombre, funcion] of [
  ["fuerza bruta", mejorSemanaBruta],
  ["ventana deslizante", mejorSemana],
]) {
  funcion(dias, 7);
  const inicio = performance.now();
  const resultado = funcion(dias, 7);
  resultados.push({
    version: nombre,
    duracionMs: Number((performance.now() - inicio).toFixed(3)),
    resultado,
  });
}

console.table(resultados);
