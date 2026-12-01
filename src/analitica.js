function valorVenta(venta) {
  return venta.cantidad * venta.precio;
}

function crearContador(contador) {
  if (contador === undefined) {
    return () => {};
  }

  if (
    contador === null
    || typeof contador !== "object"
    || !Number.isSafeInteger(contador.operaciones)
    || contador.operaciones < 0
  ) {
    throw new TypeError("El contador debe tener la forma { operaciones: 0 }.");
  }

  return () => {
    contador.operaciones += 1;
  };
}

function esVentaValida(venta, callbackContar) {
  const contarOperacion = typeof callbackContar === "function"
    ? callbackContar
    : () => {};

  contarOperacion();
  if (!Number.isFinite(venta?.cantidad)) {
    return false;
  }

  contarOperacion();
  if (!(venta.cantidad > 0)) {
    return false;
  }

  contarOperacion();
  if (!Number.isFinite(venta.precio)) {
    return false;
  }

  contarOperacion();
  return venta.precio >= 0;
}

function normalizarCiudad(ciudad) {
  return typeof ciudad === "string"
    ? ciudad.trim().replace(/\s+/g, " ").toLowerCase()
    : "";
}

function totalVendido(ventas, contador) {
  const contarOperacion = crearContador(contador);
  let total = 0;

  for (const venta of ventas) {
    contarOperacion();
    if (esVentaValida(venta, contarOperacion)) {
      total += valorVenta(venta);
    }
  }

  return total;
}

function totalVendidoM(ventas) {
  return ventas
    .filter(esVentaValida)
    .map(valorVenta)
    .reduce((total, subtotal) => total + subtotal, 0);
}

function unidadesVendidas(ventas) {
  let total = 0;

  for (const venta of ventas) {
    if (esVentaValida(venta)) {
      total += venta.cantidad;
    }
  }

  return total;
}

function unidadesVendidasM(ventas) {
  return ventas
    .filter(esVentaValida)
    .map((venta) => venta.cantidad)
    .reduce((total, cantidad) => total + cantidad, 0);
}

function ventaMayor(ventas, contador) {
  const contarOperacion = crearContador(contador);
  let registroMayor = null;
  let valorMayor = null;

  for (const venta of ventas) {
    contarOperacion();
    if (!esVentaValida(venta, contarOperacion)) {
      continue;
    }

    const valor = valorVenta(venta);
    contarOperacion();
    let esMayor = valorMayor === null;
    if (!esMayor) {
      contarOperacion();
      esMayor = valor > valorMayor;
    }

    if (esMayor) {
      valorMayor = valor;
      registroMayor = venta;
    }
  }

  return registroMayor;
}

function ticketPromedio(ventas) {
  let total = 0;
  let cantidadVentasValidas = 0;

  for (const venta of ventas) {
    if (esVentaValida(venta)) {
      total += valorVenta(venta);
      cantidadVentasValidas += 1;
    }
  }

  if (cantidadVentasValidas === 0) {
    return null;
  }

  return total / cantidadVentasValidas;
}

function ventasPorCiudad(ventas, ciudad) {
  const ciudadBuscada = normalizarCiudad(ciudad);
  let total = 0;

  if (!ciudadBuscada) {
    return total;
  }

  for (const venta of ventas) {
    if (
      esVentaValida(venta)
      && normalizarCiudad(venta.ciudad) === ciudadBuscada
    ) {
      total += valorVenta(venta);
    }
  }

  return total;
}

function ventasPorCiudadM(ventas, ciudad) {
  const ciudadBuscada = normalizarCiudad(ciudad);

  if (!ciudadBuscada) {
    return 0;
  }

  return ventas
    .filter((venta) => (
      esVentaValida(venta)
      && normalizarCiudad(venta.ciudad) === ciudadBuscada
    ))
    .map(valorVenta)
    .reduce((total, subtotal) => total + subtotal, 0);
}

function totalCiudadCadena(ventas, ciudad) {
  const ciudadBuscada = normalizarCiudad(ciudad);
  if (!ciudadBuscada) {
    return 0;
  }

  return ventas
    .map((venta) => ({ venta, ciudad: normalizarCiudad(venta?.ciudad) }))
    .filter(({ venta, ciudad: ciudadNormalizada }) => (
      ciudadNormalizada === ciudadBuscada && esVentaValida(venta)
    ))
    .map(({ venta }) => valorVenta(venta))
    .reduce((total, subtotal) => total + subtotal, 0);
}

function totalCiudadUnaPasada(ventas, ciudad) {
  const ciudadBuscada = normalizarCiudad(ciudad);
  if (!ciudadBuscada) {
    return 0;
  }

  let total = 0;
  for (const venta of ventas) {
    if (
      esVentaValida(venta)
      && normalizarCiudad(venta.ciudad) === ciudadBuscada
    ) {
      total += valorVenta(venta);
    }
  }

  return total;
}

