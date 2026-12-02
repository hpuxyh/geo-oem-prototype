function debitOrderSourceWallet(tid, orderId, cost, description, defaults = {}) {
  const key = 'geo-oem-tool-wallet-v1';
  const stored = localStorage.getItem(key);
  const wallets = stored ? JSON.parse(stored) : structuredClone(defaults);
  const wallet = wallets[orderId];
  if (!wallet || wallet.tenant !== tid || !(cost > 0 && wallet.balance >= cost)) {
    return { ok: false, msg: '本单信源余额不足，请先向该订单划拨花费。' };
  }
  wallet.balance = Number((wallet.balance - cost).toFixed(2));
  wallet.spent = Number((Number(wallet.spent || 0) + cost).toFixed(2));
  wallet.logs.unshift({
    id: 'TW-' + crypto.randomUUID(),
    time: accNow(),
    type: '三方信源发稿',
    desc: description,
    amount: -cost,
    after: wallet.balance
  });
  localStorage.setItem(key, JSON.stringify(wallets));
  return { ok: true, balance: wallet.balance };
}
