// ═══════════════════════════════════════════════════
//  js/auth.js — Login, registro, roles, tabs (multi-taller)
// ═══════════════════════════════════════════════════

function doLogin() {
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const pass  = document.getElementById('login-pass').value;
  const wsRaw = document.getElementById('login-workshop')?.value || '';
  const workshopId = normalizeWorkshopId(wsRaw);
  const err   = document.getElementById('login-error');

  err.style.display = 'none';

  if (!workshopId) return showMsg(err, 'Escribe el taller.');

  let user = null;

  if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
    user = { email, name: 'Admin', role: 'admin', workshopId };
  } else {
    const u = users.find(u =>
      (u.email || '').toLowerCase() === email &&
      u.pass === pass &&
      normalizeWorkshopId(u.workshopId) === workshopId
    );
    if (u) user = u;
  }

  if (!user) return showMsg(err, 'Correo, contraseña o taller incorrectos.');
  if (!user.role) return showMsg(err, 'Cuenta pendiente de activación. Contacta al administrador.');

  currentUser = user;
  setWorkshopContext(user.workshopId);
  saveSession(user);

  applyRoleUI();
  showScreen('app');
  initApp();
}

function doRegister() {
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const pass  = document.getElementById('reg-pass').value;
  const pass2 = document.getElementById('reg-pass2').value;
  const wsRaw = document.getElementById('reg-workshop')?.value || '';
  const workshopId = normalizeWorkshopId(wsRaw);

  const err = document.getElementById('reg-error');
  const ok  = document.getElementById('reg-ok');

  err.style.display = 'none';
  ok.style.display  = 'none';

  if (!name || !email || !pass || !workshopId) return showMsg(err, 'Completa todos los campos.');
  if (!email.includes('@'))                    return showMsg(err, 'Correo no válido.');
  if (pass.length < 6)                         return showMsg(err, 'Contraseña mínimo 6 caracteres.');
  if (pass !== pass2)                          return showMsg(err, 'Contraseñas no coinciden.');

  const exists = users.find(u =>
    (u.email || '').toLowerCase() === email &&
    normalizeWorkshopId(u.workshopId) === workshopId
  );
  if (email === ADMIN_EMAIL || exists) return showMsg(err, 'Ese correo ya existe en ese taller.');

  users.push({
    email,
    pass,
    name,
    role: null,
    workshopId
  });

  saveGlobalUsers();
  showMsg(ok, `✓ Cuenta creada para "${workshopId}". El admin asignará tu rol.`);
  setTimeout(() => showScreen('login'), 2500);
}

function doLogout() {
  quote = [];
  selectedClientId = null;
  selectedVeh = null;
  laborHrs = 1;
  currentUser = null;
  tipoProforma = null;

  clearSession();

  document.getElementById('login-email').value = '';
  document.getElementById('login-pass').value  = '';
  const ws = document.getElementById('login-workshop');
  if (ws) ws.value = '';

  showScreen('login');
}

function showMsg(el, msg) {
  el.textContent = msg;
  el.style.display = 'block';
}

function applyRoleUI() {
  const role   = currentUser.role;
  const access = ROLE_ACCESS[role] || { tabs: ['nueva', 'log'] };

  ['dash','nueva','pros','log','config','users'].forEach(t => {
    const b = document.getElementById('tab-' + t);
    if (b) b.classList.toggle('hidden', !access.tabs.includes(t));
  });

  const bd = document.getElementById('role-badge-display');
  bd.textContent = ROLES[role] || role;
  bd.className   = 'role-badge role-' + role;

  refreshTopbarWorkshop();
}

function showScreen(name) {
  document.querySelectorAll('.auth-screen').forEach(s => s.classList.remove('active'));
  document.getElementById('app').classList.remove('active');
  if (name === 'app') document.getElementById('app').classList.add('active');
  else {
    const el = document.getElementById(name + '-screen');
    if (el) el.classList.add('active');
  }
}

function initApp() {
  if (currentUser?.workshopId) setWorkshopContext(currentUser.workshopId);
  setTodayDate();
  renderQuote();
  refreshTopbarWorkshop();
  setTimeout(() => showTipoSelector(), 300);
}

function setTodayDate() {
  const d = new Date();
  document.getElementById('meta-fecha').value =
    d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

function switchTab(name) {
  const access = ROLE_ACCESS[currentUser?.role] || { tabs: ['nueva', 'log'] };
  if (!access.tabs.includes(name)) {
    toast('Sin acceso a esta sección', 'error');
    return;
  }

  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

  document.getElementById('tab-' + name).classList.add('active');
  document.getElementById('panel-' + name).classList.add('active');

  if (name === 'log')    renderLog();
  if (name === 'config') { renderCfgPanel(); renderItemMaintainer(); }
  if (name === 'users')  renderUsersPanel();
  if (name === 'dash')   renderDashboard();
  if (name === 'pros')   renderProformasPanel();
}

document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (document.getElementById('login-screen').classList.contains('active'))    doLogin();
  if (document.getElementById('register-screen').classList.contains('active')) doRegister();
});

// ── Gestión de usuarios (solo Admin) ──
function renderUsersPanel() {
  if (!currentUser || currentUser.role !== 'admin') {
    document.getElementById('panel-users').innerHTML =
      '<div style="padding:40px;color:var(--danger);">Sin acceso</div>';
    return;
  }

  const currentWsUsers = users.filter(u =>
    normalizeWorkshopId(u.workshopId) === normalizeWorkshopId(currentUser.workshopId)
  );

  const all = [
    { email: ADMIN_EMAIL, name: 'Admin (Sistema)', role: 'admin', pass: '', workshopId: currentUser.workshopId },
    ...currentWsUsers
  ];

  document.getElementById('usr-cnt-badge').textContent =
    all.length + ' usuario' + (all.length !== 1 ? 's' : '');

  document.getElementById('usr-tbody').innerHTML = all.map((u, i) => {
    const isAdm = u.email === ADMIN_EMAIL;
    const rb = u.role
      ? `<span class="badge role-badge role-${u.role}">${ROLES[u.role] || u.role}</span>`
      : `<span class="badge badge-danger">Sin rol</span>`;

    const rs = isAdm
      ? '<span style="color:var(--muted);font-size:11px;">Admin fijo</span>'
      : `<select class="role-sel" onchange="setUserRole('${u.email}','${u.workshopId}',this.value)">
          <option value="">— asignar —</option>
          ${Object.entries(ROLES).map(([k, v]) =>
            `<option value="${k}"${u.role === k ? ' selected' : ''}>${v}</option>`).join('')}
         </select>`;

    const st = u.role
      ? '<span style="color:var(--success);font-size:11px;">● Activo</span>'
      : '<span style="color:var(--danger);font-size:11px;">● Pendiente</span>';

    return `<tr>
      <td style="color:var(--muted);font-size:11px;">${i + 1}</td>
      <td>${u.name || '—'}</td>
      <td style="font-family:'DM Mono',monospace;font-size:11px;">${u.email}</td>
      <td>${rb}</td>
      <td>${rs}</td>
      <td>${st}</td>
    </tr>`;
  }).join('');
}

function setUserRole(email, workshopId, role) {
  const u = users.find(u =>
    (u.email || '').toLowerCase() === String(email).toLowerCase() &&
    normalizeWorkshopId(u.workshopId) === normalizeWorkshopId(workshopId)
  );
  if (!u) return;

  u.role = role || null;
  saveGlobalUsers();
  renderUsersPanel();
  toast(role ? `✓ Rol "${ROLES[role]}" asignado` : 'Rol removido', 'success');
}