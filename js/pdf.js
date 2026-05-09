// ═══════════════════════════════════════════════════
//  js/pdf.js — Generación de PDF (proforma + factura)
// ═══════════════════════════════════════════════════

function generatePDF() {
  if (!quote.length && !config.laborEnabled) {
    toast('Agrega al menos una pieza', 'error');
    return;
  }

  const clienteNombre = document.getElementById('meta-cliente').value.trim();
  if (!clienteNombre) {
    toast('Escribe el nombre del cliente primero', 'error');
    return;
  }

  let c = selectedClientId ? clients.find(x => x.id === selectedClientId) : null;
  if (!c) {
    c = findOrCreateClient(clienteNombre);
    selectedClientId = c.id;
  }

  const empresa = config.empresa || {};
  const empresaNombre = empresa.name || 'Taller Automotriz';
  const empresaNit = empresa.nit || '—';
  const empresaDir = empresa.direccion || '—';
  const empresaTel = empresa.telefono || '—';

  const perfilCliente = clientProfiles[c.id] || {};
  const clienteNit = perfilCliente.nit || 'CF';
  const clienteDir = perfilCliente.direccion || '—';
  const clienteTel = perfilCliente.telefono || '—';

  const proNum = c.nextProforma;
  const numLabel = 'PRO-' + String(proNum).padStart(4, '0');
  const vLabel = selectedVeh ? selectedVeh.name : '—';
  const chasis = (document.getElementById('meta-chasis')?.value || '').trim();
  const fecha = document.getElementById('meta-fecha').value || new Date().toLocaleDateString('es-GT');
  const notas = document.getElementById('meta-notas').value || '';

  const dp = Math.min(100, Math.max(0, parseFloat(document.getElementById('disc-parts').value) || 0));
  const dl = Math.min(100, Math.max(0, parseFloat(document.getElementById('disc-labor').value) || 0));

  const phr = selectedVeh ? Number(selectedVeh.pricePerHr) : Number(config.basePricePerHr) || 0;
  const partsTotal = quote.reduce((s, i) => s + i.price * i.qty, 0);
  const partsDa = partsTotal * dp / 100;
  const labor = getLaborPrice();
  const laborDa = labor * dl / 100;
  const grand = (partsTotal - partsDa) + (labor - laborDa);

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const W = 215.9;
  const H = doc.internal.pageSize.getHeight();

  // Paleta
  const C_BG = [13, 15, 20];
  const C_PANEL = [22, 25, 34];
  const C_PANEL_2 = [30, 35, 48];
  const C_BORDER = [42, 48, 69];
  const C_ACCENT = [240, 192, 64];
  const C_TEXT = [232, 234, 240];
  const C_MUTED = [107, 116, 144];
  const C_OK = [62, 207, 142];

  // Fondo superior
  doc.setFillColor(...C_BG);
  doc.rect(0, 0, W, 36, 'F');

  // Marca / empresa
  doc.setTextColor(...C_ACCENT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(empresaNombre, 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C_TEXT);
  doc.text(`NIT: ${empresaNit}`, 14, 22);
  doc.text(`Dirección: ${empresaDir}`, 14, 26);
  doc.text(`Teléfono: ${empresaTel}`, 14, 30);

  // Caja documento
  doc.setFillColor(...C_PANEL_2);
  doc.roundedRect(W - 74, 9, 60, 20, 3, 3, 'F');
  doc.setDrawColor(...C_BORDER);
  doc.roundedRect(W - 74, 9, 60, 20, 3, 3, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C_ACCENT);
  doc.text(numLabel, W - 44, 17, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C_TEXT);
  doc.text('PROFORMA', W - 44, 23, { align: 'center' });

  // Título
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...C_TEXT);
  doc.text('Cotización de taller', 14, 46);

  // Bloques cliente / documento
  doc.setFillColor(...C_PANEL);
  doc.roundedRect(14, 52, 92, 33, 3, 3, 'F');
  doc.roundedRect(110, 52, 92, 33, 3, 3, 'F');
  doc.setDrawColor(...C_BORDER);
  doc.roundedRect(14, 52, 92, 33, 3, 3, 'S');
  doc.roundedRect(110, 52, 92, 33, 3, 3, 'S');

  // Cliente
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...C_ACCENT);
  doc.text('CLIENTE', 19, 59);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C_TEXT);
  doc.text(clienteNombre, 19, 66);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...C_MUTED);
  doc.text(`NIT: ${clienteNit}`, 19, 72);
  doc.text(`Dirección: ${clienteDir}`, 19, 77);
  doc.text(`Teléfono: ${clienteTel}`, 19, 82);

  // Documento
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...C_ACCENT);
  doc.text('DETALLE DOCUMENTO', 115, 59);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C_TEXT);
  doc.text(`Fecha: ${fecha}`, 115, 66);
  doc.text(`Cliente ID: ${c.id}`, 115, 71);
  doc.text(`Vehículo: ${vLabel}`, 115, 76);
  doc.text(`Chasis: ${chasis || '—'}`, 115, 81);

  // Tabla
  const tableBody = quote.map(i => [
    i.name,
    i.sku,
    i.qty,
    'Q ' + Number(i.price).toFixed(2),
    'Q ' + (i.price * i.qty).toFixed(2)
  ]);

  if (config.laborEnabled && labor > 0) {
    tableBody.push([
      `Mano de obra (${vLabel} · ${laborHrs}h × Q${phr.toFixed(2)}/hr)`,
      'M.O.',
      1,
      'Q ' + labor.toFixed(2),
      'Q ' + labor.toFixed(2)
    ]);
  }

  doc.autoTable({
    startY: 92,
    head: [['Descripción', 'Código', 'Cant.', 'P. Unit.', 'Subtotal']],
    body: tableBody,
    theme: 'grid',
    margin: { left: 14, right: 14 },
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 4,
      textColor: C_TEXT,
      lineColor: C_BORDER,
      lineWidth: 0.3
    },
    headStyles: {
      fillColor: C_PANEL_2,
      textColor: C_ACCENT,
      fontStyle: 'bold',
      fontSize: 8
    },
    bodyStyles: {
      fillColor: C_PANEL
    },
    alternateRowStyles: {
      fillColor: [26, 30, 42]
    },
    columnStyles: {
      0: { cellWidth: 82 },
      1: { cellWidth: 28, textColor: C_MUTED },
      2: { cellWidth: 18, halign: 'center' },
      3: { cellWidth: 30, halign: 'right' },
      4: { cellWidth: 30, halign: 'right', textColor: C_ACCENT, fontStyle: 'bold' }
    }
  });

  const afterTableY = doc.lastAutoTable.finalY + 8;

  // Bloque resumen
  const resumenX = W - 14 - 78;
  const resumenW = 78;
  const resumenLines = [
    { label: 'Subtotal repuestos', value: 'Q ' + partsTotal.toFixed(2), color: C_TEXT }
  ];

  if (dp > 0) {
    resumenLines.push({
      label: `Desc. repuestos (${dp}%)`,
      value: '- Q ' + partsDa.toFixed(2),
      color: C_OK
    });
  }

  if (config.laborEnabled && labor > 0) {
    resumenLines.push({
      label: 'Mano de obra',
      value: 'Q ' + labor.toFixed(2),
      color: C_ACCENT
    });
  }

  if (dl > 0) {
    resumenLines.push({
      label: `Desc. M.O. (${dl}%)`,
      value: '- Q ' + laborDa.toFixed(2),
      color: C_OK
    });
  }

  const resumenH = 14 + (resumenLines.length * 7) + 12;
  doc.setFillColor(...C_PANEL);
  doc.roundedRect(resumenX, afterTableY, resumenW, resumenH, 3, 3, 'F');
  doc.setDrawColor(...C_BORDER);
  doc.roundedRect(resumenX, afterTableY, resumenW, resumenH, 3, 3, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...C_ACCENT);
  doc.text('RESUMEN', resumenX + 5, afterTableY + 8);

  let ry = afterTableY + 15;
  resumenLines.forEach(line => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...C_MUTED);
    doc.text(line.label, resumenX + 5, ry);

    doc.setTextColor(...line.color);
    doc.text(line.value, resumenX + resumenW - 5, ry, { align: 'right' });
    ry += 7;
  });

  doc.setDrawColor(...C_BORDER);
  doc.line(resumenX + 5, ry, resumenX + resumenW - 5, ry);
  ry += 7;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C_ACCENT);
  doc.text('TOTAL', resumenX + 5, ry);
  doc.text('Q ' + grand.toFixed(2), resumenX + resumenW - 5, ry, { align: 'right' });

  // Notas
  if (notas) {
    const notasW = 108;
    let notasH = 24;
    const notasLines = doc.splitTextToSize(notas, notasW - 10);
    notasH = Math.max(24, 12 + notasLines.length * 4.2);

    doc.setFillColor(...C_PANEL);
    doc.roundedRect(14, afterTableY, notasW, notasH, 3, 3, 'F');
    doc.setDrawColor(...C_BORDER);
    doc.roundedRect(14, afterTableY, notasW, notasH, 3, 3, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...C_ACCENT);
    doc.text('NOTAS', 19, afterTableY + 8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...C_TEXT);
    doc.text(notasLines, 19, afterTableY + 14);
  }

  // Footer
  doc.setFillColor(...C_BG);
  doc.rect(0, H - 14, W, 14, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...C_MUTED);
  doc.text(`${empresaNombre} · ${numLabel} · ${c.id}`, 14, H - 5);
  doc.text('Gracias por su confianza', W - 14, H - 5, { align: 'right' });

  // Guardar en proLog
  proLog.push({
    id: Date.now(),
    clientId: c.id,
    clientName: clienteNombre,
    proformaNum: proNum,
    fecha,
    vehiculo: vLabel,
    chasis,
    laborHrs,
    items: quote.reduce((s, i) => s + i.qty, 0),
    items_detail: quote.map(i => ({
      partId: i.partId,
      name: i.name,
      sku: i.sku,
      price: i.price,
      qty: i.qty
    })),
    laborEnabled: config.laborEnabled,
    laborTotal: labor,
    partsTotal,
    discParts: dp,
    discLabor: dl,
    total: grand,
    status: 'pendiente',
    facturaNum: null
  });

  save('proLog', proLog);
  incrementClientProforma(c.id);
  document.getElementById('meta-num').value = proformaNumLabel(c.id);

  // Historial + Popup
  const pdfHist = load('pdfHistory', []);
  pdfHist.unshift({
    type: 'proforma',
    num: numLabel,
    clientName: clienteNombre,
    clientId: c.id,
    fecha,
    total: grand,
    proId: proLog[proLog.length - 1].id
  });
  save('pdfHistory', pdfHist);

  toast('✓ PDF generado: ' + numLabel, 'success');
  showPdfPopup({
    type: 'proforma',
    num: numLabel,
    clienteNombre,
    fecha,
    vehiculo: vLabel,
    items: quote,
    labor,
    laborHrs,
    phr,
    dp,
    dl,
    partsTotal,
    grand,
    notas,
    clientId: c.id,
    proId: proLog[proLog.length - 1].id,
    doc
  });
}

