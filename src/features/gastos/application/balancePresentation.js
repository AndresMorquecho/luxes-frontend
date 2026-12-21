export function monthRange(year, monthIndex) {
  const start = new Date(Date.UTC(Number(year), monthIndex, 1));
  const end = new Date(Date.UTC(Number(year), monthIndex + 1, 0));
  return { desde: start.toISOString().slice(0, 10), hasta: end.toISOString().slice(0, 10) };
}
export const yearRange = year => ({ desde: `${year}-01-01`, hasta: `${year}-12-31` });
// Annual series feed comparison charts; headline totals use one selected month.
export function totalsForMonth(series, month) {
  return Object.fromEntries(Object.entries(series).map(([name, values]) => [name, Number(values?.[month]) || 0]));
}
export const percentageChange = (current, previous) => previous === 0 ? null : (current - previous) / Math.abs(previous) * 100;
export const formatBalanceMoney = value => Number(value || 0).toLocaleString('es-EC', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

// El desglose sustituye al grupo anterior y nunca se suma a él.
export function cashCategories(egresos) {
  return egresos?.desglose ?? egresos?.porTipo ?? {};
}

export function payrollDifferences(neto, n) {
  const cents = value => Math.round(Number(value) * 100);
  const diff = (value, ...parts) => (cents(value) - parts.reduce((s, v) => s + cents(v), 0)) / 100;
  return {
    neto: diff(neto, n.abonadoRol, n.pendiente, -n.excedente),
    corte: diff(neto, n.abonadoAntes, n.abonadoEnPeriodo, n.pendienteCorte, -n.excedenteCorte),
    caja: diff(n.pagosPeriodo, ...n.porMesRol.map(p => p.monto)),
    vinculo: diff(n.deRolesPeriodo, n.abonadoEnPeriodo),
  };
}


export function dashboardRange(range, month, today) {
  if (range === 'mes') {
    const [year, number] = month.split('-').map(Number);
    const { desde, hasta } = monthRange(year, number - 1);
    return { desde, hasta: hasta > today ? today : hasta };
  }
  const date = new Date(today + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() - (range === '7dias' ? 6 : 29));
  return { desde: date.toISOString().slice(0, 10), hasta: today };
}

export function payrollTiming(nomina, month) {
  if (!nomina?.porMesRol) return null;
  const groups = month
    ? nomina.porMesRol.map(g => ({ pago: month, rol: g.mes, monto: g.monto }))
    : nomina.cruces ?? [];
  const outside = month ? nomina.otrosMeses ?? [] : [];
  const crossed = groups.filter(g => g.rol && g.pago !== g.rol);
  if (!crossed.length && !outside.length) return null;
  const otherRoles = crossed.reduce((s, g) => s + Math.round(g.monto * 100), 0) / 100;
  return { groups, outside, otherRoles };
}

export function surveyPresentation(stats = {}) {
  const count = value => Number.isFinite(Number(value)) ? Math.max(0, Math.floor(Number(value))) : 0;
  const satVal = count(stats.satisfechos), neuVal = count(stats.neutros), incVal = count(stats.inconformes);
  const totalVal = satVal + neuVal + incVal;
  const pct = value => totalVal ? Math.round(value / totalVal * 1000) / 10 : 0;
  return { totalVal, satVal, neuVal, incVal, displaySatPct: pct(satVal), displayNeuPct: pct(neuVal), displayIncPct: pct(incVal),
    message: totalVal === 0 ? 'Sin encuestas respondidas en este período.' : satVal > totalVal / 2 ? 'La mayoría de las respuestas recibidas son favorables.' : 'Resultados calculados únicamente con las encuestas respondidas en este período.' };
}
