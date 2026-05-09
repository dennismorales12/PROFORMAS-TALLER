// ═══════════════════════════════════════════════════
//  js/email.js — Popup PDF, historial, correo EmailJS
// ═══════════════════════════════════════════════════

let _currentPopupDoc  = null;
let _currentPopupMeta = null;

// ── Popup de preview al generar PDF ──
function showPdfPopup(meta) {
  _currentPopupMeta = meta;
  _currentPopupDoc  = meta.doc;

  document.getElementById('pdf-popup-title').textContent = '📄 ' + meta.num + ' — ' + meta.clienteNombre;

  let itemsRows = meta.items.map(i => `<tr>
    <td>${i.name}</td><td>${i.sku}</td>
    <td style="text-align:center">${i.qty}</td>
    <td style="text-align:right">Q ${Number(i.price).toFixed(2)}</td>
    <td style="text-align:right;color:var(--accent);font-weight:700;">Q ${(i.price * i.qty).toFixed(2)}</td>
  </tr>`).join('');
  if (config.laborEnabled && meta.labor > 0) {
    itemsRows += `<tr>
      <td>Mano de Obra (${meta.vehiculo} · ${meta.laborHrs}h × Q${meta.phr.toFixed(0)}/hr)</td>
      <td>M.O.</td><td style="text-align:center">1</td>
      <td style="text-align:right">Q ${meta.labor.toFixed(2)}</td>
      <td style="text-align:right;color:var(--accent);font-weight:700;">Q ${meta.labor.toFixed(2)}</td>
    </tr>`;
  }

  document.getElementById('pdf-popup-body').innerHTML = `
    <div style="background:var(--bg);border-radius:8px;padding:16px;margin-bottom:12px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
        <div><span style="color:var(--muted);font-size:11px;">Cliente</span><div style="font-weight:700;">${meta.clienteNombre}</div></div>
        <div><span style="color:var(--muted);font-size:11px;">N° Proforma · Fecha</span>
          <div style="font-family:'DM Mono',monospace;color:var(--accent);">${meta.num} · ${meta.fecha}</div></div>
        <div><span style="color:var(--muted);font-size:11px;">Vehículo</span><div>${meta.vehiculo}</div></div>
        <div><span style="color:var(--muted);font-size:11px;">Mano de Obra</span>
          <div>${meta.laborHrs}h × Q${meta.phr.toFixed(0)}/hr = <b style="color:var(--accent);">Q${meta.labor.toFixed(2)}</b></div></div>
      </div>
      <table class="fac-table" style="margin-bottom:12px;">
        <thead><tr><th>Pieza</th><th>SKU</th><th style="text-align:center">Cant.</th>
          <th style="text-align:right">P.Unit.</th><th style="text-align:right">Subtotal</th></tr></thead>
        <tbody>${itemsRows}</tbody>
      </table>
      <div style="text-align:right;border-top:1px solid var(--border);padding-top:10px;">
        <div style="font-size:12px;color:var(--muted);">Subtotal repuestos: Q ${meta.partsTotal.toFixed(2)}</div>
        ${meta.dp > 0 ? `<div style="font-size:12px;color:var(--success);">Desc. rep. (${meta.dp}%): - Q ${(meta.partsTotal*meta.dp/100).toFixed(2)}</div>` : ''}
        ${meta.dl > 0 ? `<div style="font-size:12px;color:var(--success);">Desc. M.O. (${meta.dl}%): - Q ${(meta.labor*meta.dl/100).toFixed(2)}</div>` : ''}
        <div style="font-size:18px;font-weight:800;color:var(--accent);font-family:'DM Mono',monospace;margin-top:6px;">TOTAL: Q ${meta.grand.toFixed(2)}</div>
      </div>
      ${meta.notas ? `<div style="margin-top:10px;padding:10px;background:var(--surface2);border-radius:6px;font-size:11px;color:var(--muted);">📝 ${meta.notas}</div>` : ''}
    </div>`;

  document.getElementById('pdf-popup-download-btn').onclick = () => {
    _currentPopupDoc.save(meta.num + '_' + meta.clienteNombre.replace(/\s+/g,'_') + '.pdf');
  };
  document.getElementById('pdf-popup-email-btn').onclick = () =>
    openEmailModal(meta.clientId, meta.num, meta.clienteNombre);

  document.getElementById('pdf-popup-overlay').classList.add('open');
}