// ═══════════════════════════════════════════════════
//  js/pdf.js (continuación) — Factura PDF
// ═══════════════════════════════════════════════════

function genFacturaNum() {
  return proLog.filter(p => p.facturaNum).reduce((m, p) => Math.max(m, p.facturaNum || 0), 0) + 1;
}

function openFacturaModal(proId) {
  const r = proLog.find(p => p.id === proId); if (!r) return;
  currentFactura = r;
  const cid          = r.clientId;
  const p            = clientProfiles[cid] || {};
  const e            = config.empresa || {};
  const facNum       = r.facturaNum || genFacturaNum();
  const clientNombre = `${p.nombres || ''} ${p.apellidos || r.clientName}`.trim();
  const nit          = p.nit || 'CF';
  const labor        = r.laborTotal || 0;

  let itemsHTML = '';
  (r.items_detail || []).forEach(it => {
    itemsHTML += `<tr>
      <td>${it.name}</td>
      <td style="text-align:center">${it.qty}</td>
      <td style="text-align:right">Q ${Number(it.price).toFixed(2)}</td>
      <td style="text-align:right">Q ${(it.price * it.qty).toFixed(2)}</td>
    </tr>`;
  });
  if (r.laborEnabled && labor > 0) {
    itemsHTML += `<tr>
      <td>Mano de Obra — ${r.vehiculo || ''} (${r.laborHrs || 1}h)</td>
      <td style="text-align:center">1</td>
      <td style="text-align:right">Q ${labor.toFixed(2)}</td>
      <td style="text-align:right">Q ${labor.toFixed(2)}</td>
    </tr>`;
  }

  document.getElementById('factura-preview-html').innerHTML = `
    <div class="fac-header">
      <div>
        <div class="fac-empresa">${e.name || 'Taller Automotriz'}</div>
        <div class="fac-sub">NIT: ${e.nit || '—'} &nbsp;|&nbsp; ${e.direccion || ''} &nbsp;|&nbsp; ${e.telefono || ''}</div>
      </div>
      <div class="fac-num">
        <b>FACTURA #${String(facNum).padStart(6,'0')}</b>
        Fecha: ${r.fecha}<br>Ref. Proforma: PRO-${String(r.proformaNum).padStart(4,'0')}
      </div>
    </div>
    <div class="fac-cliente-box">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;">
        <div><span style="color:var(--muted);">Cliente:</span> <b>${clientNombre}</b></div>
        <div><span style="color:var(--muted);">NIT:</span> <b>${nit}</b></div>
        <div style="grid-column:1/-1"><span style="color:var(--muted);">Dirección:</span> ${p.direccion || '—'}</div>
      </div>
    </div>
    <table class="fac-table">
      <thead><tr><th>Descripción</th><th style="text-align:center">Cant.</th><th style="text-align:right">P.Unit.</th><th style="text-align:right">Subtotal</th></tr></thead>
      <tbody>${itemsHTML || '<tr><td colspan="4" style="color:var(--muted);text-align:center;padding:10px;">Sin ítems</td></tr>'}</tbody>
    </table>
    <div class="fac-total">TOTAL: Q ${r.total.toFixed(2)}</div>`;

  document.getElementById('factura-modal').dataset.proid  = proId;
  document.getElementById('factura-modal').dataset.facnum = facNum;
  openModal('factura-modal');
}

