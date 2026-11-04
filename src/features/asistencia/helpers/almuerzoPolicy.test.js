import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getOpcionesMarcacion } from './asistenciaHelpers.js';
import { getRegresoAlmuerzoLabel } from './almuerzoPolicy.js';

const hora = (time) => new Date(`2026-11-04T${time}-05:00`);
const entrada = [{ tipo: 'ENTRADA' }];

describe('Opciones de almuerzo del frontend', () => {
  for (const [time, permitido] of [
    ['11:59:59', false], ['12:00:00', true], ['12:30:00', true],
    ['14:00:00', true], ['14:00:59', true], ['14:01:00', false], ['14:30:00', false],
  ]) {
    test(`${time}: salida ${permitido ? 'disponible' : 'cerrada'}`, () => {
      const opciones = getOpcionesMarcacion(entrada, 'Tiempo Completo', '17:30', hora(time));
      assert.equal(opciones.some(o => o.tipo === 'INICIO_ALMUERZO'), permitido);
    });
  }

  test('permite regresar a las 15:00 o registrar un regreso tardío', () => {
    const marks = [...entrada, { tipo: 'INICIO_ALMUERZO' }];
    for (const time of ['15:00:00', '15:20:00']) {
      assert.deepEqual(getOpcionesMarcacion(marks, 'Tiempo Completo', '17:30', hora(time))
        .map(o => o.tipo), ['FIN_ALMUERZO']);
    }
  });

  test('no ofrece almuerzo sin entrada, en medio día ni después de completarlo', () => {
    for (const [marks, contrato] of [
      [[], 'Tiempo Completo'], [entrada, 'Medio Día'],
      [[...entrada, { tipo: 'INICIO_ALMUERZO' }, { tipo: 'FIN_ALMUERZO' }], 'Tiempo Completo'],
      [[{ tipo: 'PERMISO' }], 'Tiempo Completo'],
    ]) {
      assert.ok(!getOpcionesMarcacion(marks, contrato, '17:30', hora('12:30:00'))
        .some(o => o.tipo === 'INICIO_ALMUERZO'));
    }
  });
});

describe('Hora máxima de regreso mostrada en Ecuador', () => {
  for (const [salida, regreso] of [['12:00:00', '13:00'], ['12:35:00', '13:35'], ['14:00:00', '15:00']]) {
    test(`${salida} → ${regreso}`, () => {
      assert.equal(getRegresoAlmuerzoLabel(hora(salida).toISOString()), regreso);
    });
  }
});
