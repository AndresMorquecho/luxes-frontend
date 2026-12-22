import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saldoTotal, detalleCierreVacio, saldoParaPago, muestraDisponible } from './cuentas.js';
import { getMetodosPago } from '../../features/compras/application/comprasService.js';
import { getMetodosPago as getMetodosGastos } from '../../features/gastos/application/gastosService.js';
import { getMovimientos } from '../../features/gastos/application/movimientosService.js';

const base = { activo: true, tipo: 'BANCO' };
const cheques = { ...base, id: 'ch', nombre: 'Cheques', saldoActual: -39.82 };
const corriente = { ...base, id: 'cc', nombre: 'Corriente', saldoActual: 89.82 };
const ahorros = { ...base, id: 'ah', nombre: 'Ahorros', saldoActual: 10 };
const caja = { id: 'ef', nombre: 'Caja', activo: true, tipo: 'EFECTIVO', saldoActual: 7.5 };

test('el total incluye una vez cada saldo independiente, también si es negativo', () => {
  const metodos = [cheques, ahorros, corriente, caja];
  assert.equal(saldoTotal(metodos, 'BANCO'), 60);
  assert.equal(saldoTotal(metodos, 'EFECTIVO'), 7.5);
  assert.deepEqual(detalleCierreVacio(metodos).map(m => m.metodoPagoId), ['ch', 'ah', 'cc', 'ef']);
});

test('desactivar un método no cambia el saldo del otro ni elimina su columna del cierre', () => {
  const metodos = [corriente, { ...cheques, activo: false }];
  assert.equal(saldoTotal(metodos, 'BANCO'), 89.82);
  assert.deepEqual(detalleCierreVacio(metodos).map(m => m.nombre), ['Corriente', 'Cheques']);
});

test('Cheques del Pacífico distingue disponible y saldo sin alterar las cuentas ni los totales', () => {
  const metodo = Object.freeze({ ...cheques, id: 'a83fe165-e265-4814-9e30-32e6fe6e0cd1', saldoActual: -56 });
  const formato = valor => '$' + valor.toFixed(2).replace('.', ',');
  assert.equal(muestraDisponible(metodo), true);
  assert.equal(saldoParaPago(metodo, formato), '$0,00 disponible');
  assert.equal(saldoParaPago({ ...metodo, nombre: 'Otra etiqueta' }, formato), '$0,00 disponible');
  assert.equal(saldoParaPago({ ...metodo, saldoActual: 20.75 }, formato), '$20,75');
  assert.equal(saldoParaPago({ ...metodo, saldoActual: 0 }, formato), '$0,00');
  assert.equal(saldoParaPago(cheques, formato), '$-39,82');
  assert.equal(saldoParaPago({ ...corriente, saldoActual: -56 }, formato), '$-56,00');
  assert.equal(saldoParaPago({ saldo: 3 }, formato), '$3,00');
  assert.equal(saldoTotal([metodo, { ...corriente, saldoActual: 1435.25 }, { ...ahorros, saldoActual: 409.84 }], 'BANCO'), 1789.09);
  assert.equal(metodo.saldoActual, -56);
});

test('compras, gastos y movimientos consultan los métodos individuales', async t => {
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
  await getMovimientos({ metodoPagoId: 'cc' });
  await getMovimientos({ metodoPagoId: 'ch' });
  assert.equal(urls[0].has('saldos'), false);
  assert.equal(urls[0].get('desde'), '2026-01-01');
  assert.equal(urls[1].has('saldos'), false);
  assert.equal(urls[2].get('metodoPagoId'), 'cc');
  assert.equal(urls[2].has('cuentaId'), false);
  assert.equal(urls[3].get('metodoPagoId'), 'ch');
  assert.equal(urls[3].has('cuentaId'), false);
});
