// ═══════════════════════════════════════════════════
//  js/clients.js — Clientes, autocomplete, log, ficha
// ═══════════════════════════════════════════════════

// ── Helpers de clientes ──
function genClientId() {
  const max = clients.reduce((m, c) => Math.max(m, parseInt(c.id.replace('CLI-', '')) || 0), 0);
  return 'CLI-' + String(max + 1).padStart(4, '0');
}
function findOrCreateClient(name) {
  const n = name.trim(); if (!n) return null;
  let c = clients.find(x => x.name.toLowerCase() === n.toLowerCase());
  if (!c) { c = { id:genClientId(), name:n, nextProforma:1 }; clients.push(c); save('clients', clients); }
  return c;
}
function clientProformaCount(cid) { return proLog.filter(p => p.clientId === cid).length; }
function proformaNumLabel(cid) {
  const c = clients.find(x => x.id === cid);
  return c ? 'PRO-' + String(c.nextProforma).padStart(4, '0') : '—';
}
function incrementClientProforma(cid) {
  const c = clients.find(x => x.id === cid);
  if (c) { c.nextProforma++; save('clients', clients); }
}

// ── Eliminar cliente (solo Admin) ──
function deleteClient(cid) {
  if (!currentUser || currentUser.role !== 'admin') { toast('Solo el Admin puede eliminar clientes', 'error'); return; }
  const c = clients.find(x => x.id === cid); if (!c) return;
  const cnt = clientProformaCount(cid);
  const msg = cnt > 0
    ? `¿Eliminar a "${c.name}"? Tiene ${cnt} proforma${cnt!==1?'s':''} registradas. Esta acción no se puede deshacer.`
    : `¿Eliminar al cliente "${c.name}"?`;
  if (!confirm(msg)) return;
  clients = clients.filter(x => x.id !== cid);
  save('clients', clients);
  delete clientProfiles[cid];
  save('clientProfiles', clientProfiles);
  if (selLogCid === cid) {
    selLogCid = null;
    document.getElementById('client-profile-wrap').innerHTML = '';
    document.getElementById('log-detail-wrap').innerHTML     = '';
  }
  renderLog();
  toast('✓ Cliente eliminado', 'success');
}

// ── Autocomplete de cliente ──
function onClienteInput() {
  const val = document.getElementById('meta-cliente').value.trim();
  selectedClientId = null;
  document.getElementById('meta-num').value = '—';
  renderSuggestions(val);
}
function renderSuggestions(val) {
  const wrap = document.getElementById('client-sug');
  if (!val) { wrap.innerHTML = ''; return; }
  const matches = clients.filter(c => c.name.toLowerCase().includes(val.toLowerCase())).slice(0, 5);
  let html = '<div class="sug-box">';
  matches.forEach(c => {
    const cnt = clientProformaCount(c.id);
    html += `<div class="sug-item" data-cid="${c.id}">
      <span>${c.name} <span style="color:var(--muted);font-size:10px;">${c.id}</span></span>
      <span class="badge badge-acc">${cnt} pro</span>
    </div>`;
  });
  const exact = clients.find(c => c.name.toLowerCase() === val.toLowerCase());
  if (!exact) html += `<div class="sug-new" id="sug-new-btn">✚ Nuevo cliente: "${val}"</div>`;
  html += '</div>';
  wrap.innerHTML = html;
  wrap.querySelectorAll('.sug-item').forEach(el => el.addEventListener('click', () => selectClient(el.dataset.cid)));
  const nb = wrap.querySelector('#sug-new-btn');
  if (nb) nb.addEventListener('click', selectNewClient);
}
function selectClient(id) {
  const c = clients.find(x => x.id === id); if (!c) return;
  selectedClientId = id;
  document.getElementById('meta-cliente').value = c.name;
  document.getElementById('meta-num').value      = proformaNumLabel(id);
  document.getElementById('client-sug').innerHTML = '';
}
function selectNewClient() {
  const name = document.getElementById('meta-cliente').value.trim(); if (!name) return;
  const c = findOrCreateClient(name); selectClient(c.id);
}

