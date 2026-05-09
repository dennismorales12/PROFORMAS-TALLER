// ═══════════════════════════════════════════════════
//  js/multitaller.js — Segmentación por taller
//  Se monta ENCIMA del código actual sin romperlo
// ═══════════════════════════════════════════════════

(function () {
  const GLOBAL_USERS_KEY = 'users_mt';
  const SESSION_KEY_MT   = 'proformas_session_mt';
  const MIGRATION_FLAG   = 'mt_migration_v1';

  const TENANT_KEYS = new Set([
    'clients',
    'proLog',
    'clientProfiles',
    'catalog_vh',
    'catalog_moto',
    'inventory',
    'appConfig',
    'pdfHistory',
    'pickingLists'
  ]);

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function rawLoad(key, defVal) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return (v !== null && v !== undefined) ? v : clone(defVal);
    } catch (e) {
      return clone(defVal);
    }
  }

  function rawSave(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function normalizeWorkshopId(v) {
    return String(v || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  function tenantKey(baseKey) {
    if (!TENANT_KEYS.has(baseKey)) return baseKey;
    if (!window.currentWorkshopId) return baseKey;
    return `ws:${window.currentWorkshopId}:${baseKey}`;
  }

  function tenantLoad(baseKey, defVal) {
    return rawLoad(tenantKey(baseKey), defVal);
  }

  function tenantSave(baseKey, val) {
    rawSave(tenantKey(baseKey), val);
  }

  function saveGlobalUsers() {
    rawSave(GLOBAL_USERS_KEY, window.users || []);
  }

  function loadGlobalUsers() {
    window.users = rawLoad(GLOBAL_USERS_KEY, []);
    return window.users;
  }

  function saveSessionMT(user) {
    rawSave(SESSION_KEY_MT, {
      email: user.email,
      name: user.name,
      role: user.role,
      workshopId: user.workshopId || '',
      ts: Date.now()
    });
  }

  function loadSessionMT() {
    const s = rawLoad(SESSION_KEY_MT, null);
    if (!s) return null;
    if (!s.ts || (Date.now() - s.ts > 30 * 24 * 60 * 60 * 1000)) {
      localStorage.removeItem(SESSION_KEY_MT);
      return null;
    }
    return s;
  }

  function clearSessionMT() {
    localStorage.removeItem(SESSION_KEY_MT);
  }

  function ensureWorkshopDataLoaded() {
    window.catalog        = tenantLoad('catalog_vh', typeof CATALOG_VH_DEFAULT !== 'undefined' ? CATALOG_VH_DEFAULT : []);
    window.catalogMoto    = tenantLoad('catalog_moto', typeof CATALOG_MOTO_DEFAULT !== 'undefined' ? CATALOG_MOTO_DEFAULT : []);
    window.inventory      = tenantLoad('inventory', {});
    window.config         = tenantLoad('appConfig', {
      laborEnabled: true,
      baseHrs: 1,
      basePricePerHr: 250,
      empresa: { name: 'Taller Automotriz', nit: '', direccion: '', telefono: '' },
      emailjs: { serviceId: '', templateId: '', publicKey: '' },
      vehicles: [
        { name:'Toyota Hilux',        baseHrs:2,   pricePerHr:175, tipo:'vh' },
        { name:'Toyota Corolla',      baseHrs:1.5, pricePerHr:150, tipo:'vh' },
        { name:'Chevrolet Silverado', baseHrs:2.5, pricePerHr:180, tipo:'vh' },
        { name:'Hyundai Tucson',      baseHrs:1.5, pricePerHr:160, tipo:'vh' },
        { name:'Honda CR-V',          baseHrs:1.5, pricePerHr:155, tipo:'vh' },
        { name:'Ford F-150',          baseHrs:2.5, pricePerHr:185, tipo:'vh' },
        { name:'Mitsubishi L200',     baseHrs:2,   pricePerHr:170, tipo:'vh' },
        { name:'Kia Sportage',        baseHrs:1.5, pricePerHr:155, tipo:'vh' },
        { name:'Nissan Frontier',     baseHrs:2,   pricePerHr:175, tipo:'vh' },
        { name:'Volkswagen Tiguan',   baseHrs:1.5, pricePerHr:160, tipo:'vh' },
        { name:'Camión pesado',       baseHrs:4,   pricePerHr:220, tipo:'vh' },
        { name:'Honda CB500',         baseHrs:1,   pricePerHr:100, tipo:'moto' },
        { name:'Yamaha YZF R3',       baseHrs:1,   pricePerHr:100, tipo:'moto' },
        { name:'Kawasaki Ninja 400',  baseHrs:1,   pricePerHr:110, tipo:'moto' },
        { name:'Suzuki GN125',        baseHrs:0.5, pricePerHr:90,  tipo:'moto' },
        { name:'Honda XR150',         baseHrs:1,   pricePerHr:95,  tipo:'moto' }
      ]
    });
    window.clients        = tenantLoad('clients', []);
    window.proLog         = tenantLoad('proLog', []);
    window.clientProfiles = tenantLoad('clientProfiles', {});
  }

  function setWorkshopContext(workshopId) {
    const ws = normalizeWorkshopId(workshopId);
    if (!ws) return false;
    window.currentWorkshopId = ws;
    ensureWorkshopDataLoaded();
    return true;
  }

  function getWorkshopLabel() {
    return window.currentWorkshopId ? `Taller: ${window.currentWorkshopId}` : 'Sin taller';
  }

  function refreshTopbarWorkshop() {
    const el = document.getElementById('user-display');
    if (!el || !window.currentUser) return;
    el.textContent = `${window.currentUser.email} · ${getWorkshopLabel()}`;
  }

  // ── Migración mínima de usuarios viejos a users_mt ──
  (function migrateLegacyUsersOnce() {
    if (localStorage.getItem(MIGRATION_FLAG)) return;
    const legacyUsers = rawLoad('users', []);
    const already = rawLoad(GLOBAL_USERS_KEY, []);
    if (!already.length && legacyUsers.length) {
      rawSave(GLOBAL_USERS_KEY, legacyUsers.map(u => ({
        ...u,
        workshopId: normalizeWorkshopId(u.workshopId || 'taller_demo')
      })));
    }
    localStorage.setItem(MIGRATION_FLAG, '1');
  })();

  // ── Exponer helpers globales ──
  window.normalizeWorkshopId = normalizeWorkshopId;
  window.currentWorkshopId   = null;
  window.rawLoad             = rawLoad;
  window.rawSave             = rawSave;
  window.saveGlobalUsers     = saveGlobalUsers;
  window.loadGlobalUsers     = loadGlobalUsers;
  window.setWorkshopContext  = setWorkshopContext;
  window.getWorkshopLabel    = getWorkshopLabel;
  window.refreshTopbarWorkshop = refreshTopbarWorkshop;

  // ── Override de persistencia del sistema actual ──
  window.load = tenantLoad;
  window.save = tenantSave;
  window.saveSession = saveSessionMT;
  window.loadSession = loadSessionMT;
  window.clearSession = clearSessionMT;

  // ── Usuarios SIEMPRE globales ──
  loadGlobalUsers();

  // ── Si ya había sesión, levantar su taller antes del resto ──
  const s = loadSessionMT();
  if (s?.workshopId) {
    setWorkshopContext(s.workshopId);
  }
})();