function totalPorCiudad(ventas, contador) {
  const contarOperacion = crearContador(contador);
  const totales = Object.create(null);
  const nombresCiudad = Object.create(null);

  for (const venta of ventas) {
    contarOperacion();
    if (!esVentaValida(venta, contarOperacion)) {
      continue;
    }

    contarOperacion();
    if (typeof venta.ciudad !== "string") {
      continue;
    }

    const ciudadNormalizada = normalizarCiudad(venta.ciudad);
    contarOperacion();
    if (!ciudadNormalizada) {
      continue;
    }

    contarOperacion();
    if (!Object.hasOwn(totales, ciudadNormalizada)) {
      totales[ciudadNormalizada] = 0;
      nombresCiudad[ciudadNormalizada] = venta.ciudad.trim().replace(/\s+/g, " ");
    }

    totales[ciudadNormalizada] += valorVenta(venta);
  }

  return Object.fromEntries(
    Object.entries(totales).map(([ciudad, total]) => {
      contarOperacion();
      return [nombresCiudad[ciudad], total];
    }),
  );
}

function primeraVenta(ventas, contador) {
  const contarOperacion = crearContador(contador);
  contarOperacion();
  if (ventas.length === 0) {
    return null;
  }

  contarOperacion();
  return ventas[0];
}

function clientesRecurrentes(ventas) {
  const recurrentes = [];

  for (let i = 0; i < ventas.length; i += 1) {
    for (let j = i + 1; j < ventas.length; j += 1) {
      if (
        ventas[i].cliente === ventas[j].cliente
        && !recurrentes.includes(ventas[i].cliente)
      ) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }

  return recurrentes;
}

function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();

  for (const venta of ventas) {
    if (typeof venta?.cliente !== "string" || venta.cliente.trim() === "") {
      continue;
    }

    const cliente = venta.cliente;
    if (vistos.has(cliente)) {
      recurrentes.add(cliente);
    } else {
      vistos.add(cliente);
    }
  }

  return [...recurrentes];
}

function comprasPorCliente(ventas) {
  const compras = new Map();

  for (const venta of ventas) {
    if (typeof venta?.cliente !== "string" || venta.cliente.trim() === "") {
      continue;
    }

    const cliente = venta.cliente;
    compras.set(cliente, (compras.get(cliente) ?? 0) + 1);
  }

  return compras;
}

function clientesRecurrentesMap(ventas) {
  const compras = comprasPorCliente(ventas);
  const recurrentes = [];

  for (const [cliente, cantidad] of compras) {
    if (cantidad > 1) {
      recurrentes.push(cliente);
    }
  }

  return recurrentes;
}

function comboRegaloFuerzaBruta(catalogo, valor) {
  for (let i = 0; i < catalogo.length; i += 1) {
    for (let j = i + 1; j < catalogo.length; j += 1) {
      if (
        catalogo[i]?.precio + catalogo[j]?.precio === valor
      ) {
        return [catalogo[i], catalogo[j]];
      }
    }
  }

  return null;
}

function comboRegalo(catalogo, valor) {
  const preciosVistos = new Map();

  for (const articulo of catalogo) {
    if (!Number.isFinite(articulo?.precio)) {
      continue;
    }

    const complemento = valor - articulo.precio;
    const articuloComplemento = preciosVistos.get(complemento);

    if (
      articuloComplemento
      && articuloComplemento !== articulo
    ) {
      return [articuloComplemento, articulo];
    }

    if (!preciosVistos.has(articulo.precio)) {
      preciosVistos.set(articulo.precio, articulo);
    }
  }

  return null;
}

function productoEstrellaPorCiudad(ventas) {
  const frecuenciasPorCiudad = new Map();

  for (const venta of ventas) {
    if (
      typeof venta?.ciudad !== "string"
      || venta.ciudad.trim() === ""
      || typeof venta?.producto !== "string"
      || venta.producto.trim() === ""
    ) {
      continue;
    }

    const ciudad = normalizarCiudad(venta.ciudad);
    if (!frecuenciasPorCiudad.has(ciudad)) {
      frecuenciasPorCiudad.set(ciudad, new Map());
    }

    const frecuencias = frecuenciasPorCiudad.get(ciudad);
    frecuencias.set(venta.producto, (frecuencias.get(venta.producto) ?? 0) + 1);
  }

  const resultado = Object.create(null);
  for (const [ciudad, frecuencias] of frecuenciasPorCiudad) {
    let productoEstrella = null;
    let frecuenciaEstrella = 0;

    for (const [producto, frecuencia] of frecuencias) {
      if (frecuencia > frecuenciaEstrella) {
        productoEstrella = producto;
        frecuenciaEstrella = frecuencia;
      }
    }

    resultado[ciudad] = productoEstrella;
  }

  return resultado;
}