// ── Ficha de cliente ──
function openClientModal(cid) {
  const c = clients.find(x => x.id === cid); if (!c) return;
  const p = clientProfiles[cid] || {};
  document.getElementById('cm-id').value        = c.id;
  document.getElementById('cm-nit').value       = p.nit       || '';
  document.getElementById('cm-nombres').value   = p.nombres   || '';
  document.getElementById('cm-apellidos').value = p.apellidos || '';
  document.getElementById('cm-telefono').value  = p.telefono  || '';
  document.getElementById('cm-correo').value    = p.correo    || '';
  document.getElementById('cm-direccion').value = p.direccion || '';
  // Chasis: lista separada por coma
  document.getElementById('cm-chasis').value    = (p.chassis || []).join(', ');
  openModal('client-modal');
  document.getElementById('client-modal').dataset.cid = cid;
}
function saveClientProfile() {
  const cid     = document.getElementById('client-modal').dataset.cid; if (!cid) return;
  const nit     = document.getElementById('cm-nit').value.trim();
  const nombres = document.getElementById('cm-nombres').value.trim();
  const apells  = document.getElementById('cm-apellidos').value.trim();

  // Validar que NIT no esté vacío
  if (!nombres || !apells) { toast('Nombre y apellido son obligatorios', 'error'); return; }

  // Validar NIT único (si se ingresó)
  if (nit) {
    const duplicate = Object.entries(clientProfiles).find(([id, p]) =>
      id !== cid && p.nit && p.nit === nit
    );
    if (duplicate) {
      const dupClient = clients.find(x => x.id === duplicate[0]);
      toast(`NIT ${nit} ya está registrado para: ${dupClient?.name || duplicate[0]}`, 'error');
      return;
    }
  }

  clientProfiles[cid] = {
    nit,
    nombres,
    apellidos: apells,
    telefono:  document.getElementById('cm-telefono').value.trim(),
    correo:    document.getElementById('cm-correo').value.trim(),
    direccion: document.getElementById('cm-direccion').value.trim(),
    chassis:   document.getElementById('cm-chasis').value
                 .split(',').map(s=>s.trim()).filter(Boolean)
  };
  save('clientProfiles', clientProfiles);
  closeModal('client-modal');
  toast('✓ Ficha guardada', 'success');
  renderClientProfile(cid);
}
function renderClientProfile(cid) {
  const c   = clients.find(x => x.id === cid); if (!c) return;
  const p   = clientProfiles[cid] || {};
  const ini = c.name.split(' ').map(w => w[0] || '').slice(0, 2).join('').toUpperCase();
  document.getElementById('client-profile-wrap').innerHTML = `
    <div class="client-profile">
      <div class="cp-header">
        <div class="cp-avatar">${ini}</div>
        <div>
          <div class="cp-title">${p.nombres || ''} ${p.apellidos || c.name}</div>
          <div class="cp-id-badge">${c.id}</div>
        </div>
        <button class="btn-gen" style="margin-left:auto;padding:8px 16px;font-size:12px;" onclick="openClientModal('${cid}')">✏️ Editar ficha</button>
        ${currentUser?.role === 'admin' ? `<button class="btn-gen" style="margin-left:8px;padding:8px 16px;font-size:12px;background:var(--danger);color:#fff;" onclick="deleteClient('${cid}')">🗑 Eliminar</button>` : ''}
      </div>
      <div class="cp-fields" style="grid-template-columns:repeat(3,1fr);gap:12px;">
        <div class="cp-field"><label>NIT</label><input readonly value="${p.nit || 'Sin NIT'}"></div>
        <div class="cp-field"><label>Teléfono</label><input readonly value="${p.telefono || '—'}"></div>
        <div class="cp-field"><label>Correo</label><input readonly value="${p.correo || '—'}"></div>
        <div class="cp-field" style="grid-column:1/-1"><label>Dirección</label><input readonly value="${p.direccion || '—'}"></div>
        <div class="cp-field" style="grid-column:1/-1">
          <label>Chasis registrados</label>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
            ${(p.chassis||[]).length
              ? (p.chassis||[]).map(ch=>`<span class="badge badge-acc" style="font-size:12px;padding:4px 10px;font-family:'DM Mono',monospace;">${ch}</span>`).join('')
              : '<span style="color:var(--muted);font-size:12px;">Sin chasis registrados</span>'}
          </div>
        </div>
      </div>
    </div>`;
}

// ── Log de clientes ──
let selLogCid = null;

