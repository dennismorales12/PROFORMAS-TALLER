// ═══════════════════════════════════════════════════
//  js/quote.js — Cotización, totales, descuentos
//  Versión sin control de stock para proformas
// ═══════════════════════════════════════════════════

function addToQuote(id) {
  if (!tipoProforma) {
    showTipoSelector();
    return;
  }

  const part = getCatalog().find(p => p.id === id);
  if (!part) return;

  const ex = quote.find(q => q.partId === id);

  if (ex) {
    ex.qty++;
  } else {
    quote.push({
      partId: id,
      name: part.name,
      sku: part.sku,
      price: part.price,
      cat: part.cat,
      qty: 1
    });
  }

  renderQuote();
  toast('✓ ' + part.name + ' agregada', 'success');
}

function changeQty(partId, delta) {
  const item = quote.find(q => q.partId === partId);
  if (!item) return;

  const newQty = item.qty + delta;
  item.qty = Math.max(1, newQty);

  renderQuote();
}

// NOTA: removeItem solo elimina el ítem de la cotización actual (array quote[]).
// NO elimina la pieza del catálogo. Para eso está deletePartFromMaint() en config.js.
function removeItem(partId) {
  quote = quote.filter(q => q.partId !== partId);
  renderQuote();
}

function changeHrs(delta) {
  laborHrs = Math.max(0.5, Math.round((laborHrs + delta) * 2) / 2);
  renderQuote();
}

function setHrs(v) {
  laborHrs = Math.max(0.5, parseFloat(v) || 1);
  renderQuote();
}

function renderQuote() {
  const tbody = document.getElementById('quote-tbody');
  const labor = getLaborPrice();
  let rows = '';

  if (!quote.length && !config.laborEnabled) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-table">🔧 Agrega piezas desde el catálogo</td></tr>';
    renderTotals();
    return;
  }

  if (quote.length) {
    rows += `<tr class="sec-row"><td colspan="8">🔩 REPUESTOS / ÍTEMS</td></tr>`;
    rows += quote.map(item => {
      return `<tr>
        <td><b>${item.name}</b></td>
        <td class="td-mono" style="font-size:10px;color:var(--muted);">${item.sku}</td>
        <td class="td-mut">${item.cat}</td>
        <td>—</td>
        <td>
          <div class="qty-ctrl">
            <button class="qty-btn" onclick="changeQty(${item.partId},-1)">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${item.partId},1)">+</button>
          </div>
        </td>
        <td class="td-mono">Q${Number(item.price).toFixed(2)}</td>
        <td class="td-acc">Q${(item.price * item.qty).toFixed(2)}</td>
        <td><button class="rm-btn" onclick="removeItem(${item.partId})">✕</button></td>
      </tr>`;
    }).join('');
  }

  if (config.laborEnabled) {
    const vName = selectedVeh ? selectedVeh.name : 'Base';
    const phr = selectedVeh ? Number(selectedVeh.pricePerHr) : Number(config.basePricePerHr) || 0;

    rows += `<tr class="sec-row"><td colspan="8">🔧 MANO DE OBRA — ${vName}</td></tr>`;
    rows += `<tr>
      <td><b>Mano de Obra</b> <span style="font-size:10px;color:var(--muted);">(${vName})</span></td>
      <td class="td-mono" style="font-size:10px;color:var(--muted);">M.O.</td>
      <td class="td-mut">Servicio</td>
      <td>—</td>
      <td>
        <div class="qty-ctrl" title="Horas de trabajo">
          <button class="qty-btn" onclick="changeHrs(-0.5)">−</button>
          <input class="labor-hrs-input" type="number" id="labor-hrs-inp"
            value="${laborHrs}" min="0.5" step="0.5" onchange="setHrs(this.value)">
          <span style="font-size:10px;color:var(--muted);">hrs</span>
          <button class="qty-btn" onclick="changeHrs(0.5)">+</button>
        </div>
      </td>
      <td class="td-mono" style="color:var(--accent);">Q${phr.toFixed(2)}/hr</td>
      <td class="td-acc">Q${labor.toFixed(2)}</td>
      <td></td>
    </tr>`;
  }

  tbody.innerHTML = rows || '<tr><td colspan="8" class="empty-table"> Agrega piezas desde el catálogo</td></tr>';
  renderTotals();
}

function renderTotals() {
  const dp = Math.min(100, Math.max(0, parseFloat(document.getElementById('disc-parts').value) || 0));
  const dl = Math.min(100, Math.max(0, parseFloat(document.getElementById('disc-labor').value) || 0));

  const partsTotal = quote.reduce((s, i) => s + i.price * i.qty, 0);
  const partsDa = partsTotal * dp / 100;
  const labor = getLaborPrice();
  const laborDa = labor * dl / 100;
  const grand = (partsTotal - partsDa) + (labor - laborDa);

  document.getElementById('tot-parts').textContent = 'Q ' + partsTotal.toFixed(2);
  document.getElementById('tot-dp').textContent = '- Q ' + partsDa.toFixed(2);
  document.getElementById('lbl-dp').textContent = 'Desc. repuestos (' + dp + '%)';
  document.getElementById('tot-labor').textContent = 'Q ' + labor.toFixed(2);
  document.getElementById('tot-dl').textContent = '- Q ' + laborDa.toFixed(2);
  document.getElementById('lbl-dl').textContent = 'Desc. M.O. (' + dl + '%)';
  document.getElementById('tot-grand').textContent = 'Q ' + grand.toFixed(2);

  const show = config.laborEnabled;
  document.getElementById('row-labor').style.display = show ? 'flex' : 'none';
  document.getElementById('row-dlabor').style.display = show ? 'flex' : 'none';
}

function clearQuote() {
  if (!quote.length) {
    toast('No hay ítems', 'error');
    return;
  }

  if (!confirm('¿Limpiar ítems de la cotización?')) return;

  quote = [];
  document.getElementById('disc-parts').value = 0;
  document.getElementById('disc-labor').value = 0;

  renderQuote();
  toast('Cotización limpiada', 'success');
}