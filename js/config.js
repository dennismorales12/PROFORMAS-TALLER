// ═══════════════════════════════════════════════════
//  js/config.js — Configuración, empresa, EmailJS
// ═══════════════════════════════════════════════════

function saveCfg() {
  config.baseHrs       = parseFloat(document.getElementById('cfg-base-hrs').value)   || 1;
  config.basePricePerHr= parseFloat(document.getElementById('cfg-base-price').value) || 0;
  save('appConfig', config);
  renderTotals();
}

function saveCfgEmpresa() {
  if (!config.empresa) config.empresa = {};
  config.empresa.name      = document.getElementById('cfg-empresa-name').value;
  config.empresa.nit       = document.getElementById('cfg-empresa-nit').value;
  config.empresa.direccion = document.getElementById('cfg-empresa-dir').value;
  config.empresa.telefono  = document.getElementById('cfg-empresa-tel').value;
  save('appConfig', config);
}

function saveCfgEmail() {
  if (!config.emailjs) config.emailjs = {};
  config.emailjs.serviceId  = document.getElementById('cfg-ejs-service').value.trim();
  config.emailjs.templateId = document.getElementById('cfg-ejs-template').value.trim();
  config.emailjs.publicKey  = document.getElementById('cfg-ejs-pubkey').value.trim();
  save('appConfig', config);
}

function toggleLaborEnabled() {
  config.laborEnabled = !config.laborEnabled;
  save('appConfig', config);
  const sw = document.getElementById('labor-tgl');
  sw.classList.toggle('on', config.laborEnabled);
  document.getElementById('labor-tgl-lbl').textContent = config.laborEnabled
    ? 'Incluir en cotizaciones' : 'Excluida de cotizaciones';
  renderQuote();
}

function renderCfgPanel() {
  document.getElementById('cfg-base-hrs').value   = config.baseHrs    || 1;
  document.getElementById('cfg-base-price').value = config.basePricePerHr || 0;
  const sw = document.getElementById('labor-tgl');
  sw.classList.toggle('on', config.laborEnabled);
  document.getElementById('labor-tgl-lbl').textContent = config.laborEnabled
    ? 'Incluir en cotizaciones' : 'Excluida de cotizaciones';
  // Empresa
  const e = config.empresa || {};
  document.getElementById('cfg-empresa-name').value = e.name      || '';
  document.getElementById('cfg-empresa-nit').value  = e.nit       || '';
  document.getElementById('cfg-empresa-dir').value  = e.direccion || '';
  document.getElementById('cfg-empresa-tel').value  = e.telefono  || '';
  // EmailJS
  const ejs = config.emailjs || {};
  document.getElementById('cfg-ejs-service').value  = ejs.serviceId  || '';
  document.getElementById('cfg-ejs-template').value = ejs.templateId || '';
  document.getElementById('cfg-ejs-pubkey').value   = ejs.publicKey  || '';
  renderBrandLaborTable();
  renderCfgVehicles();
}

// ── Tabla M.O. por marca ──
function renderBrandLaborTable() {
  const tbody = document.getElementById('blt-tbody');
  if (!config.vehicles.length) {
    tbody.innerHTML = '<tr><td colspan="4" style="padding:12px;color:var(--muted);">Sin marcas registradas.</td></tr>';
    return;
  }
  tbody.innerHTML = config.vehicles.map((v, i) => {
    const mo = (Number(v.baseHrs) || 1) * (Number(v.pricePerHr) || 0);
    return `<tr>
      <td>${v.name}</td>
      <td><input class="blt-input" type="number" min="0" step="0.5" value="${v.baseHrs || 1}"
          onchange="updateBrandHrs(${i},this.value)" title="Horas base"></td>
      <td><input class="blt-input" type="number" min="0" step="0.01" value="${v.pricePerHr || 0}"
          onchange="updateBrandPrice(${i},this.value)" title="Precio por hora"></td>
      <td style="font-family:'DM Mono',monospace;color:var(--accent);">Q ${mo.toFixed(2)}</td>
    </tr>`;
  }).join('');
}
function updateBrandHrs  (i, val) { config.vehicles[i].baseHrs    = parseFloat(val) || 1; save('appConfig', config); renderBrandLaborTable(); }
function updateBrandPrice(i, val) { config.vehicles[i].pricePerHr = parseFloat(val) || 0; save('appConfig', config); renderBrandLaborTable(); }

