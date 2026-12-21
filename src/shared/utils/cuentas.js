// El método identifica cómo se pagó. La cuenta identifica el saldo disponible.
export function agruparCuentas(metodos) {
  const grupos = new Map();
  for (const m of metodos) {
    const id = m.cuentaId ?? m.id;
    if (!grupos.has(id)) grupos.set(id, { id, nombre: m.cuentaNombre ?? m.nombre, metodos: [] });
    grupos.get(id).metodos.push(m);
  }
  return [...grupos.values()];
}

export function cuentasActivas(grupos) {
  return grupos.flatMap(({ id, nombre, metodos }) => {
    // Preferir el método principal, pero permitir el otro si es el único activo.
    const principal = metodos.find(m => m.activo && m.id === id) ?? metodos.find(m => m.activo);
    return principal ? [{ ...principal, nombre }] : [];
  });
}

export function saldoTotal(cuentas, tipo) {
  return cuentas.reduce((suma, m) => m.tipo === tipo
    ? suma + Math.round((m.saldoActual ?? 0) * 100) : suma, 0) / 100;
}

export function detalleCierreVacio(metodos) {
  return agruparCuentas(metodos).map(({ id, nombre }) => ({
    metodoPagoId: id, nombre, saldoInicial: 0, ingresos: 0, egresos: 0, saldoFinal: 0,
  }));
}
