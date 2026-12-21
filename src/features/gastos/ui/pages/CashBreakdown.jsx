import { formatBalanceMoney as fmt } from '../../application/balancePresentation';

function Lines({ label, entries }) {
  if (!entries.length) return null;
  return <div>
    <h3 className="text-xs font-bold text-slate-800 mb-1">{label}</h3>
    <dl className="divide-y divide-slate-100">
      {entries.map(([name, value]) => (
        <div key={name} className="flex items-baseline justify-between gap-3 py-1.5 text-xs">
          <dt className="text-slate-600">{name}</dt>
          <dd className="whitespace-nowrap tabular-nums font-semibold text-slate-800">{fmt(value)}</dd>
        </div>
      ))}
    </dl>
  </div>;
}

export function CashBreakdown({ data, compact = false }) {
  const entries = Object.entries(data?.entradas ?? {});
  const exits = Object.entries(data?.salidas ?? {});
  if (!entries.length && !exits.length) return null;
  return (
    <details open={!compact} className="bg-white border border-slate-200 rounded-2xl px-5 py-4">
      <summary className="cursor-pointer text-sm font-bold text-slate-900">Otros movimientos de caja</summary>
      <p className="text-xs text-slate-600 mt-2">
        Estos importes ya están en los totales de caja. Las entradas se muestran aparte de los cobros de ventas y las salidas se excluyen del gasto devengado.
      </p>
      <div className={`grid gap-x-8 gap-y-3 mt-4 ${entries.length && exits.length ? 'md:grid-cols-2' : ''}`}>
        <Lines label="Entradas" entries={entries} />
        <Lines label="Salidas" entries={exits} />
      </div>
    </details>
  );
}
