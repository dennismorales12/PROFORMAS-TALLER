// ═══════════════════════════════════════════════════
//  js/tipo-selector.js
// ═══════════════════════════════════════════════════

function showTipoSelector() {
  openModal('tipo-selector-modal');
}

function elegirTipo(tipo) {
  closeModal('tipo-selector-modal');

  // Activar catálogo correcto
  tipoProforma = tipo;
  catFilter    = 'Todos';

  // Resetear cotización
  quote            = [];
  selectedClientId = null;
  selectedVeh      = null;
  laborHrs         = 1;

  // Limpiar campos del formulario
  ['meta-cliente','meta-num','meta-notas'].forEach(id => {
    const el = document.getElementById(id); if (el) el.value = '';
  });
  const chEl = document.getElementById('meta-chasis');
  if (chEl) chEl.value = '';
  const dp = document.getElementById('disc-parts');
  const dl = document.getElementById('disc-labor');
  if (dp) dp.value = 0;
  if (dl) dl.value  = 0;

  const vt = document.getElementById('veh-text');
  if (vt) vt.textContent = 'Seleccionar…';
  const vb = document.getElementById('veh-btn');
  if (vb) vb.classList.remove('has-val');


  const badge = document.getElementById('tipo-badge');
  if (badge) {
    badge.textContent  = tipo === 'moto' ? 'Motocicleta' : 'Vehículo';
    badge.style.background = tipo === 'moto' ? 'rgba(96,160,240,.15)' : 'rgba(240,192,64,.15)';
    badge.style.color      = tipo === 'moto' ? '#60a0f0' : 'var(--accent)';
  }

  setTodayDate();
  renderParts();
  renderQuote();
  toast('Catálogo: ' + (tipo === 'moto' ? 'Motocicleta' : 'Vehículo'), 'success');
}
