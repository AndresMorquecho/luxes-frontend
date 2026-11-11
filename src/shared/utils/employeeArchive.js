// Identity lookups retain archived employees; only operational lists filter them.
export function visibleInPayroll(employee, periodEnd, includeArchived = false) {
  if (!employee.archivedAt || includeArchived) return true;
  return Boolean(employee.fechaBaja && periodEnd && periodEnd < employee.fechaBaja);
}
