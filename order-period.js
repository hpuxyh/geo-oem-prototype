function localOrderDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function nextOrderDay(value, offset) {
  const date = new Date(value + 'T12:00:00');
  date.setDate(date.getDate() + offset);
  return localOrderDate(date);
}

function activateOrderPeriods(order, today = localOrderDate()) {
  const periods = order.renewalPeriods || [];
  for (const period of periods) {
    if (period.activated || period.start > today) continue;
    const quotas = order.quotas;
    period.previousUsage = {};
    for (const [key, limit] of Object.entries(period.limits)) {
      period.previousUsage[key] = { ...quotas[key] };
      quotas[key] = { used: 0, limit };
    }
    quotas.paidBase = { ...period.limits };
    period.activated = true;
  }
}

function quotaExpiry(order) {
  const upcoming = (order.renewalPeriods || []).find(p => !p.activated);
  return upcoming ? nextOrderDay(upcoming.start, -1) : order.end;
}