function mejorSemanaBruta(dias, k) {
  if (!Number.isInteger(k) || k <= 0) {
    throw new RangeError("k debe ser un entero positivo.");
  }

  if (k > dias.length) {
    return null;
  }

  let mejorTotal = -Infinity;
  let mejorInicio = -1;

  for (let inicio = 0; inicio <= dias.length - k; inicio += 1) {
    let total = 0;
    for (let indice = inicio; indice < inicio + k; indice += 1) {
      total += dias[indice];
    }

    if (total > mejorTotal) {
      mejorTotal = total;
      mejorInicio = inicio;
    }
  }

  return { total: mejorTotal, inicio: mejorInicio };
}

function mejorSemana(dias, k) {
  if (!Number.isInteger(k) || k <= 0) {
    throw new RangeError("k debe ser un entero positivo.");
  }

  if (k > dias.length) {
    return null;
  }

  let total = 0;
  for (let indice = 0; indice < k; indice += 1) {
    total += dias[indice];
  }

  let mejorTotal = total;
  let mejorInicio = 0;

  for (let inicio = 1; inicio <= dias.length - k; inicio += 1) {
    total += dias[inicio + k - 1] - dias[inicio - 1];
    if (total > mejorTotal) {
      mejorTotal = total;
      mejorInicio = inicio;
    }
  }

  return { total: mejorTotal, inicio: mejorInicio };
}

function parMasCercano(precios, presupuesto) {
  if (!Number.isFinite(presupuesto) || presupuesto < 0) {
    return null;
  }

  const ordenados = [...precios]
    .filter((articulo) => Number.isFinite(articulo?.precio))
    .sort((a, b) => a.precio - b.precio);

  let izquierda = 0;
  let derecha = ordenados.length - 1;
  let mejorIzquierda = -1;
  let mejorDerecha = -1;
  let mejorSuma = -1;

  while (izquierda < derecha) {
    const suma = ordenados[izquierda].precio + ordenados[derecha].precio;

    if (suma <= presupuesto) {
      if (suma > mejorSuma) {
        mejorSuma = suma;
        mejorIzquierda = izquierda;
        mejorDerecha = derecha;
      }
      izquierda += 1;
    } else {
      derecha -= 1;
    }
  }

  if (mejorIzquierda === -1) {
    return null;
  }

  return {
    productos: [ordenados[mejorIzquierda], ordenados[mejorDerecha]],
    suma: mejorSuma,
  };
}

function primerClienteUnico(ventas) {
  const compras = new Map();

  for (const venta of ventas) {
    if (typeof venta?.cliente !== "string" || venta.cliente.trim() === "") {
      continue;
    }

    const cliente = venta.cliente;
    compras.set(cliente, (compras.get(cliente) ?? 0) + 1);
  }

  for (const venta of ventas) {
    if (
      typeof venta?.cliente === "string"
      && venta.cliente.trim() !== ""
      && compras.get(venta.cliente) === 1
    ) {
      return venta.cliente;
    }
  }

  return null;
}

function agruparPorProducto(ventas, valorDeVenta) {
  const totales = Object.create(null);

  for (const venta of ventas) {
    if (
      !esVentaValida(venta)
      || typeof venta.producto !== "string"
      || venta.producto.trim() === ""
    ) {
      continue;
    }

    if (!Object.hasOwn(totales, venta.producto)) {
      totales[venta.producto] = 0;
    }

    totales[venta.producto] += valorDeVenta(venta);
  }

  return totales;
}

function unidadesPorProducto(ventas) {
  const unidades = agruparPorProducto(ventas, (venta) => venta.cantidad);
  return Object.fromEntries(Object.entries(unidades));
}

function topProductosPorValor(ventas, k) {
  if (!Number.isInteger(k) || k < 0) {
    throw new RangeError("k debe ser un entero no negativo.");
  }

  const valores = agruparPorProducto(ventas, valorVenta);

  return Object.entries(valores)
    .map(([producto, total]) => ({ producto, total }))
    .sort((a, b) => b.total - a.total || a.producto.localeCompare(b.producto))
    .slice(0, k);
}

function ventasDelDia(ventas, fecha) {
  if (typeof fecha !== "string" || fecha.trim() === "") {
    return [];
  }

  return ventas.filter((venta) => venta?.fecha === fecha);
}

module.exports = {
  valorVenta,
  totalVendido,
  totalVendidoM,
  unidadesVendidas,
  unidadesVendidasM,
  ventaMayor,
  primeraVenta,
  clientesRecurrentes,
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap,
  ticketPromedio,
  ventasPorCiudad,
  ventasPorCiudadM,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
  comboRegaloFuerzaBruta,
  comboRegaloBruto: comboRegaloFuerzaBruta,
  comboRegalo,
  comboRegaloOptimizado: comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano,
};
