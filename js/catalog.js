// ═══════════════════════════════════════════════════
//  js/catalog.js — Catálogo de piezas (VH y Moto separados)
// ═══════════════════════════════════════════════════

const PRESET_CATS_VH   = ['Motor','Transmisión','Suspensión','Frenos','Dirección','Eléctrico','Combustible','Refrigeración','Escape','General'];
const PRESET_CATS_MOTO = ['Motor','Transmisión','Suspensión','Frenos','Eléctrico','Llantas','Escape','Refrigeración','General'];

function getCategories() { return ['Todos', ...new Set(getCatalog().map(p => p.cat))]; }
function setCat(c) { catFilter = c; renderParts(); }

function renderParts() {
  const qEl = document.getElementById('search-parts'); if (!qEl) return;
  const q   = qEl.value.toLowerCase();
  const src = getCatalog();

  document.getElementById('cat-filters').innerHTML = getCategories().map(c =>
    `<span class="cat-badge ${c===catFilter?'active':''}" onclick="setCat('${c}')">${c}</span>`
  ).join('');

  const filtered = src.filter(p =>
    (catFilter==='Todos'||p.cat===catFilter) &&
    (!q||p.name.toLowerCase().includes(q)||p.sku.toLowerCase().includes(q))
  );
  const canEdit = currentUser?.role==='admin'||currentUser?.role==='jefe';
  document.getElementById('parts-list').innerHTML = filtered.length
    ? filtered.map(p => {
        const editBtn = canEdit
          ? `<button class="add-btn" style="background:var(--surface2);color:var(--muted);border:1px solid var(--border);margin-right:3px;"
               onclick="event.stopPropagation();openEditPart(${p.id})" title="Editar">✏</button>` : '';
        return `<div class="part-card" onclick="addToQuote(${p.id})">
          <div class="part-info">
            <div class="part-name">${p.name}</div>
            <div class="part-sku">${p.sku} · ${p.cat}</div>
          </div>
          <div class="part-price">Q${Number(p.price).toFixed(2)}</div>
          ${editBtn}
          <button class="add-btn" onclick="event.stopPropagation();addToQuote(${p.id})">+</button>
        </div>`;
      }).join('')
    : `<div style="color:var(--muted);font-size:12px;padding:10px 0;">${tipoProforma ? 'Sin resultados.' : 'Selecciona un tipo de proforma primero.'}</div>`;
}

// ── Modal crear/editar pieza ──
function openAddPart() {
  document.getElementById('part-modal-title').textContent = '➕ Agregar pieza';
  document.getElementById('part-modal-id').value = '';
  ['np-name','np-sku','np-price'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('np-cat').value  = '';
  document.getElementById('np-tipo').value = tipoProforma||'vh';
  openModal('add-part-modal');
}
function openEditPart(id) {
  const p = getCatalog().find(x=>x.id===id); if(!p) return;
  document.getElementById('part-modal-title').textContent = '✏️ Editar pieza';
  document.getElementById('part-modal-id').value  = id;
  document.getElementById('np-name').value  = p.name;
  document.getElementById('np-sku').value   = p.sku;
  document.getElementById('np-price').value = p.price;
  document.getElementById('np-cat').value   = p.cat;
  document.getElementById('np-tipo').value  = p.tipo||tipoProforma||'vh';
  openModal('add-part-modal');
}
function savePart() {
  const editId = document.getElementById('part-modal-id').value;
  const name   = document.getElementById('np-name').value.trim();
  const sku    = document.getElementById('np-sku').value.trim();
  const price  = parseFloat(document.getElementById('np-price').value);
  const cat    = document.getElementById('np-cat').value.trim()||'General';
  const tipo   = document.getElementById('np-tipo').value||'vh';
  if(!name||!sku||isNaN(price)||price<=0){toast('Completa todos los campos','error');return;}
  const targetCatalog = tipo==='moto'?catalogMoto:catalog;
  if(editId){
    const p=targetCatalog.find(x=>x.id===parseInt(editId)); if(!p) return;
    Object.assign(p,{name,sku,price,cat,tipo});
  } else {
    const allIds=[...catalog.map(p=>p.id),...catalogMoto.map(p=>p.id)];
    const id=allIds.length?Math.max(...allIds)+1:1;
    targetCatalog.push({id,name,sku,price,cat,tipo});
  }
  tipo==='moto'?save('catalog_moto',catalogMoto):save('catalog_vh',catalog);
  closeModal('add-part-modal');
  renderParts();
  toast('✓ Pieza guardada','success');
}

// ── Mantenedor (Configuración) ──
function renderItemMaintainer() {
  const q=(document.getElementById('item-maint-search')?.value||'').toLowerCase();
  const tabs=document.querySelectorAll('.maint-tab');
  const activeType=document.querySelector('.maint-tab.active')?.dataset.tipo||'vh';
  const source=activeType==='moto'?catalogMoto:catalog;
  const filtered=source.filter(p=>!q||p.name.toLowerCase().includes(q)||p.sku.toLowerCase().includes(q));
  const tbody=document.getElementById('item-maint-tbody');
  if(!filtered.length){tbody.innerHTML='<tr><td colspan="5" style="padding:18px;text-align:center;color:var(--muted);">Sin resultados</td></tr>';return;}
  tbody.innerHTML=filtered.map(p=>`<tr>
    <td style="font-weight:600;">${p.name}</td>
    <td class="td-mono" style="font-size:11px;color:var(--muted);">${p.sku}</td>
    <td><span class="badge badge-acc">${p.cat}</span></td>
    <td class="td-mono" style="color:var(--accent);">Q ${Number(p.price).toFixed(2)}</td>
    <td>
      <button class="btn-status" onclick="openEditPartMaint(${p.id},'${activeType}')">✏ Editar</button>
      <button class="btn-status" style="border-color:var(--danger);color:var(--danger);margin-left:4px;" onclick="deletePartFromMaint(${p.id},'${activeType}')">✕</button>
    </td>
  </tr>`).join('');
}
function openEditPartMaint(id,tipo){
  const src=tipo==='moto'?catalogMoto:catalog;
  const p=src.find(x=>x.id===id); if(!p) return;
  document.getElementById('part-modal-title').textContent='✏️ Editar pieza';
  document.getElementById('part-modal-id').value=id;
  document.getElementById('np-name').value=p.name;
  document.getElementById('np-sku').value=p.sku;
  document.getElementById('np-price').value=p.price;
  document.getElementById('np-cat').value=p.cat;
  document.getElementById('np-tipo').value=tipo;
  openModal('add-part-modal');
}
function deletePartFromMaint(id,tipo){
  const src=tipo==='moto'?catalogMoto:catalog;
  const p=src.find(x=>x.id===id); if(!p) return;
  if(!confirm(`¿Eliminar "${p.name}"?`)) return;
  if(tipo==='moto'){catalogMoto=catalogMoto.filter(x=>x.id!==id);save('catalog_moto',catalogMoto);}
  else{catalog=catalog.filter(x=>x.id!==id);save('catalog_vh',catalog);}
  renderItemMaintainer(); renderParts(); toast('Pieza eliminada','success');
}
