// ═══════════════════════════════════════════════════
//  js/vehicles.js — Selector de vehículo y M.O.
// ═══════════════════════════════════════════════════

function renderVehList() {
  const q    = (document.getElementById('veh-search').value || '').toLowerCase();
  const list = document.getElementById('veh-list');
  const filtered = config.vehicles
    .map((v, i) => ({ v, i }))
    .filter(({ v }) => !q || v.name.toLowerCase().includes(q));
  if (!filtered.length) {
    list.innerHTML = '<div style="padding:10px 13px;color:var(--muted);font-size:12px;">Sin resultados</div>';
    return;
  }
  list.innerHTML = filtered.map(({ v, i }) => {
    const mo = (v.baseHrs || 1) * (v.pricePerHr || 0);
    return `<div class="veh-item" data-vidx="${i}">
      <span>${v.name}</span>
      <span class="veh-mo">${v.baseHrs}h × Q${v.pricePerHr} = Q${mo.toFixed(0)}</span>
    </div>`;
  }).join('');
  // Asignar eventos sin onclick inline (evita bug con strings complejos)
  list.querySelectorAll('.veh-item').forEach(el => {
    el.addEventListener('click', () => selectVeh(parseInt(el.dataset.vidx)));
  });
}

function toggleVehDrop() {
  vehDropOpen = !vehDropOpen;
  document.getElementById('veh-drop').classList.toggle('open', vehDropOpen);
  if (vehDropOpen) {
    renderVehList();
    setTimeout(() => document.getElementById('veh-search').focus(), 40);
  }
}

function selectVeh(idx) {
  const v = config.vehicles[idx];
  if (!v) return;
  selectedVeh = v;
  laborHrs    = v.baseHrs || 1;
  document.getElementById('veh-text').textContent = v.name;
  document.getElementById('veh-btn').classList.add('has-val');
  document.getElementById('veh-drop').classList.remove('open');
  vehDropOpen = false;
  document.getElementById('veh-search').value = '';
  renderQuote();
}

function getLaborPrice() {
  if (!config.laborEnabled) return 0;
  if (selectedVeh) return Number(selectedVeh.pricePerHr || 0) * laborHrs;
  return (Number(config.basePricePerHr) || 0) * (Number(config.baseHrs) || 1);
}

// Cerrar dropdowns al clic fuera
document.addEventListener('click', e => {
  if (!e.target.closest('#veh-wrap')) {
    const dd = document.getElementById('veh-drop');
    if (dd) { dd.classList.remove('open'); vehDropOpen = false; }
  }
  if (!e.target.closest('#meta-cliente') && !e.target.closest('#client-sug')) {
    const cs = document.getElementById('client-sug');
    if (cs) cs.innerHTML = '';
  }
});
