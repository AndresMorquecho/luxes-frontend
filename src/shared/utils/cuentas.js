// Identificador del método Cheques del Pacífico, compartido con cuentaBancaria.ts.
// El disponible para pagos no incluye crédito. Los totales y cierres siempre
// usan el saldo contable original, incluso si es negativo.
const chequesPacifico = 'a83fe165-e265-4814-9e30-32e6fe6e0cd1';

export function saldoParaPago(metodo, formato) {
  const saldo = Number(metodo.saldoActual ?? metodo.saldo ?? 0);
  if (muestraDisponible(metodo)) {
    return `${formato(0)} disponible`;
  }
  return formato(saldo);
}

export function muestraDisponible(metodo) {
  return metodo.id === chequesPacifico && Number(metodo.saldoActual ?? metodo.saldo ?? 0) < 0;
}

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
