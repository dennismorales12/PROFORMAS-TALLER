// ═══════════════════════════════════════════════════
//  js/proformas.js — Búsqueda, visualización y edición de proformas
// ═══════════════════════════════════════════════════

let proSearch_results = [];
let proSearch_editing = null; // proforma actualmente en edición

// ── Render del panel de búsqueda ──
function renderProformasPanel() {
  const q = (document.getElementById('pro-search-input')?.value || '').toLowerCase().trim();
  const statusFilter = document.getElementById('pro-status-filter')?.value || '';

  let results = [...proLog];

  if (q) {
    results = results.filter(r => {
      const numLabel = 'PRO-' + String(r.proformaNum).padStart(4,'0');
      return numLabel.toLowerCase().includes(q)
          || (r.clientName  || '').toLowerCase().includes(q)
          || (r.vehiculo    || '').toLowerCase().includes(q)
          || (r.fecha       || '').includes(q);
    });
  }
  if (statusFilter) {
    results = results.filter(r => (r.status || 'pendiente') === statusFilter);
  }
  results.sort((a,b) => b.proformaNum - a.proformaNum);
  proSearch_results = results;

  const wrap = document.getElementById('pro-results-wrap');
  if (!results.length) {
    wrap.innerHTML = '<div style="color:var(--muted);text-align:center;padding:40px;font-size:13px;">No se encontraron proformas.</div>';
    return;
  }

  wrap.innerHTML = `<table class="pro-search-table">
    <thead><tr>
      <th>N° Proforma</th><th>Fecha</th><th>Cliente</th><th>Vehículo / Chasis</th>
      <th>Total</th><th>Estado</th><th>Acciones</th>
    </tr></thead>
    <tbody>${results.map(r => {
      const num   = 'PRO-' + String(r.proformaNum).padStart(4,'0');
      const st    = r.status || 'pendiente';
      const stInf = PRO_STATES[st] || PRO_STATES['pendiente'];
      const role  = currentUser?.role || 'vendedor';
      const canEdit = st !== 'facturada';
      const facLabel = st === 'facturada' && r.facturaNum
        ? `<span class="badge" style="background:rgba(96,160,240,.15);color:#60a0f0;cursor:pointer;" onclick="verFactura(${r.id})">FAC-${String(r.facturaNum).padStart(6,'0')} 👁</span>` : '';
      return `<tr>
        <td class="td-mono" style="color:var(--accent);font-weight:700;">${num}</td>
        <td class="td-mono" style="color:var(--muted);font-size:11px;">${r.fecha}</td>
        <td style="font-weight:600;">${r.clientName || '—'}</td>
        <td style="font-size:11px;">${r.vehiculo || '—'}${r.chasis ? `<br><span style="font-family:'DM Mono',monospace;color:var(--accent);font-size:10px;">⬡ ${r.chasis}</span>` : ''}</td>
        <td class="td-mono" style="font-weight:700;">Q ${r.total.toFixed(2)}</td>
        <td><span class="pro-status" style="background:rgba(0,0,0,.15);color:${stInf.color};">${stInf.label}</span></td>
        <td style="display:flex;gap:5px;flex-wrap:wrap;">
          <button class="btn-status" onclick="openProformaDetail(${r.id})">👁 Ver</button>
          ${canEdit ? `<button class="btn-factura" onclick="openProformaEdit(${r.id})">✏ Editar</button>` : ''}
          ${facLabel}
        </td>
      </tr>`;
    }).join('')}</tbody>
  </table>`;
}

// ── Diagrama de flujo visual — delega a workflow.js ──
function flowDiagram(currentSt) {
  return renderFlujoTimeline(currentSt);
}