function renderLog() {
  const q    = (document.getElementById('log-search').value || '').toLowerCase();
  const grid = document.getElementById('clients-grid');
  const filtered = clients.filter(c => {
    if (!q) return true;
    const p = clientProfiles[c.id] || {};
    const chassisMatch = (p.chassis||[]).some(ch => ch.toLowerCase().includes(q));
    return c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || chassisMatch;
  });
  if (!filtered.length) {
    grid.innerHTML = '<div style="color:var(--muted);font-size:13px;grid-column:1/-1;padding:14px 0;">Sin clientes aún.</div>';
    document.getElementById('client-profile-wrap').innerHTML = '';
    document.getElementById('log-detail-wrap').innerHTML     = '';
    return;
  }
  grid.innerHTML = filtered.map(c => {
    const cnt   = clientProformaCount(c.id);
    const total = proLog.filter(p => p.clientId === c.id).reduce((s, p) => s + p.total, 0);
    const ini   = c.name.split(' ').map(w => w[0] || '').slice(0, 2).join('').toUpperCase();
    const p     = clientProfiles[c.id] || {};
    const displayName = p.nombres ? `${p.nombres} ${p.apellidos || ''}`.trim() : c.name;
    return `<div class="client-card ${selLogCid === c.id ? 'sel':''}" onclick="selLogClient('${c.id}')">
      <div class="cc-top">
        <div class="cc-av">${ini}</div>
        <div>
          <div class="cc-name">${displayName}</div>
          <div class="cc-id">${c.id}${p.nit ? ' · NIT: ' + p.nit : ''}</div>
        </div>
      </div>
      <div class="cc-stats">
        <div><div class="cc-sv">${cnt}</div><div class="cc-sl">Proformas</div></div>
        <div><div class="cc-sv" style="font-size:12px;">Q ${total.toFixed(2)}</div><div class="cc-sl">Total acum.</div></div>
        <div><div class="cc-sv" style="font-size:12px;color:var(--success);">PRO-${String(c.nextProforma).padStart(4,'0')}</div><div class="cc-sl">Próxima</div></div>
      </div>
    </div>`;
  }).join('');
  if (selLogCid) { renderClientProfile(selLogCid); renderLogDetail(selLogCid); }
}

function selLogClient(id) {
  selLogCid = id; renderLog();
  setTimeout(() => {
    const el = document.getElementById('client-profile-wrap');
    if (el) el.scrollIntoView({ behavior:'smooth', block:'start' });
  }, 100);
}

// ── Detalle de proformas del cliente ──
function statusBadge(status) {
  const s = PRO_STATES[status] || PRO_STATES['pendiente'];
  return `<span class="pro-status" style="background:rgba(0,0,0,.15);color:${s.color};">${s.label}</span>`;
}

function renderLogDetail(cid) {
  const c    = clients.find(x => x.id === cid); if (!c) return;
  const rows = proLog.filter(p => p.clientId === cid).sort((a, b) => b.proformaNum - a.proformaNum);
  let html = `<div class="log-detail">
    <div class="log-dh">
      <div>
        <div style="font-size:14px;font-weight:700;">📋 Proformas de ${c.name}</div>
        <div style="font-size:11px;color:var(--muted);">${c.id} · ${rows.length} proforma${rows.length !== 1 ? 's':''}</div>
      </div>
      <span class="badge badge-ok">${rows.length} registros</span>
    </div>`;
  if (!rows.length) {
    html += '<div style="padding:28px;text-align:center;color:var(--muted);">Sin proformas aún.</div>';
  } else {
    html += `<table><thead><tr>
      <th>N° Proforma</th><th>Fecha</th><th>Vehículo</th><th>Chasis</th><th>Total</th><th>Estado</th><th>Acciones</th>
    </tr></thead><tbody>`;
    rows.forEach(r => {
      const st = r.status || 'pendiente';
      const stInf = PRO_STATES[st] || PRO_STATES['pendiente'];
      const canFacturar = st === 'completada' && !r.facturaNum;
      const alreadyFac  = st === 'facturada';
      // Avanzar estado: vendedor/jefe/admin pueden mover
      const canAdvance = st !== 'facturada';
      const advBtn = canAdvance
        ? `<button class="btn-status" onclick="advanceProStatus(${r.id})">→ Avanzar</button>` : '';
      const facBtn = canFacturar
        ? `<button class="btn-factura" onclick="openFacturaModal(${r.id})">🧾 Facturar</button>` : '';
      const facLabel = alreadyFac
        ? `<span class="badge" style="background:rgba(96,160,240,.15);color:#60a0f0;cursor:pointer;" onclick="verFactura(${r.id})">FAC-${String(r.facturaNum||0).padStart(6,'0')} 👁</span>` : '';
      html += `<tr>
        <td style="font-family:'DM Mono',monospace;color:var(--accent);font-weight:700;">PRO-${String(r.proformaNum).padStart(4,'0')}</td>
        <td style="font-family:'DM Mono',monospace;color:var(--muted);font-size:11px;">${r.fecha}</td>
        <td style="font-size:11px;">${r.vehiculo||'—'}</td>
        <td style="font-family:'DM Mono',monospace;font-size:11px;color:var(--accent);">${r.chasis||'—'}</td>
        <td style="font-family:'DM Mono',monospace;font-weight:700;">Q ${r.total.toFixed(2)}</td>
        <td><span class="pro-status" style="background:rgba(0,0,0,.15);color:${stInf.color};">${stInf.label}</span></td>
        <td style="display:flex;gap:6px;flex-wrap:wrap;">${advBtn}${facBtn}${facLabel}</td>
      </tr>`;
    });
    html += '</tbody></table>';
  }
  html += '</div>';
  document.getElementById('log-detail-wrap').innerHTML = html;
}

