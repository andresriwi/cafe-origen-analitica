const { ventas: ventasDia1 } = require("./datos");
const { catalogo } = require("./catalogo");
const { generarVentas } = require("./generador");
const {
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  valorVenta,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
  clientesRecurrentes,
  clientesRecurrentesSet,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  comboRegalo,
  parMasCercano,
  mejorSemana,
} = require("./analitica");

const anchoEtiqueta = 34;

function pesos(valor) {
  return valor.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
}

function fechaValida(fecha) {
  if (typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return false;
  }

  const [anio, mes, dia] = fecha.split("-").map(Number);
  const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
  return fechaUtc.toISOString().slice(0, 10) === fecha;
}

function diasDelPeriodo(ventas) {
  const totalesPorFecha = new Map();
  let primeraFecha = null;
  let ultimaFecha = null;

  for (const venta of ventas) {
    if (
      !fechaValida(venta?.fecha)
      || !Number.isFinite(venta?.cantidad)
      || venta.cantidad <= 0
      || !Number.isFinite(venta.precio)
      || venta.precio < 0
    ) {
      continue;
    }

    const fecha = venta.fecha;
    const total = (totalesPorFecha.get(fecha) ?? 0) + valorVenta(venta);
    totalesPorFecha.set(fecha, total);
    primeraFecha = primeraFecha === null || fecha < primeraFecha ? fecha : primeraFecha;
    ultimaFecha = ultimaFecha === null || fecha > ultimaFecha ? fecha : ultimaFecha;
  }

  if (primeraFecha === null || ultimaFecha === null) {
    return {
      fechas: [],
      totales: [],
      primeraFecha: null,
      ultimaFecha: null,
    };
  }

  const fechaInicio = `${primeraFecha.slice(0, 7)}-01`;
  const [, anioFin, mesFin] = ultimaFecha.match(/^(\d{4})-(\d{2})-/);
  const fechaFin = new Date(Date.UTC(Number(anioFin), Number(mesFin), 0))
    .toISOString()
    .slice(0, 10);
  const cursor = new Date(`${fechaInicio}T00:00:00.000Z`);
  const fechas = [];
  const totales = [];

  while (cursor.toISOString().slice(0, 10) <= fechaFin) {
    const fecha = cursor.toISOString().slice(0, 10);
    fechas.push(fecha);
    totales.push(totalesPorFecha.get(fecha) ?? 0);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return { fechas, totales, primeraFecha, ultimaFecha };
}

function construirReporte(ventas, calcularRecurrentes = clientesRecurrentesSet) {
  const dias = diasDelPeriodo(ventas);
  const semana = mejorSemana(dias.totales, 7);

  return {
    cantidadVentas: ventas.length,
    totalVendido: totalVendido(ventas),
    unidadesVendidas: unidadesVendidas(ventas),
    ventaMayor: ventaMayor(ventas),
    ticketPromedio: ticketPromedio(ventas),
    ventasPorCiudad: totalPorCiudad(ventas),
    unidadesPorProducto: unidadesPorProducto(ventas),
    topProductos: topProductosPorValor(ventas, 10),
    clientesRecurrentes: calcularRecurrentes(ventas),
    productosEstrellaPorCiudad: productoEstrellaPorCiudad(ventas),
    comboRegalo: comboRegalo(catalogo, 87_000),
    parMasCercano: parMasCercano(catalogo, 100_000),
    primerClienteUnico: primerClienteUnico(ventas),
    mejorSemana: semana === null
      ? null
      : {
        total: semana.total,
        desde: dias.fechas[semana.inicio],
        hasta: dias.fechas[semana.inicio + 6],
      },
    resumenFechaInicial: dias.primeraFecha === null
      ? null
      : {
        fecha: dias.primeraFecha,
        ventas: ventasDelDia(ventas, dias.primeraFecha),
      },
    resumenFechaFinal: dias.ultimaFecha === null
      ? null
      : {
        fecha: dias.ultimaFecha,
        ventas: ventasDelDia(ventas, dias.ultimaFecha),
      },
  };
}

function imprimirSeccion(titulo) {
  console.log(`\n${titulo}`);
  console.log("─".repeat(titulo.length));
}

function imprimirFila(etiqueta, valor) {
  console.log(`  ${etiqueta.padEnd(anchoEtiqueta)} ${valor}`);
}

function imprimirResumenFecha(resumen) {
  if (resumen === null) {
    return;
  }

  const { fecha, ventas } = resumen;
  imprimirSeccion(`RESUMEN DEL DÍA ${fecha}`);
  if (ventas.length === 0) {
    console.log("  Sin ventas registradas para esta fecha.");
  }

  imprimirFila("Registros encontrados", ventas.length.toLocaleString("es-CO"));
  imprimirFila("Total vendido", pesos(totalVendido(ventas)));
  imprimirFila("Unidades vendidas", unidadesVendidas(ventas).toLocaleString("es-CO"));
  const promedio = ticketPromedio(ventas);
  imprimirFila(
    "Ticket promedio",
    promedio === null ? "No aplica (sin ventas válidas)" : pesos(promedio),
  );
}

function imprimirReporte(reporte, origenDatos) {
  console.log("CAFÉ ORIGEN | MOTOR DE ANALÍTICA v1.0");
  console.log("=".repeat(72));
  console.log(`Origen: ${origenDatos} | Registros: ${reporte.cantidadVentas.toLocaleString("es-CO")}`);

  imprimirSeccion("RESUMEN GENERAL");
  imprimirFila("Total vendido", pesos(reporte.totalVendido));
  imprimirFila("Unidades vendidas", reporte.unidadesVendidas.toLocaleString("es-CO"));
  imprimirFila(
    "Venta más grande",
    reporte.ventaMayor === null
      ? "No disponible (sin ventas válidas)"
      : `${pesos(valorVenta(reporte.ventaMayor))} (venta #${reporte.ventaMayor.id})`,
  );
  imprimirFila(
    "Ticket promedio",
    reporte.ticketPromedio === null ? "No aplica" : pesos(reporte.ticketPromedio),
  );

  imprimirSeccion("VENTAS POR CIUDAD");
  for (const [ciudad, total] of Object.entries(reporte.ventasPorCiudad)) {
    imprimirFila(ciudad, pesos(total));
  }

  imprimirSeccion("UNIDADES POR PRODUCTO");
  for (const [producto, unidades] of Object.entries(reporte.unidadesPorProducto)) {
    const etiquetaUnidades = unidades === 1 ? "unidad" : "unidades";
    imprimirFila(producto, `${unidades.toLocaleString("es-CO")} ${etiquetaUnidades}`);
  }

  imprimirSeccion("TOP 10 PRODUCTOS POR VALOR");
  for (const [indice, producto] of reporte.topProductos.entries()) {
    imprimirFila(`${indice + 1}. ${producto.producto}`, pesos(producto.total));
  }

  imprimirSeccion("CLIENTES RECURRENTES");
  imprimirFila(
    "Clientes con más de una compra",
    reporte.clientesRecurrentes.length > 0
      ? reporte.clientesRecurrentes.join(", ")
      : "No hay clientes recurrentes",
  );

  imprimirSeccion("PRODUCTO ESTRELLA POR CIUDAD");
  for (const [ciudad, producto] of Object.entries(reporte.productosEstrellaPorCiudad)) {
    imprimirFila(ciudad, producto ?? "Sin producto");
  }

  imprimirSeccion("CAMPAÑA DE FIN DE AÑO");
  imprimirFila(
    "Combo regalo ($87.000)",
    reporte.comboRegalo === null
      ? "No hay dos productos con suma exacta"
      : `${reporte.comboRegalo[0].producto} + ${reporte.comboRegalo[1].producto}`,
  );
  imprimirFila(
    "Combo más cercano (máximo $100.000)",
    reporte.parMasCercano === null
      ? "No hay combinación disponible"
      : `${reporte.parMasCercano.productos[0].producto} + `
        + `${reporte.parMasCercano.productos[1].producto} = ${pesos(reporte.parMasCercano.suma)}`,
  );
  imprimirFila("Cliente para cupón", reporte.primerClienteUnico ?? "No hay clientes únicos");
  imprimirFila(
    "Mejor semana",
    reporte.mejorSemana === null
      ? "No hay siete días disponibles"
      : `${reporte.mejorSemana.desde} a ${reporte.mejorSemana.hasta}: `
        + pesos(reporte.mejorSemana.total),
  );

  imprimirResumenFecha(reporte.resumenFechaInicial);
  if (reporte.resumenFechaFinal?.fecha !== reporte.resumenFechaInicial?.fecha) {
    imprimirResumenFecha(reporte.resumenFechaFinal);
  }
}

function obtenerVentas(argumento) {
  if (argumento === undefined || argumento === "real") {
    return { ventas: ventasDia1, origen: "datos reales del Día 1" };
  }

  const cantidad = Number(argumento);
  if (!Number.isSafeInteger(cantidad) || cantidad < 0) {
    throw new RangeError("Indica 'real' o un número entero no negativo de ventas.");
  }

  return {
    ventas: generarVentas(cantidad),
    origen: `${cantidad.toLocaleString("es-CO")} ventas generadas`,
  };
}

function main(argumento = process.argv[2]) {
  const { ventas, origen } = obtenerVentas(argumento);
  imprimirReporte(construirReporte(ventas), origen);
}

if (require.main === module) {
  main();
}

module.exports = {
  construirReporte,
  imprimirReporte,
  obtenerVentas,
  main,
};