function downloadFacturaPDF() {
  const proId  = Number(document.getElementById('factura-modal').dataset.proid);
  const facNum = Number(document.getElementById('factura-modal').dataset.facnum);
  const r      = proLog.find(p => p.id === proId); if (!r) return;
  const p      = clientProfiles[r.clientId] || {};
  const e      = config.empresa || {};
  const clientNombre = `${p.nombres || ''} ${p.apellidos || r.clientName}`.trim();
  const nit          = p.nit || 'CF';
  const labor        = r.laborTotal || 0;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation:'portrait', unit:'mm', format:'letter' });
  const W   = 215.9;

  // Header
  doc.setFillColor(13,15,20); doc.rect(0,0,W,40,'F');
  doc.setTextColor(240,192,64); doc.setFontSize(20); doc.setFont('helvetica','bold');
  doc.text(e.name || 'Taller Automotriz', 14, 15);
  doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(107,116,144);
  doc.text('NIT: ' + (e.nit||'—') + '   ' + (e.direccion||'') + '   ' + (e.telefono||''), 14, 22);
  doc.setTextColor(240,192,64); doc.setFontSize(14); doc.setFont('helvetica','bold');
  doc.text('FACTURA #' + String(facNum).padStart(6,'0'), W-14, 15, { align:'right' });
  doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(180,185,200);
  doc.text('Fecha: ' + r.fecha + '   Ref: PRO-' + String(r.proformaNum).padStart(4,'0'), W-14, 22, { align:'right' });

  // Cliente
  doc.setFillColor(22,25,34); doc.roundedRect(14,46,185,20,3,3,'F');
  doc.setFontSize(7); doc.setTextColor(107,116,144); doc.text('CLIENTE', 19, 53);
  doc.setFontSize(9); doc.setTextColor(232,234,240); doc.setFont('helvetica','bold');
  doc.text(clientNombre, 19, 60);
  doc.setFontSize(7); doc.setFont('helvetica','normal'); doc.setTextColor(107,116,144);
  doc.text('NIT: ' + nit, 120, 53); doc.text(p.direccion || '—', 120, 60);

  // Tabla
  const tableBody = (r.items_detail || []).map(it => [
    it.name, String(it.qty), 'Q ' + Number(it.price).toFixed(2), 'Q ' + (it.price * it.qty).toFixed(2)
  ]);
  if (r.laborEnabled && labor > 0) {
    tableBody.push(['Mano de Obra — ' + (r.vehiculo || '') + ' (' + (r.laborHrs || 1) + 'h)', '1', 'Q ' + labor.toFixed(2), 'Q ' + labor.toFixed(2)]);
  }
  doc.autoTable({
    startY:72, head:[['Descripción','Cant.','P.Unit.','Subtotal']], body:tableBody,
    theme:'grid',
    styles:{ font:'helvetica', fontSize:9, cellPadding:4, textColor:[232,234,240], lineColor:[42,48,69], lineWidth:.3 },
    headStyles:{ fillColor:[30,35,48], textColor:[107,116,144], fontSize:7, fontStyle:'bold' },
    bodyStyles:{ fillColor:[22,25,34] }, alternateRowStyles:{ fillColor:[26,30,42] },
    columnStyles:{ 0:{cellWidth:100}, 1:{cellWidth:20,halign:'center'}, 2:{cellWidth:30,halign:'right'}, 3:{cellWidth:30,halign:'right',textColor:[240,192,64],fontStyle:'bold'} },
    margin:{ left:14, right:14 },
  });

  // Total
  const ty2 = doc.lastAutoTable.finalY + 8;
  doc.setFillColor(22,25,34); doc.roundedRect(W-14-80, ty2, 80, 16, 3, 3, 'F');
  doc.setDrawColor(42,48,69); doc.setLineWidth(.3); doc.roundedRect(W-14-80, ty2, 80, 16, 3, 3, 'S');
  doc.setFontSize(12); doc.setFont('helvetica','bold'); doc.setTextColor(240,192,64);
  doc.text('TOTAL:', W-14-74, ty2+10); doc.text('Q ' + r.total.toFixed(2), W-16, ty2+10, { align:'right' });

  // Footer
  const pH = doc.internal.pageSize.getHeight();
  doc.setFillColor(13,15,20); doc.rect(0,pH-12,W,12,'F');
  doc.setFontSize(7); doc.setTextColor(60,65,80); doc.setFont('helvetica','normal');
  doc.text((e.name || 'Taller Automotriz') + ' · FAC-' + String(facNum).padStart(6,'0'), 14, pH-4);
  doc.text('Página 1', W-14, pH-4, { align:'right' });

  doc.save('FAC-' + String(facNum).padStart(6,'0') + '_' + clientNombre.replace(/\s+/g,'_') + '.pdf');

  // Registrar en historial
  const fHist = load('pdfHistory', []);
  fHist.unshift({ type:'factura', num:'FAC-' + String(facNum).padStart(6,'0'), clientName:clientNombre, clientId:r.clientId, fecha:r.fecha, total:r.total, proId:r.id });
  save('pdfHistory', fHist);

  // Marcar como facturada
  r.status = 'facturada'; r.facturaNum = facNum;
  save('proLog', proLog);
  closeModal('factura-modal');
  renderLogDetail(r.clientId);

  const facLabel = 'FAC-' + String(facNum).padStart(6,'0');
  toast('✓ Factura generada: ' + facLabel, 'success');

  setTimeout(() => {
    const p2 = clientProfiles[r.clientId] || {};
    if (p2.correo && confirm('¿Enviar factura ' + facLabel + ' al correo del cliente (' + p2.correo + ')?')) {
      openEmailModal(r.clientId, facLabel, r.clientName);
    }
  }, 300);
}

