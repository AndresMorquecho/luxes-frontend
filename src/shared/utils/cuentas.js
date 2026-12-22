// Cada método tiene su propio saldo. Conservar los saldos negativos al
// sumar en centavos y excluir los métodos inactivos solo del total actual.
export function saldoTotal(metodos, tipo) {
  return metodos.reduce((suma, m) => m.activo && m.tipo === tipo
    ? suma + Math.round((m.saldoActual ?? 0) * 100) : suma, 0) / 100;
}

export function detalleCierreVacio(metodos) {
  return metodos.map(({ id, nombre }) => ({
    metodoPagoId: id, nombre, saldoInicial: 0, ingresos: 0, egresos: 0, saldoFinal: 0,
  }));
}
