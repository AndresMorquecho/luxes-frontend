import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agruparCuentas, cuentasActivas, saldoTotal, detalleCierreVacio } from './cuentas.js';
import { getMetodosPago } from '../../features/compras/application/comprasService.js';
import { getMetodosPago as getMetodosGastos } from '../../features/gastos/application/gastosService.js';
import { getMovimientos } from '../../features/gastos/application/movimientosService.js';

const base = { cuentaId: 'cc', cuentaNombre: 'Banco compartido', activo: true, tipo: 'BANCO', saldoActual: 28.41 };
const cheques = { ...base, id: 'ch', nombre: 'Cheques', egresosPeriod: 20 };
const corriente = { ...base, id: 'cc', nombre: 'Corriente', egresosPeriod: 3.12 };
const ahorros = { id: 'ah', nombre: 'Ahorros', activo: true, tipo: 'BANCO', saldoActual: 1.98 };
const caja = { id: 'ef', nombre: 'Caja', activo: true, tipo: 'EFECTIVO', saldoActual: 7.5 };

test('una fila por saldo, dos métodos para pagar y una opción para transferir', () => {
  const metodos = [cheques, ahorros, corriente, caja];
  const grupos = agruparCuentas(metodos);
  assert.deepEqual(grupos[0].metodos, [cheques, corriente]);
  const cuentas = cuentasActivas(grupos);
  assert.deepEqual(cuentas.map(m => m.id), ['cc', 'ah', 'ef']);
  assert.equal(cuentas[0].nombre, 'Banco compartido');
  assert.equal(saldoTotal(cuentas, 'BANCO'), 30.39);
  assert.equal(saldoTotal(cuentas, 'EFECTIVO'), 7.5);
  assert.deepEqual(detalleCierreVacio(metodos).map(m => m.metodoPagoId), ['cc', 'ah', 'ef']);
});

test('un método inactivo conserva el saldo común y no es destino de transferencias', () => {
  const grupos = agruparCuentas([{ ...corriente, activo: false }, cheques, { ...ahorros, activo: false }]);
  assert.deepEqual(cuentasActivas(grupos).map(m => m.id), ['ch']);
  assert.equal(saldoTotal(cuentasActivas(grupos), 'BANCO'), 28.41);
});

test('respeta los saldos individuales en la transición desde el servidor anterior', () => {
  const previo = [{ ...ahorros, id: 'cc', saldoActual: 33.47 }, { ...ahorros, id: 'ch', saldoActual: -5.06 }];
  const cuentas = cuentasActivas(agruparCuentas(previo));
  assert.equal(cuentas.length, 2);
  assert.equal(saldoTotal(cuentas, 'BANCO'), 28.41);
});

test('compras y gastos solicitan la misma versión y el filtro de movimientos distingue cuenta y método', async t => {
  const urls = [];
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => '' } });
  t.after(() => {
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
    else delete globalThis.localStorage;
  });
  t.mock.method(globalThis, 'fetch', async url => {
    urls.push(new URL(url, 'http://localhost').searchParams);
    return { ok: true, json: async () => ({ success: true, data: [] }) };
  });
  await getMetodosPago('2026-01-01', '2026-02-01');
  await getMetodosGastos();
  await getMovimientos({ cuentaId: 'cc' });
  await getMovimientos({ metodoPagoId: 'ch' });
  assert.equal(urls[0].get('saldos'), 'cuenta');
  assert.equal(urls[0].get('desde'), '2026-01-01');
  assert.equal(urls[1].get('saldos'), 'cuenta');
  assert.equal(urls[2].get('cuentaId'), 'cc');
  assert.equal(urls[2].has('metodoPagoId'), false);
  assert.equal(urls[3].get('metodoPagoId'), 'ch');
  assert.equal(urls[3].has('cuentaId'), false);
});