// ── Re-generación desde historial ──
function _regenProformaPDF(r, c) {
  const { jsPDF } = window.jspdf;
  const doc      = new jsPDF({ orientation:'portrait', unit:'mm', format:'letter' });
  const W        = 215.9;
  const numLabel = 'PRO-' + String(r.proformaNum).padStart(4,'0');
  const vLabel   = r.vehiculo || '—';
  const phr      = (r.laborTotal && r.laborHrs) ? (r.laborTotal / r.laborHrs) : 0;

  doc.setFillColor(13,15,20); doc.rect(0,0,W,42,'F');
  doc.setTextColor(240,192,64); doc.setFontSize(20); doc.setFont('helvetica','bold'); doc.text('ProformasTaller', 14, 16);
  doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(107,116,144); doc.text('Sistema de cotizaciones', 14, 23);
  doc.setTextColor(240,192,64); doc.setFontSize(12); doc.setFont('helvetica','bold'); doc.text(numLabel, W-14, 16, { align:'right' });
  doc.setFontSize(8); doc.setFont('helvetica','normal'); doc.setTextColor(180,185,200); doc.text('PROFORMA', W-14, 23, { align:'right' });
  doc.setFillColor(22,25,34);
  doc.roundedRect(14,48,84,22,3,3,'F'); doc.roundedRect(110,48,92,22,3,3,'F');
  doc.setFontSize(7); doc.setTextColor(107,116,144); doc.text('CLIENTE', 19, 55);
  doc.setFontSize(10); doc.setTextColor(232,234,240); doc.setFont('helvetica','bold'); doc.text(r.clientName, 19, 62);
  doc.setFontSize(7.5); doc.setTextColor(107,116,144); doc.setFont('helvetica','normal'); doc.text('Vehículo: ' + vLabel, 19, 68);
  doc.text('FECHA', 115, 55);
  doc.setFontSize(10); doc.setTextColor(232,234,240); doc.setFont('helvetica','bold'); doc.text(r.fecha + ' — ' + numLabel, 115, 62);
  doc.setFontSize(7.5); doc.setTextColor(107,116,144); doc.setFont('helvetica','normal'); doc.text('ID: ' + (c ? c.id : ''), 115, 68);

  const tableBody = (r.items_detail || []).map(i => [i.name, i.sku, i.cat || '', i.qty, 'Q '+Number(i.price).toFixed(2), 'Q '+(i.price*i.qty).toFixed(2)]);
  if (r.laborEnabled && r.laborTotal > 0) tableBody.push([{ content:'Mano de Obra — '+vLabel+' ('+r.laborHrs+'h)', styles:{textColor:[240,192,64],fontStyle:'bold'} },'M.O.','Serv.',1,'Q '+phr.toFixed(2),'Q '+r.laborTotal.toFixed(2)]);
  doc.autoTable({ startY:76, head:[['Descripción','SKU','Cat.','Cant.','P.Unit.','Subtotal']], body:tableBody, theme:'grid', styles:{font:'helvetica',fontSize:8.5,cellPadding:4,textColor:[232,234,240],lineColor:[42,48,69],lineWidth:.3}, headStyles:{fillColor:[30,35,48],textColor:[107,116,144],fontSize:7,fontStyle:'bold'}, bodyStyles:{fillColor:[22,25,34]}, alternateRowStyles:{fillColor:[26,30,42]}, columnStyles:{0:{cellWidth:56},1:{cellWidth:20,textColor:[107,116,144]},2:{cellWidth:22},3:{cellWidth:14,halign:'center'},4:{cellWidth:28,halign:'right'},5:{cellWidth:28,halign:'right',textColor:[240,192,64],fontStyle:'bold'}}, margin:{left:14,right:14} });
  const pH = doc.internal.pageSize.getHeight();
  doc.setFillColor(13,15,20); doc.rect(0,pH-13,W,13,'F');
  doc.setFontSize(7); doc.setTextColor(60,65,85); doc.setFont('helvetica','normal');
  doc.text('ProformasTaller · ' + numLabel + ' · ' + (c ? c.id : ''), 14, pH-4);
  doc.text('Página 1', W-14, pH-4, { align:'right' });
  doc.save(numLabel + '_' + r.clientName.replace(/\s+/g,'_') + '_regen.pdf');
}

// ── Ver factura ya generada ──
function verFactura(proId) {
  // Reutiliza el modal de factura en modo vista (sin regenerar número)
  openFacturaModal(proId);
  // Cambiar el botón de descarga para mostrar con el número existente
  const r = proLog.find(p => p.id === proId); if (!r || !r.facturaNum) return;
  document.getElementById('factura-modal').dataset.facnum = r.facturaNum;
}
