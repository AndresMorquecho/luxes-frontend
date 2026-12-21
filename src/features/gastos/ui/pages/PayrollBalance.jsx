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
  const alerta = Object.values(dif).some(v => v !== 0) || n.conflictosCategoria || n.revisarCaja || n.sinFecha;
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
          {n.sinAdjunto > 0 && <p className="mt-2 text-xs text-amber-800">Abonos sin adjunto · {n.sinAdjunto} por un total de {fmt(n.montoSinAdjunto)}.</p>}
        </div>
      </div>
      {n.rolesPorRevisar > 0 && <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-950">
        Revisar {n.rolesPorRevisar} {n.rolesPorRevisar === 1 ? 'rol' : 'roles'} en Nómina antes de pagar.
        {n.pendienteMarcadoPagado > 0 && <> Del pendiente, {fmt(n.pendienteMarcadoPagado)} figuran en roles marcados como pagados.</>}
        {n.excedente > 0 && <> Los excedentes de otros roles se mantienen separados.</>}
      </p>}
      {n.avisos?.length > 0 && <details className="rounded-xl border border-amber-200 px-3 py-2 text-xs text-amber-950">
        <summary className="cursor-pointer font-semibold">Confirmar con caja · Abonos incluidos en los totales</summary>
        <ul className="mt-2 space-y-1">
          {n.avisos.map((a, i) => <li key={i}>{a.fecha.split('-').reverse().join('/')} · {a.motivo} {fmt(a.monto)}</li>)}
        </ul>
        <p className="mt-2">Verificar los comprobantes antes de cambiar una categoría o anular un pago.</p>
      </details>}
      {Boolean(alerta) && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-900">
        Verificar fechas, categorías e importes de los abonos y sus asientos de caja.
        {dif.vinculo !== 0 && <> Diferencia de caja frente a abonos del mes {fmt(dif.vinculo)}.</>}
        {n.conflictosCategoria > 0 && <> Gastos vinculados con otra categoría · {n.conflictosCategoria}.</>}
        {n.revisarCaja > 0 && <> Movimientos sin asiento coincidente · {n.revisarCaja}.</>}
      </p>}
    </section>
  );
}

export function BalanceReview({ revision }) {
  if (!revision) return null;
  const { conceptos, referencias, cheques } = revision;
  if (!conceptos.length && !referencias.length && !cheques.length) return null;
  return <details className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
    <summary className="font-bold cursor-pointer">Movimientos por revisar · Se conservan los importes registrados</summary>
    <ul className="mt-3 space-y-2 list-disc pl-4">
      {conceptos.map((c, i) => <li key={i}>{c.fecha.split('-').reverse().join('/')} · {c.grupo} · {fmt(c.monto)} · {c.motivo}</li>)}
      {referencias.map(ids => <li key={ids.join()}>Misma referencia de factura y proveedor · {ids.join(', ')}. Confirmar si son cuotas.</li>)}
      {cheques.length > 0 && <li>Los cheques procesados superan los abonos registrados en {cheques.join(', ')}. Caja toma los abonos.</li>}
    </ul>
  </details>;
}
