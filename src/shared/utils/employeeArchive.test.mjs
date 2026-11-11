import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visibleInPayroll } from './employeeArchive.js';
test('archived staff leave current payroll while historical periods and outstanding payments remain accessible', () => {
  const employee = { archivedAt: '2026-11-11T17:00:00Z', fechaBaja: '2026-11-11' };
  assert.equal(visibleInPayroll(employee, '2026-11-15'), false);
  assert.equal(visibleInPayroll(employee, '2026-12-15'), false);
  assert.equal(visibleInPayroll(employee, '2026-10-31'), true);
  assert.equal(visibleInPayroll(employee, '2026-11-15', true), true);
  assert.equal(visibleInPayroll({ archivedAt: null }, '2026-11-15'), true);
});
