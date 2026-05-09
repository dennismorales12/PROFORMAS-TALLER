// ═══════════════════════════════════════════════════
//  js/dashboard.js — Dashboard de métricas
// ═══════════════════════════════════════════════════

function renderDashboard() {
  const facturadas = proLog.filter(p => p.status === 'facturada');
  const totalVentas = facturadas.reduce((s, p) => s + p.total, 0);
  const totalProformas = proLog.length;
  const convRate = totalProformas > 0 ? ((facturadas.length / totalProformas) * 100).toFixed(1) : 0;

  // ── Top repuestos cotizados ──
  const partCount = {};
  proLog.forEach(p => (p.items_detail || []).forEach(it => {
    partCount[it.name] = (partCount[it.name] || 0) + it.qty;
  }));
  const topParts = Object.entries(partCount).sort((a,b) => b[1]-a[1]).slice(0, 8);

  // ── Clientes más leales (más proformas) ──
  const clientCount = {};
  proLog.forEach(p => { clientCount[p.clientId] = (clientCount[p.clientId] || 0) + 1; });
  const topClients = Object.entries(clientCount).sort((a,b) => b[1]-a[1]).slice(0,6).map(([cid, cnt]) => {
    const c  = clients.find(x => x.id === cid);
    const pr = clientProfiles[cid] || {};
    const total = proLog.filter(p => p.clientId === cid).reduce((s,p) => s + p.total, 0);
    return { name: pr.nombres ? `${pr.nombres} ${pr.apellidos||''}`.trim() : (c?.name || cid), cnt, total };
  });

  // ── Marcas más cotizadas ──
  const brandCount = {};
  proLog.forEach(p => { if (p.vehiculo && p.vehiculo !== '—') brandCount[p.vehiculo] = (brandCount[p.vehiculo] || 0) + 1; });
  const topBrands = Object.entries(brandCount).sort((a,b) => b[1]-a[1]).slice(0,6);

  // ── Ventas por mes (últimos 6 meses) ──
  const monthlyMap = {};
  facturadas.forEach(p => {
    const key = p.fecha ? p.fecha.substring(0,7) : 'Desconocido';
    monthlyMap[key] = (monthlyMap[key] || 0) + p.total;
  });
  const months = Object.keys(monthlyMap).sort().slice(-6);
  const maxMonthVal = Math.max(...months.map(m => monthlyMap[m]), 1);

  // ── Categorías más cotizadas ──
  const catCount = {};
  proLog.forEach(p => (p.items_detail || []).forEach(it => {
    const part = catalog.find(x => x.name === it.name && x.sku === it.sku);
    const cat  = part?.cat || 'General';
    catCount[cat] = (catCount[cat] || 0) + it.qty;
  }));
  const topCats = Object.entries(catCount).sort((a,b) => b[1]-a[1]).slice(0,5);

  const el = document.getElementById('dash-body');
  if (!el) return;

  el.innerHTML = `
  <!-- KPIs -->
  <div class="dash-kpi-row">
    ${kpiCard('💰 Ventas Facturadas', 'Q ' + totalVentas.toFixed(2), 'Total acumulado', 'var(--accent)')}
    ${kpiCard('📋 Total Proformas', totalProformas, 'Generadas', 'var(--success)')}
    ${kpiCard('✅ Facturadas', facturadas.length, 'Completadas', '#60a0f0')}
    ${kpiCard('📈 Conversión', convRate + '%', 'Proforma → Factura', 'var(--warn)')}
  </div>

  <div class="dash-grid">
    <!-- Top repuestos -->
    <div class="dash-card">
      <div class="dash-card-title">🔩 Repuestos más cotizados</div>
      ${topParts.length ? topParts.map(([name, qty], i) => barRow(name, qty, Math.max(...topParts.map(x=>x[1])), i)).join('') : emptyState('Sin datos aún')}
    </div>

    <!-- Top clientes -->
    <div class="dash-card">
      <div class="dash-card-title">👥 Clientes más leales</div>
      ${topClients.length ? topClients.map((c, i) => `
        <div class="dash-client-row">
          <div class="dash-rank">${i+1}</div>
          <div class="dash-client-info">
            <div class="dash-client-name">${c.name}</div>
            <div class="dash-client-meta">${c.cnt} proforma${c.cnt!==1?'s':''} · Q ${c.total.toFixed(2)}</div>
          </div>
          <div class="dash-client-badge">${c.cnt}</div>
        </div>`).join('') : emptyState('Sin datos aún')}
    </div>

    <!-- Marcas más cotizadas -->
    <div class="dash-card">
      <div class="dash-card-title">🚗 Marcas más cotizadas</div>
      ${topBrands.length ? topBrands.map(([brand, cnt], i) => barRow(brand, cnt, Math.max(...topBrands.map(x=>x[1])), i, '#60a0f0')).join('') : emptyState('Sin datos aún')}
    </div>

    <!-- Categorías -->
    <div class="dash-card">
      <div class="dash-card-title">🗂 Categorías más vendidas</div>
      ${topCats.length ? topCats.map(([cat, qty], i) => barRow(cat, qty, Math.max(...topCats.map(x=>x[1])), i, 'var(--success)')).join('') : emptyState('Sin datos aún')}
    </div>

    <!-- Ventas mensuales -->
    <div class="dash-card dash-card-wide">
      <div class="dash-card-title">📅 Ventas mensuales facturadas</div>
      ${months.length ? `<div class="dash-month-chart">${months.map(m => {
        const pct = (monthlyMap[m] / maxMonthVal * 100).toFixed(1);
        const label = m.split('-').reverse().join('/');
        return `<div class="dash-month-col">
          <div class="dash-month-val">Q${(monthlyMap[m]/1000).toFixed(1)}k</div>
          <div class="dash-month-bar-wrap"><div class="dash-month-bar" style="height:${pct}%"></div></div>
          <div class="dash-month-label">${label}</div>
        </div>`;
      }).join('')}</div>` : emptyState('Aún no hay facturas emitidas')}
    </div>
  </div>`;
}

function kpiCard(title, value, sub, color) {
  return `<div class="dash-kpi">
    <div class="dash-kpi-val" style="color:${color}">${value}</div>
    <div class="dash-kpi-title">${title}</div>
    <div class="dash-kpi-sub">${sub}</div>
  </div>`;
}
function barRow(label, val, max, i, color = 'var(--accent)') {
  const colors = ['var(--accent)','#60a0f0','var(--success)','var(--warn)','var(--danger)','#c080f0'];
  const c   = color !== 'var(--accent)' ? color : colors[i % colors.length];
  const pct = max > 0 ? (val / max * 100).toFixed(0) : 0;
  return `<div class="dash-bar-row">
    <div class="dash-bar-label" title="${label}">${label}</div>
    <div class="dash-bar-track"><div class="dash-bar-fill" style="width:${pct}%;background:${c}"></div></div>
    <div class="dash-bar-val">${val}</div>
  </div>`;
}
function emptyState(msg) {
  return `<div style="color:var(--muted);font-size:12px;text-align:center;padding:24px 0;">${msg}</div>`;
}
