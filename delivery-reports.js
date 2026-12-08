function getDeliveryReportFee() {
  return typeof getGlobalApiRates === 'function' ? getGlobalApiRates().afterSalesReport : 25;
}

function deliveryStoreKey() {
  return 'geo-oem-delivery-v1-' + curTenantId() + '-' + curOrderId();
}

function deliveryReports() {
  return JSON.parse(localStorage.getItem(deliveryStoreKey()) || '[]');
}

function deliveryReportPanel() {
  const reports = deliveryReports().filter(r => !IS_SVC_CLIENT || r.delivered);
  return `<section id="orderDeliveryReports" class="panel" style="padding:18px;margin:16px 0">
    <div class="panel-head"><h2>订单交付报告</h2>${IS_SVC_CLIENT ? '' : '<button class="btn primary" data-delivery="new">生成报告草稿</button>'}</div>
    <small>${esc(curOrderId())} · ${esc(oemParams.get('project') || '当前项目')}</small>
    ${reports.length ? reports.map(r => `<p><b>${esc(r.start)} 至 ${esc(r.end)}</b> · ${r.delivered ? '已交付' : '草稿'}
      <button class="btn" data-delivery="view" data-key="${esc(r.id)}">${r.delivered ? '查看' : '编辑'}</button>
      ${r.delivered ? `<button class="btn" data-delivery="download" data-key="${esc(r.id)}">下载</button>` : ''}</p>`).join('') : '<p class="muted">暂无交付报告</p>'}</section>`;
}

function openDeliveryReport(report) {
  if (IS_SVC_CLIENT && !report.delivered) return;
  const period = report.start + ' 至 ' + report.end;
  if (report.delivered) {
    openDialog('订单交付报告 · ' + period, `<p>${esc(curOrderId())} · ${esc(report.delivered)} 已交付</p><p style="white-space:pre-wrap">${esc(report.body)}</p>`);
    return;
  }
  openDialog('编辑交付报告', `<form id="deliveryEdit" data-key="${esc(report.id)}">
    <p>${esc(curOrderId())} · ${esc(period)}</p>
    <label class="form-field">交付总结<textarea required rows="9" name="summary" maxlength="16000">${esc(report.body)}</textarea></label>
    <div class="actions"><button class="btn" value="save">保存草稿</button><button class="btn primary" value="deliver">交付给客户</button></div></form>`);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-delivery]');
  if (!button) return;
  const action = button.dataset.delivery;
  if (action === 'new' && !IS_SVC_CLIENT) {
    const today = localOrderDate();
    const fee = getDeliveryReportFee();
    openDialog('生成交付报告草稿', `<form id="deliveryGenerate">
      <p>订单 ${esc(curOrderId())} · 生成一份草稿扣代理商余额 ¥${fee.toFixed(2)}。同一周期已有报告可免费继续编辑或查看。</p>
      <label class="form-field">报告开始日期<input type="date" name="start" value="${today.slice(0, 7)}-01" max="${today}" required></label>
      <label class="form-field">报告结束日期<input type="date" name="end" value="${today}" max="${today}" required></label>
      <button class="btn primary">确认生成 · ¥${fee.toFixed(2)}</button></form>`);
    return;
  }
  const report = deliveryReports().find(r => r.id === button.dataset.key);
  if (!report || (IS_SVC_CLIENT && !report.delivered)) return;
  if (action === 'view') openDeliveryReport(report);
  if (action === 'download' && report.delivered) {
    const a = document.createElement('a');
    const text = [curOrderId() + ' 交付报告', report.start + ' 至 ' + report.end, report.body].join('\n\n');
    a.href = URL.createObjectURL(new Blob([text], {type:'text/plain;charset=utf-8'}));
    a.download = curOrderId() + '-' + report.end + '-交付报告.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
});

document.addEventListener('submit', async event => {
  const form = event.target;
  if (!['deliveryGenerate','deliveryEdit'].includes(form.id)) return;
  event.preventDefault();
  if (IS_SVC_CLIENT || !form.reportValidity()) return;
  const deliver = event.submitter?.value === 'deliver';
  const process = () => {
    const reports = deliveryReports();
    if (form.id === 'deliveryEdit') {
      const report = reports.find(r => r.id === form.dataset.key);
      if (!report || report.delivered) return toast('报告已更新，请重新打开');
      const summary = form.elements.summary.value.trim();
      if (!summary) return toast('请填写交付总结');
      report.body = summary;
      if (deliver) report.delivered = accNow();
      localStorage.setItem(deliveryStoreKey(), JSON.stringify(reports));
      v4MarkSaved(form);
      closeDialog();
      document.getElementById('orderDeliveryReports').outerHTML = deliveryReportPanel();
      toast(deliver ? '已交付，客户可查看和下载' : '草稿已保存');
      return;
    }
    const start = form.elements.start.value, end = form.elements.end.value;
    if (start > end) return toast('结束日期须晚于或等于开始日期');
    const existing = reports.find(r => r.start === start && r.end === end);
    if (existing) return openDeliveryReport(existing);
    const order = accLoad(_partnerStoreKey(curTenantId()), null)?.orders?.find(o => o.id === curOrderId());
    const project = order?.customer || oemParams.get('project') || '当前项目';
    const spend = (accLoad('geo-oem-tool-wallet-v2', typeof SHARED_TOOL_WALLETS !== 'undefined' ? SHARED_TOOL_WALLETS : {})[curOrderId()]?.logs || [])
      .filter(l => l.type === '三方信源发稿' && l.amount < 0 && l.time.slice(0,10) >= start && l.time.slice(0,10) <= end)
      .reduce((sum,l) => sum - l.amount, 0);
    const report = { id: crypto.randomUUID(), start, end, delivered: '', body: [
      project + ' · ' + curOrderId(), '报告周期：' + start + ' 至 ' + end,
      '本期订单信源发稿实耗：¥' + spend.toFixed(2),
      '交付进展与后续事项：请补充本期完成事项、监测结果和下期安排。'
    ].join('\n') };
    const pay = accDeduct(curTenantId(), '交付报告', project + ' · ' + curOrderId() + ' · ' + start + ' 至 ' + end, getDeliveryReportFee());
    if (!pay.ok) return toast(pay.msg);
    reports.unshift(report);
    localStorage.setItem(deliveryStoreKey(), JSON.stringify(reports));
    v4MarkSaved(form);
    document.getElementById('orderDeliveryReports').outerHTML = deliveryReportPanel();
    openDeliveryReport(report);
  };
  if (navigator.locks) await navigator.locks.request(deliveryStoreKey(), process);
  else process();
});
