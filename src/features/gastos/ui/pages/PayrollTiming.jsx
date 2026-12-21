import { formatBalanceMoney as fmt, payrollTiming } from '../../application/balancePresentation';

const monthFormat = new Intl.DateTimeFormat('es-EC', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthName = key => key ? monthFormat.format(new Date(key + '-01T00:00:00Z')) : 'mes sin identificar';

function Amount({ children, value, highlight }) {
  return <div className={`flex justify-between items-baseline gap-3 py-1 text-xs ${highlight ? 'text-indigo-800 font-semibold' : 'text-slate-600'}`}>
    <dt>{children}</dt>
    <dd className="tabular-nums font-bold whitespace-nowrap">{fmt(value)}</dd>
  </div>;
}

export function PayrollTiming({ nomina, month, neto, onDetail, provisional }) {
  const timing = payrollTiming(nomina, month);
  if (!timing) return null;
  const { groups, otherRoles, outside } = timing;
  const period = month ? monthName(month) : 'el período';
  const caption = otherRoles
    ? `De los ${fmt(nomina.pagosPeriodo)} pagados en ${period}, ${fmt(otherRoles)} corresponden a roles de otros meses.`
    : `Parte de la nómina de ${period} se pagó en otro mes.`;
  return (
    <section aria-label="Pagos de nómina entre meses" className="bg-white border border-indigo-100 rounded-2xl px-5 py-4 shadow-sm">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h2 className="text-sm font-bold text-slate-900">Pagos de nómina entre meses</h2>
        {month && <button type="button" onClick={onDetail} className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer">Ver conciliación en Balances →</button>}
      </div>
      <p className="text-sm text-slate-700 mt-2">{caption}</p>
      <div className={`grid gap-x-8 gap-y-4 mt-4 ${month ? 'md:grid-cols-2' : ''}`}>
        <div>
          <h3 className="text-xs text-slate-900 font-bold border-b border-slate-100 pb-2">Pagos realizados en {period}</h3>
          <dl className="mt-1">
            {groups.map(g => <Amount key={g.pago + '/' + g.rol} value={g.monto} highlight={g.rol !== g.pago}>
              {!month && <>Pago en {monthName(g.pago)} · </>}Roles de {monthName(g.rol)}
            </Amount>)}
            <Amount value={nomina.pagosPeriodo}>Total pagado en nómina</Amount>
            {nomina.anticipos > 0 && <>
              <Amount value={nomina.anticipos}>Anticipos por separado</Amount>
              <Amount value={nomina.pagosPeriodo + nomina.anticipos}>Total con anticipos</Amount>
            </>}
          </dl>
        </div>
        {month && <div>
          <h3 className="text-xs text-slate-900 font-bold border-b border-slate-100 pb-2">Roles de {period}{provisional && ' · En curso'}</h3>
          <dl className="mt-1">
            <Amount value={neto}>Nómina neta</Amount>
            <Amount value={nomina.abonadoEnPeriodo}>Abonado en {period}</Amount>
            {outside.map(g => <Amount key={g.mes} value={g.monto} highlight>Abonado en {monthName(g.mes)}</Amount>)}
            <Amount value={nomina.abonadoRol}>Total abonado a estos roles</Amount>
            {nomina.excedente > 0 && <Amount value={nomina.excedente}>Excedente en otros roles</Amount>}
            <Amount value={nomina.pendiente}>Pendiente actual por rol</Amount>
          </dl>
        </div>}
      </div>
      <p className="text-xs text-slate-500 mt-3">Cada pago cuenta una vez en caja, en el mes en que salió el dinero.
        {nomina.anticipos > 0 && ' El total con anticipos ya incluye los pagos de nómina.'}
        {month && nomina.rolesPorRevisar > 0 && <span className="font-medium text-amber-800"> Hay diferencias por revisar en Nómina antes de pagar.</span>}
        {(nomina.revisarCaja > 0 || nomina.conflictosCategoria > 0) && <span className="font-medium text-amber-800"> Verifica los abonos y sus asientos en Balances.</span>}
      </p>
    </section>
  );
}
