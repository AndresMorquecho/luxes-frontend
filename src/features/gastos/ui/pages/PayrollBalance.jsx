import { formatBalanceMoney as fmt, payrollDifferences } from '../../application/balancePresentation';

const mesRol = mes => mes ? new Intl.DateTimeFormat('es-EC', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(mes + '-01T00:00:00Z')) : 'período sin identificar';

function Linea({ label, value, strong }) {
  return <div className={`flex justify-between items-baseline gap-3 py-1.5 ${strong ? 'border-t border-slate-200 font-bold text-slate-900' : 'text-slate-600'}`}>
    <dt>{label}</dt><dd className="tabular-nums whitespace-nowrap">{fmt(value)}</dd>
  </div>;
}

export function PayrollBalance({ report, mes, abierto }) {
  const n = report.nomina;
  if (!n?.porMesRol) return null;
  const neto = report.gastosDevengados.porTipo['Nómina'];
  const dif = payrollDifferences(neto, n);
  return (
    <section aria-label="Conciliación de nómina" className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">Nómina de {mes}</h3>
          <p className="text-xs text-slate-600 mt-1">El saldo se calcula por persona y quincena, incluidos los abonos de otros meses.</p>
        </div>
        <div className="rounded-xl bg-slate-50 px-4 py-2 sm:text-right">
          <span className="text-xs font-medium text-slate-600">Pendiente actual por rol</span>
          <p className="text-xl tabular-nums font-extrabold text-slate-900">{fmt(n.pendiente)}</p>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-5 md:gap-10 text-sm">
        <div>
          <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-1">Roles del mes</h4>
          <dl>
            <Linea label="Nómina neta" value={neto} />
            {n.otrosMeses?.filter(g => g.mes < report.periodo.desde.slice(0, 7)).map(g =>
              <Linea key={g.mes} label={'Abonado en ' + mesRol(g.mes)} value={g.monto} />)}
            {!n.otrosMeses?.length && n.abonadoAntes !== 0 && <Linea label="Abonado antes del mes" value={n.abonadoAntes} />}
            <Linea label="Abonado en el mes" value={n.abonadoEnPeriodo} />
            {!abierto && <Linea label="Pendiente al cierre" value={n.pendienteCorte} strong />}
            {!abierto && n.excedenteCorte !== 0 && <Linea label="Excedente al cierre" value={n.excedenteCorte} />}
            {n.otrosMeses?.filter(g => g.mes > report.periodo.hasta.slice(0, 7)).map(g =>
              <Linea key={g.mes} label={'Abonado después del cierre en ' + mesRol(g.mes)} value={g.monto} />)}
            {!n.otrosMeses?.length && n.abonadoDespues !== 0 && <Linea label="Abonado después del cierre" value={n.abonadoDespues} />}
            {n.sinFecha !== 0 && <Linea label="Abonos sin fecha válida" value={n.sinFecha} />}
            <Linea label="Total abonado al rol" value={n.abonadoRol} strong />
            {n.excedente !== 0 && <Linea label="Excedente sin compensar" value={n.excedente} />}
          </dl>
        </div>
        <div>
          <h4 className="text-xs font-bold text-teal-700 uppercase tracking-wide mb-1">Salidas de caja en {mes}</h4>
          <dl>
            {n.porMesRol.map(g => <Linea key={g.mes} label={`Roles de ${mesRol(g.mes)} · ${g.cantidad} ${g.cantidad === 1 ? 'pago' : 'pagos'}`} value={g.monto} />)}
            <Linea label="Pagos de nómina" value={n.pagosPeriodo} strong />
            {n.anticipos !== 0 && <Linea label="Anticipos por separado" value={n.anticipos} />}
          </dl>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">Cada salida se cuenta una sola vez, en el mes de pago. Los anticipos registrados como abonos ya forman parte de su rol.</p>
        </div>
      </div>
      {n.pendienteMarcadoPagado > 0 && (
        <p className="text-xs text-slate-600">
          Del saldo pendiente, {fmt(n.pendienteMarcadoPagado)} corresponden a roles con estado «Pagado».
        </p>
      )}
      {Object.values(dif).some(v => v !== 0) && (
        <dl className="border-t border-slate-200 pt-2 text-xs">
          {dif.neto !== 0 && <Linea label="Diferencia al conciliar la nómina neta" value={dif.neto} />}
          {dif.corte !== 0 && <Linea label="Diferencia al cierre del período" value={dif.corte} />}
          {dif.caja !== 0 && <Linea label="Diferencia entre caja y desglose por rol" value={dif.caja} />}
          {dif.vinculo !== 0 && <Linea label="Diferencia entre caja y abonos de los roles del mes" value={dif.vinculo} />}
        </dl>
      )}
    </section>
  );
}