// ── Avanzar estado simple ──
function advanceProStatus(proId) {
  const r = proLog.find(p => p.id === proId); if (!r) return;
  const flow = ['pendiente','aceptada','en_proceso','completada','entrega_vehiculo'];
  const idx  = flow.indexOf(r.status || 'pendiente');
  if (idx < 0 || idx >= flow.length - 1) { toast('No se puede avanzar más este estado','error'); return; }
  // Al completar: bajar stock
  if (flow[idx+1] === 'completada' && !r.stockDescontado) {
    (r.items_detail||[]).forEach(it => {
      const part = catalog.find(p => p.sku === it.sku);
      if (part) {
        const inv = inventory[part.id] || { qty:0, min:2 };
        inv.qty = Math.max(0, inv.qty - it.qty);
        inventory[part.id] = inv;
      }
    });
    save('inventory', inventory);
    r.stockDescontado = true;
    renderParts();
  }
  r.status = flow[idx+1];
  save('proLog', proLog);
  const stInf = PRO_STATES[r.status] || PRO_STATES['pendiente'];
  toast(`Estado → ${stInf.label}`, 'success');
  renderLogDetail(r.clientId);
  if (document.getElementById('panel-pros')?.classList.contains('active')) renderProformasPanel();
}

// ── Autocomplete de chasis en proforma ──
function onChasisInput() {
  const val = document.getElementById('meta-chasis').value.trim();
  const wrap = document.getElementById('chasis-sug');
  if (!val) { wrap.innerHTML = ''; return; }

  // Buscar en todos los perfiles qué cliente tiene ese chasis
  const matches = [];
  Object.entries(clientProfiles).forEach(([cid, p]) => {
    (p.chassis || []).forEach(ch => {
      if (ch.toLowerCase().includes(val.toLowerCase())) {
        const c = clients.find(x => x.id === cid);
        matches.push({ chassis:ch, clientId:cid, clientName: c ? c.name : cid, p });
      }
    });
  });

  if (!matches.length) { wrap.innerHTML = ''; return; }

  wrap.innerHTML = '<div class="sug-box">' +
    matches.slice(0,6).map(m =>
      `<div class="sug-item" data-chassis="${m.chassis}" data-cid="${m.clientId}">
        <span style="font-family:'DM Mono',monospace;color:var(--accent);">${m.chassis}</span>
        <span style="font-size:11px;color:var(--muted);">→ ${m.clientName}</span>
      </div>`
    ).join('') + '</div>';

  wrap.querySelectorAll('.sug-item').forEach(el => {
    el.addEventListener('click', () => {
      document.getElementById('meta-chasis').value = el.dataset.chassis;
      wrap.innerHTML = '';
      // Auto-seleccionar el cliente asociado
      const cid = el.dataset.cid;
      if (cid && !selectedClientId) {
        selectClient(cid);
        toast('✓ Cliente autocompletado desde el chasis', 'success');
      }
    });
  });
}