// ── Ver detalle de proforma ──
function openProformaDetail(proId) {
  const r = proLog.find(p => p.id === proId); if (!r) return;
  const num = 'PRO-' + String(r.proformaNum).padStart(4,'0');
  const st  = r.status || 'pendiente';

  let itemsRows = (r.items_detail || []).map(it => `<tr>
    <td>${it.name}</td>
    <td class="td-mono" style="color:var(--muted);font-size:11px;">${it.sku}</td>
    <td style="text-align:center;">${it.qty}</td>
    <td class="td-mono">Q ${Number(it.price).toFixed(2)}</td>
    <td class="td-acc">Q ${(it.price * it.qty).toFixed(2)}</td>
  </tr>`).join('');
  if (r.laborEnabled && r.laborTotal > 0) {
    itemsRows += `<tr>
      <td><b>Mano de Obra</b> (${r.vehiculo || ''} · ${r.laborHrs || 1}h)</td>
      <td class="td-mono" style="color:var(--muted);font-size:11px;">M.O.</td>
      <td style="text-align:center;">1</td>
      <td class="td-mono">Q ${r.laborTotal.toFixed(2)}</td>
      <td class="td-acc">Q ${r.laborTotal.toFixed(2)}</td>
    </tr>`;
  }

  document.getElementById('pro-detail-body').innerHTML = `
    ${flowDiagram(st)}
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:18px;">
      <div class="cp-field"><label>N° Proforma</label><input readonly value="${num}" style="color:var(--accent);font-family:'DM Mono',monospace;"></div>
      <div class="cp-field"><label>Cliente</label><input readonly value="${r.clientName || '—'}"></div>
      <div class="cp-field"><label>Estado</label><input readonly value="${(PRO_STATES[st]||PRO_STATES['pendiente']).label}" style="color:${(PRO_STATES[st]||PRO_STATES['pendiente']).color}"></div>
      <div class="cp-field"><label>Fecha</label><input readonly value="${r.fecha}"></div>
      <div class="cp-field"><label>Vehículo</label><input readonly value="${r.vehiculo || '—'}"></div>
      <div class="cp-field"><label>Chasis</label><input readonly value="${r.chasis||'—'}" style="font-family:'DM Mono',monospace;"></div>
      ${r.tecnicoAsignado?`<div class="cp-field"><label>Técnico</label><input readonly value="${r.tecnicoAsignado}"></div>`:''}
      ${r.observacionesTecnico?`<div class="cp-field" style="grid-column:1/-1"><label>Observaciones técnico</label><input readonly value="${r.observacionesTecnico}"></div>`:''}
      ${r.facturaNum ? `<div class="cp-field" style="grid-column:1/-1"><label>Factura</label><input readonly value="FAC-${String(r.facturaNum).padStart(6,'0')}" style="color:#60a0f0;font-family:'DM Mono',monospace;"></div>` : ''}
    </div>
    <table class="fac-table" style="margin-bottom:16px;">
      <thead><tr><th>Pieza</th><th>SKU</th><th style="text-align:center">Cant.</th><th style="text-align:right">P.Unit.</th><th style="text-align:right">Subtotal</th></tr></thead>
      <tbody>${itemsRows}</tbody>
    </table>
    <div style="text-align:right;border-top:1px solid var(--border);padding-top:12px;">
      <div style="font-size:12px;color:var(--muted);">Subtotal repuestos: Q ${(r.partsTotal||0).toFixed(2)}</div>
      ${r.discParts>0?`<div style="font-size:12px;color:var(--success);">Desc. repuestos (${r.discParts}%): - Q ${((r.partsTotal||0)*r.discParts/100).toFixed(2)}</div>`:''}
      ${r.laborEnabled&&r.laborTotal>0?`<div style="font-size:12px;color:var(--accent);">Mano de obra: Q ${r.laborTotal.toFixed(2)}</div>`:''}
      ${r.discLabor>0?`<div style="font-size:12px;color:var(--success);">Desc. M.O. (${r.discLabor}%): - Q ${(r.laborTotal*r.discLabor/100).toFixed(2)}</div>`:''}
      <div style="font-size:18px;font-weight:800;color:var(--accent);font-family:'DM Mono',monospace;margin-top:8px;">TOTAL: Q ${r.total.toFixed(2)}</div>
    </div>`;

  openModal('pro-detail-modal');
}

// ── Editar proforma (agregar/quitar ítems, cambiar descuentos) ──
function openProformaEdit(proId) {
  const r = proLog.find(p => p.id === proId); if (!r) return;
  if ((r.status || 'pendiente') === 'facturada') { toast('No se puede editar una proforma ya facturada','error'); return; }
  proSearch_editing = r;

  const num = 'PRO-' + String(r.proformaNum).padStart(4,'0');
  document.getElementById('pro-edit-title').textContent = '✏ Editar ' + num + ' — ' + r.clientName;

  // Llenar ítems actuales
  renderEditItems();

  // Descuentos actuales
  document.getElementById('edit-disc-parts').value = r.discParts || 0;
  document.getElementById('edit-disc-labor').value = r.discLabor || 0;

  // Buscador de piezas para agregar
  renderEditCatalog('');

  openModal('pro-edit-modal');
}