// ── Lista de vehículos en Configuración ──
function renderCfgVehicles() {
  const el = document.getElementById('cfg-veh-list');
  if (!config.vehicles.length) {
    el.innerHTML = '<div style="color:var(--muted);font-size:12px;margin-bottom:8px;">Sin vehículos.</div>';
    return;
  }
  el.innerHTML = config.vehicles.map((v, i) =>
    `<div class="vli">
      <span>${v.name} <span style="color:var(--muted);font-size:10px;font-family:'DM Mono',monospace;">
        ${v.baseHrs}h · Q${v.pricePerHr}/hr</span></span>
      <button class="vl-del" onclick="deleteVeh(${i})">✕</button>
    </div>`
  ).join('');
}

function addVehFromCfg() {
  const name = document.getElementById('cfg-veh-name').value.trim();
  if (!name) return;
  if (config.vehicles.find(v => v.name.toLowerCase() === name.toLowerCase())) {
    toast('Ya existe esa marca', 'error'); return;
  }
  const baseHrs    = parseFloat(document.getElementById('cfg-veh-hrs').value)   || 1;
  const pricePerHr = parseFloat(document.getElementById('cfg-veh-price').value) || 0;
  config.vehicles.push({ name, baseHrs, pricePerHr });
  save('appConfig', config);
  ['cfg-veh-name','cfg-veh-hrs','cfg-veh-price'].forEach(id => document.getElementById(id).value = '');
  renderCfgVehicles();
  renderBrandLaborTable();
  toast('✓ Marca agregada', 'success');
}

function deleteVeh(i) {
  if (!confirm('¿Eliminar "' + config.vehicles[i].name + '"?')) return;
  if (selectedVeh && selectedVeh.name === config.vehicles[i].name) {
    selectedVeh = null; laborHrs = 1;
    document.getElementById('veh-text').textContent = 'Seleccionar…';
    document.getElementById('veh-btn').classList.remove('has-val');
  }
  config.vehicles.splice(i, 1);
  save('appConfig', config);
  renderCfgVehicles();
  renderBrandLaborTable();
  toast('Marca eliminada', 'success');
}

// ═══════════════════════════════════════════════════
//  MANTENEDOR DE ÍTEMS (en Configuración)
// ═══════════════════════════════════════════════════
function renderItemMaintainer() {
  const q    = (document.getElementById('item-maint-search')?.value || '').toLowerCase();
  const tipo = document.getElementById('item-maint-tipo')?.value || 'vh';
  const src  = tipo === 'moto' ? catalogMoto : catalogVH;
  const filtered = src.filter(p => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
  const tbody = document.getElementById('item-maint-tbody');
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="padding:20px;text-align:center;color:var(--muted);">Sin resultados</td></tr>';
    return;
  }
  tbody.innerHTML = filtered.map(p => `<tr>
    <td style="font-weight:600;">${p.name}</td>
    <td class="td-mono" style="font-size:11px;color:var(--muted);">${p.sku}</td>
    <td><span class="badge badge-acc">${p.cat}</span></td>
    <td><span class="badge" style="background:rgba(96,160,240,.15);color:#60a0f0;">${p.tipo==='moto'?'🏍 Moto':'🚗 Vehículo'}</span></td>
    <td class="td-mono" style="color:var(--accent);">Q ${Number(p.price).toFixed(2)}</td>
    <td>
      <button class="btn-status" onclick="openEditPart(${p.id})">✏ Editar</button>
      <button class="btn-status" style="border-color:var(--danger);color:var(--danger);margin-left:4px;" onclick="deletePartFromMaint(${p.id},'${p.tipo||tipo}')">✕</button>
    </td>
  </tr>`).join('');
}

function deletePartFromMaint(id) {
  const p = catalog.find(x => x.id === id); if (!p) return;
  if (!confirm(`¿Eliminar permanentemente "${p.name}" del catálogo?`)) return;
  catalog = catalog.filter(x => x.id !== id);
  delete inventory[id];
  save('catalog', catalog); save('inventory', inventory);
  renderItemMaintainer();
  renderParts();
  toast('Ítem eliminado del catálogo', 'success');
}