function closePdfPopup() {
  document.getElementById('pdf-popup-overlay').classList.remove('open');
}

// ── Historial de PDFs ──
function openPdfHistModal() {
  const hist = load('pdfHistory', []);
  const body = document.getElementById('pdf-hist-body');
  if (!hist.length) {
    body.innerHTML = '<div style="color:var(--muted);text-align:center;padding:20px;">Sin PDFs generados aún.</div>';
  } else {
    body.innerHTML = hist.map((h, i) => `
      <div class="pdf-hist-item">
        <div class="pdf-hist-info">
          <div class="pdf-hist-num">${h.num}
            <span class="pdf-hist-badge ${h.type === 'factura' ? 'phb-factura':'phb-proforma'}">
              ${h.type === 'factura' ? 'Factura':'Proforma'}
            </span>
          </div>
          <div class="pdf-hist-meta">${h.clientName} · ${h.fecha} · <b style="color:var(--accent);">Q ${Number(h.total).toFixed(2)}</b></div>
        </div>
        <button class="btn-status" onclick="regenPDF(${i})">🔄 Re-generar</button>
      </div>`).join('');
  }
  openModal('pdf-hist-modal');
}

function regenPDF(idx) {
  const hist = load('pdfHistory', []);
  const h    = hist[idx]; if (!h) return;
  const r    = proLog.find(p => p.id === h.proId);
  if (!r) { toast('Proforma no encontrada en el log', 'error'); return; }
  const c = clients.find(x => x.id === r.clientId);
  _regenProformaPDF(r, c);
  toast('PDF re-generado', 'success');
}

// ── Correo con EmailJS ──
function openEmailModal(clientId, docNum, clientName) {
  const p = clientProfiles[clientId] || {};
  document.getElementById('email-to').value      = p.correo || '';
  document.getElementById('email-subject').value = `${docNum} — Cotización de ${config.empresa?.name || 'Taller Automotriz'}`;
  document.getElementById('email-body').value    =
    `Estimado/a ${clientName},\n\nAdjuntamos su proforma ${docNum}.\n\nQuedamos a sus órdenes.\n\n${config.empresa?.name || 'Taller Automotriz'}`;
  document.getElementById('email-modal').dataset.clientId = clientId;
  document.getElementById('email-modal').dataset.docNum   = docNum;
  closeModal('pdf-hist-modal');
  closePdfPopup();
  openModal('email-modal');
}

async function sendEmail() {
  const ejs = config.emailjs || {};
  if (!ejs.serviceId || !ejs.templateId || !ejs.publicKey) {
    toast('Configura EmailJS primero en ⚙ Configuración', 'error'); return;
  }
  const to      = document.getElementById('email-to').value.trim();
  const subject = document.getElementById('email-subject').value.trim();
  const body    = document.getElementById('email-body').value.trim();
  if (!to) { toast('Escribe el correo destinatario', 'error'); return; }
  toast('Enviando correo…', 'success');
  try {
    emailjs.init(ejs.publicKey);
    await emailjs.send(ejs.serviceId, ejs.templateId, {
      to_email:  to,
      subject:   subject,
      message:   body,
      from_name: config.empresa?.name || 'ProformasTaller',
    });
    closeModal('email-modal');
    toast('✓ Correo enviado a ' + to, 'success');
  } catch(err) {
    toast('Error: ' + (err.text || err.message || 'revisa tus claves EmailJS'), 'error');
  }
}