function renderEditItems() {
  const r = proSearch_editing; if (!r) return;
  const tbody = document.getElementById('edit-items-tbody');
  const items = r.items_detail || [];
  if (!items.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:16px;color:var(--muted);">Sin ítems</td></tr>';
  } else {
    tbody.innerHTML = items.map((it, i) => `<tr>
      <td>${it.name}</td>
      <td class="td-mono" style="font-size:11px;color:var(--muted);">${it.sku}</td>
      <td><div class="qty-ctrl">
        <button class="qty-btn" onclick="editItemQty(${i},-1)">−</button>
        <span class="qty-num">${it.qty}</span>
        <button class="qty-btn" onclick="editItemQty(${i},1)">+</button>
      </div></td>
      <td class="td-mono">Q ${Number(it.price).toFixed(2)}</td>
      <td class="td-acc">Q ${(it.price*it.qty).toFixed(2)}</td>
      <td><button class="rm-btn" onclick="editRemoveItem(${i})">✕</button></td>
    </tr>`).join('');
  }
  renderEditTotals();
}

function editItemQty(idx, delta) {
  const r = proSearch_editing; if (!r) return;
  r.items_detail[idx].qty = Math.max(1, (r.items_detail[idx].qty || 1) + delta);
  r.items = r.items_detail.reduce((s,i) => s+i.qty, 0);
  renderEditItems();
}

function editRemoveItem(idx) {
  const r = proSearch_editing; if (!r) return;
  r.items_detail.splice(idx, 1);
  r.items = r.items_detail.reduce((s,i) => s+i.qty, 0);
  renderEditItems();
}

function renderEditCatalog(q) {
  const filtered = catalog.filter(p => !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase())).slice(0, 12);
  const el = document.getElementById('edit-catalog-list');
  el.innerHTML = filtered.map(p => `
    <div class="part-card" style="margin-bottom:5px;" onclick="editAddItem(${p.id})">
      <div class="part-info"><div class="part-name">${p.name}</div><div class="part-sku">${p.sku} · ${p.cat}</div></div>
      <div class="part-price">Q${Number(p.price).toFixed(2)}</div>
      <button class="add-btn" onclick="event.stopPropagation();editAddItem(${p.id})">+</button>
    </div>`).join('');
}

function editAddItem(partId) {
  const r    = proSearch_editing; if (!r) return;
  const part = catalog.find(p => p.id === partId); if (!part) return;
  const ex   = r.items_detail.find(it => it.sku === part.sku);
  if (ex) { ex.qty++; }
  else { r.items_detail.push({ partId:part.id, name:part.name, sku:part.sku, price:part.price, qty:1 }); }
  r.items = r.items_detail.reduce((s,i) => s+i.qty, 0);
  renderEditItems();
  toast('✓ ' + part.name + ' agregada', 'success');
}

function renderEditTotals() {
  const r  = proSearch_editing; if (!r) return;
  const dp = Math.min(100, Math.max(0, parseFloat(document.getElementById('edit-disc-parts').value) || 0));
  const dl = Math.min(100, Math.max(0, parseFloat(document.getElementById('edit-disc-labor').value) || 0));
  const partsTotal = (r.items_detail || []).reduce((s,i) => s + i.price * i.qty, 0);
  const labor      = r.laborTotal || 0;
  const grand      = (partsTotal - partsTotal*dp/100) + (labor - labor*dl/100);
  document.getElementById('edit-tot-grand').textContent = 'TOTAL: Q ' + grand.toFixed(2);
}

function saveProformaEdit() {
  const r = proSearch_editing; if (!r) return;
  const dp = Math.min(100, Math.max(0, parseFloat(document.getElementById('edit-disc-parts').value) || 0));
  const dl = Math.min(100, Math.max(0, parseFloat(document.getElementById('edit-disc-labor').value) || 0));
  const partsTotal = (r.items_detail || []).reduce((s,i) => s + i.price * i.qty, 0);
  const labor      = r.laborTotal || 0;
  const grand      = (partsTotal - partsTotal*dp/100) + (labor - labor*dl/100);

  r.partsTotal = partsTotal;
  r.discParts  = dp;
  r.discLabor  = dl;
  r.total      = grand;
  r.items      = (r.items_detail || []).reduce((s,i) => s+i.qty, 0);

  save('proLog', proLog);
  closeModal('pro-edit-modal');
  proSearch_editing = null;
  renderProformasPanel();
  toast('✓ Proforma actualizada', 'success');
}
