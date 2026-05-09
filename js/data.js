// ═══════════════════════════════════════════════════
//  js/data.js — Estado global, persistencia, catálogos
// ═══════════════════════════════════════════════════

const ADMIN_EMAIL = 'huntermatt2667@gmail.com';
const ADMIN_PASS  = 'dennis123';

const ROLES = { admin:'Admin', jefe:'Jefe de Taller', vendedor:'Vendedor' };
const ROLE_ACCESS = {
  admin:    { tabs:['dash','nueva','pros','log','config','users'] },
  jefe:     { tabs:['dash','nueva','pros','log','config'] },
  vendedor: { tabs:['nueva','pros','log'] }
};

// Estados simples de proforma
const PRO_STATES = {
  pendiente:        { label:'Pendiente',           color:'var(--muted)' },
  aceptada:         { label:'Aceptada',            color:'#60a0f0' },
  en_proceso:       { label:'En proceso',          color:'var(--accent)' },
  completada:       { label:'Completada',          color:'var(--success)' },
  entrega_vehiculo: { label:'Entrega de vehículo', color:'#60c0f0' },
  facturada:        { label:'Facturada',           color:'#60a0f0' }
};

function load(k,d){try{const v=JSON.parse(localStorage.getItem(k));return(v!==null&&v!==undefined)?v:d;}catch(e){return d;}}
function save(k,v){localStorage.setItem(k,JSON.stringify(v));}

// ══════════════════════════════════════════════════════
//  CATÁLOGO DEFAULT — VEHÍCULOS (autos, camionetas, etc)
// ══════════════════════════════════════════════════════
const CATALOG_VH_DEFAULT = [
  // MOTOR
  {id:101,name:'Bloque del motor',          sku:'VH-MT-001',price:4500,  cat:'Motor',     tipo:'vh'},
  {id:102,name:'Pistones',                  sku:'VH-MT-002',price:1200,  cat:'Motor',     tipo:'vh'},
  {id:103,name:'Cigüeñal',                  sku:'VH-MT-003',price:3200,  cat:'Motor',     tipo:'vh'},
  {id:104,name:'Árbol de levas',            sku:'VH-MT-004',price:2100,  cat:'Motor',     tipo:'vh'},
  {id:105,name:'Culata',                    sku:'VH-MT-005',price:2800,  cat:'Motor',     tipo:'vh'},
  {id:106,name:'Válvulas',                  sku:'VH-MT-006',price:650,   cat:'Motor',     tipo:'vh'},
  {id:107,name:'Filtro de aceite',          sku:'VH-MT-007',price:85,    cat:'Motor',     tipo:'vh'},
  {id:108,name:'Aceite motor 5W-30 (1qt)', sku:'VH-MT-008',price:65,    cat:'Motor',     tipo:'vh'},
  {id:109,name:'Filtro de aire',            sku:'VH-MT-009',price:95,    cat:'Motor',     tipo:'vh'},
  {id:110,name:'Bujías (x4)',               sku:'VH-MT-010',price:180,   cat:'Motor',     tipo:'vh'},
  {id:111,name:'Correa de distribución',    sku:'VH-MT-011',price:380,   cat:'Motor',     tipo:'vh'},
  {id:112,name:'Tensor de correa',          sku:'VH-MT-012',price:220,   cat:'Motor',     tipo:'vh'},
  // TRANSMISIÓN
  {id:201,name:'Caja de cambios',           sku:'VH-TR-001',price:8500,  cat:'Transmisión',tipo:'vh'},
  {id:202,name:'Kit de embrague',           sku:'VH-TR-002',price:1800,  cat:'Transmisión',tipo:'vh'},
  {id:203,name:'Convertidor de par',        sku:'VH-TR-003',price:3200,  cat:'Transmisión',tipo:'vh'},
  {id:204,name:'Eje de transmisión',        sku:'VH-TR-004',price:2400,  cat:'Transmisión',tipo:'vh'},
  {id:205,name:'Diferencial',               sku:'VH-TR-005',price:4200,  cat:'Transmisión',tipo:'vh'},
  // SUSPENSIÓN
  {id:301,name:'Amortiguador delantero',    sku:'VH-SU-001',price:680,   cat:'Suspensión', tipo:'vh'},
  {id:302,name:'Amortiguador trasero',      sku:'VH-SU-002',price:580,   cat:'Suspensión', tipo:'vh'},
  {id:303,name:'Resortes delanteros',       sku:'VH-SU-003',price:420,   cat:'Suspensión', tipo:'vh'},
  {id:304,name:'Brazos de suspensión',      sku:'VH-SU-004',price:950,   cat:'Suspensión', tipo:'vh'},
  {id:305,name:'Rótula inferior',           sku:'VH-SU-005',price:320,   cat:'Suspensión', tipo:'vh'},
  {id:306,name:'Barra estabilizadora',      sku:'VH-SU-006',price:480,   cat:'Suspensión', tipo:'vh'},
  // FRENOS
  {id:401,name:'Disco de freno delantero',  sku:'VH-FR-001',price:450,   cat:'Frenos',    tipo:'vh'},
  {id:402,name:'Disco de freno trasero',    sku:'VH-FR-002',price:400,   cat:'Frenos',    tipo:'vh'},
  {id:403,name:'Pastillas freno delan.',    sku:'VH-FR-003',price:280,   cat:'Frenos',    tipo:'vh'},
  {id:404,name:'Pastillas freno tras.',     sku:'VH-FR-004',price:240,   cat:'Frenos',    tipo:'vh'},
  {id:405,name:'Calipers de freno',         sku:'VH-FR-005',price:620,   cat:'Frenos',    tipo:'vh'},
  {id:406,name:'Líquido de frenos DOT4',    sku:'VH-FR-006',price:75,    cat:'Frenos',    tipo:'vh'},
  {id:407,name:'Bomba de freno',            sku:'VH-FR-007',price:850,   cat:'Frenos',    tipo:'vh'},
  // DIRECCIÓN
  {id:501,name:'Volante',                   sku:'VH-DI-001',price:1200,  cat:'Dirección', tipo:'vh'},
  {id:502,name:'Columna de dirección',      sku:'VH-DI-002',price:1800,  cat:'Dirección', tipo:'vh'},
  {id:503,name:'Cremallera de dirección',   sku:'VH-DI-003',price:2400,  cat:'Dirección', tipo:'vh'},
  {id:504,name:'Bomba de dirección',        sku:'VH-DI-004',price:1650,  cat:'Dirección', tipo:'vh'},
  // ELÉCTRICO
  {id:601,name:'Batería 70Ah',              sku:'VH-EL-001',price:950,   cat:'Eléctrico', tipo:'vh'},
  {id:602,name:'Alternador',                sku:'VH-EL-002',price:1200,  cat:'Eléctrico', tipo:'vh'},
  {id:603,name:'Motor de arranque',         sku:'VH-EL-003',price:850,   cat:'Eléctrico', tipo:'vh'},
  {id:604,name:'Fusibles y relés (kit)',    sku:'VH-EL-004',price:120,   cat:'Eléctrico', tipo:'vh'},
  {id:605,name:'Sensor de oxígeno',         sku:'VH-EL-005',price:380,   cat:'Eléctrico', tipo:'vh'},
  {id:606,name:'Faro delantero LED',        sku:'VH-EL-006',price:750,   cat:'Eléctrico', tipo:'vh'},
  {id:607,name:'Luces traseras',            sku:'VH-EL-007',price:420,   cat:'Eléctrico', tipo:'vh'},
  // COMBUSTIBLE
  {id:701,name:'Bomba de combustible',      sku:'VH-CO-001',price:1400,  cat:'Combustible',tipo:'vh'},
  {id:702,name:'Inyectores (x4)',           sku:'VH-CO-002',price:2200,  cat:'Combustible',tipo:'vh'},
  {id:703,name:'Filtro de combustible',     sku:'VH-CO-003',price:120,   cat:'Combustible',tipo:'vh'},
  {id:704,name:'Regulador de presión',      sku:'VH-CO-004',price:480,   cat:'Combustible',tipo:'vh'},
  // REFRIGERACIÓN
  {id:801,name:'Radiador completo',         sku:'VH-RF-001',price:1850,  cat:'Refrigeración',tipo:'vh'},
  {id:802,name:'Termostato',                sku:'VH-RF-002',price:145,   cat:'Refrigeración',tipo:'vh'},
  {id:803,name:'Bomba de agua',             sku:'VH-RF-003',price:520,   cat:'Refrigeración',tipo:'vh'},
  {id:804,name:'Ventilador eléctrico',      sku:'VH-RF-004',price:680,   cat:'Refrigeración',tipo:'vh'},
  {id:805,name:'Mangueras de radiador',     sku:'VH-RF-005',price:180,   cat:'Refrigeración',tipo:'vh'},
  {id:806,name:'Anticongelante (1 gal)',    sku:'VH-RF-006',price:95,    cat:'Refrigeración',tipo:'vh'},
  // ESCAPE
  {id:901,name:'Múltiple de escape',        sku:'VH-ES-001',price:1200,  cat:'Escape',    tipo:'vh'},
  {id:902,name:'Catalizador',               sku:'VH-ES-002',price:3500,  cat:'Escape',    tipo:'vh'},
  {id:903,name:'Silenciador',               sku:'VH-ES-003',price:850,   cat:'Escape',    tipo:'vh'},
  {id:904,name:'Tuberías de escape',        sku:'VH-ES-004',price:420,   cat:'Escape',    tipo:'vh'},
];

// ══════════════════════════════════════════════════════
//  CATÁLOGO DEFAULT — MOTOCICLETAS
// ══════════════════════════════════════════════════════
const CATALOG_MOTO_DEFAULT = [
  // MOTOR MOTO
  {id:1101,name:'Filtro de aceite moto',    sku:'MT-MO-001',price:45,    cat:'Motor',     tipo:'moto'},
  {id:1102,name:'Aceite motor 10W-40 (1L)', sku:'MT-MO-002',price:55,    cat:'Motor',     tipo:'moto'},
  {id:1103,name:'Filtro de aire moto',      sku:'MT-MO-003',price:65,    cat:'Motor',     tipo:'moto'},
  {id:1104,name:'Bujía moto',               sku:'MT-MO-004',price:35,    cat:'Motor',     tipo:'moto'},
  {id:1105,name:'Pistón moto',              sku:'MT-MO-005',price:850,   cat:'Motor',     tipo:'moto'},
  {id:1106,name:'Culata moto',              sku:'MT-MO-006',price:1200,  cat:'Motor',     tipo:'moto'},
  {id:1107,name:'Empaque de culata',        sku:'MT-MO-007',price:180,   cat:'Motor',     tipo:'moto'},
  {id:1108,name:'Cadena de distribución',   sku:'MT-MO-008',price:220,   cat:'Motor',     tipo:'moto'},
  {id:1109,name:'Carburador completo',      sku:'MT-MO-009',price:950,   cat:'Motor',     tipo:'moto'},
  {id:1110,name:'Válvulas de motor',        sku:'MT-MO-010',price:350,   cat:'Motor',     tipo:'moto'},
  // TRANSMISIÓN MOTO
  {id:1201,name:'Cadena de transmisión',    sku:'MT-TR-001',price:280,   cat:'Transmisión',tipo:'moto'},
  {id:1202,name:'Piñón delantero',          sku:'MT-TR-002',price:120,   cat:'Transmisión',tipo:'moto'},
  {id:1203,name:'Corona trasera',           sku:'MT-TR-003',price:320,   cat:'Transmisión',tipo:'moto'},
  {id:1204,name:'Kit CDT (cadena+piñon+corona)',sku:'MT-TR-004',price:650,cat:'Transmisión',tipo:'moto'},
  {id:1205,name:'Embrague disco',           sku:'MT-TR-005',price:480,   cat:'Transmisión',tipo:'moto'},
  {id:1206,name:'Embrague resortes',        sku:'MT-TR-006',price:120,   cat:'Transmisión',tipo:'moto'},
  // SUSPENSIÓN MOTO
  {id:1301,name:'Horquilla delantera',      sku:'MT-SU-001',price:1800,  cat:'Suspensión', tipo:'moto'},
  {id:1302,name:'Amortiguador trasero moto',sku:'MT-SU-002',price:650,   cat:'Suspensión', tipo:'moto'},
  {id:1303,name:'Aceite de horquilla',      sku:'MT-SU-003',price:85,    cat:'Suspensión', tipo:'moto'},
  {id:1304,name:'Retenes de horquilla',     sku:'MT-SU-004',price:120,   cat:'Suspensión', tipo:'moto'},
  // FRENOS MOTO
  {id:1401,name:'Pastillas freno disc. del.',sku:'MT-FR-001',price:180,  cat:'Frenos',    tipo:'moto'},
  {id:1402,name:'Pastillas freno disc. tras.',sku:'MT-FR-002',price:160, cat:'Frenos',    tipo:'moto'},
  {id:1403,name:'Disco de freno moto del.', sku:'MT-FR-003',price:280,   cat:'Frenos',    tipo:'moto'},
  {id:1404,name:'Zapatas de freno',         sku:'MT-FR-004',price:120,   cat:'Frenos',    tipo:'moto'},
  {id:1405,name:'Líquido de frenos DOT4',   sku:'MT-FR-005',price:65,    cat:'Frenos',    tipo:'moto'},
  {id:1406,name:'Cable de freno',           sku:'MT-FR-006',price:85,    cat:'Frenos',    tipo:'moto'},
  // ELÉCTRICO MOTO
  {id:1501,name:'Batería moto 12V',         sku:'MT-EL-001',price:380,   cat:'Eléctrico', tipo:'moto'},
  {id:1502,name:'Regulador/rectificador',   sku:'MT-EL-002',price:280,   cat:'Eléctrico', tipo:'moto'},
  {id:1503,name:'Bobina de encendido',      sku:'MT-EL-003',price:320,   cat:'Eléctrico', tipo:'moto'},
  {id:1504,name:'Faro delantero moto',      sku:'MT-EL-004',price:220,   cat:'Eléctrico', tipo:'moto'},
  {id:1505,name:'Luz trasera/stop',         sku:'MT-EL-005',price:120,   cat:'Eléctrico', tipo:'moto'},
  {id:1506,name:'CDI (caja negra)',         sku:'MT-EL-006',price:480,   cat:'Eléctrico', tipo:'moto'},
  // NEUMÁTICOS Y LLANTAS
  {id:1601,name:'Llanta delantera moto',    sku:'MT-LL-001',price:450,   cat:'Llantas',   tipo:'moto'},
  {id:1602,name:'Llanta trasera moto',      sku:'MT-LL-002',price:520,   cat:'Llantas',   tipo:'moto'},
  {id:1603,name:'Cámara delantera',         sku:'MT-LL-003',price:85,    cat:'Llantas',   tipo:'moto'},
  {id:1604,name:'Cámara trasera',           sku:'MT-LL-004',price:95,    cat:'Llantas',   tipo:'moto'},
  // ESCAPE MOTO
  {id:1701,name:'Múltiple de escape moto',  sku:'MT-ES-001',price:650,   cat:'Escape',    tipo:'moto'},
  {id:1702,name:'Silenciador moto',         sku:'MT-ES-002',price:480,   cat:'Escape',    tipo:'moto'},
  {id:1703,name:'Empaque de escape',        sku:'MT-ES-003',price:45,    cat:'Escape',    tipo:'moto'},
  // REFRIGERACIÓN MOTO
  {id:1801,name:'Refrigerante moto',        sku:'MT-RF-001',price:75,    cat:'Refrigeración',tipo:'moto'},
  {id:1802,name:'Radiador moto',            sku:'MT-RF-002',price:850,   cat:'Refrigeración',tipo:'moto'},
];

// ── Variables de catálogo y estado activo ──
// tipoProforma: 'vh' | 'moto' | null  (null = pantalla de selección)
let tipoProforma   = null;
let catalog        = load('catalog_vh', CATALOG_VH_DEFAULT);
let catalogMoto    = load('catalog_moto', CATALOG_MOTO_DEFAULT);
let inventory      = load('inventory', {});
let config = load('appConfig', {
  laborEnabled: true, baseHrs: 1, basePricePerHr: 250,
  empresa: { name:'Taller Automotriz', nit:'', direccion:'', telefono:'' },
  emailjs: { serviceId:'', templateId:'', publicKey:'' },
  vehicles: [
    {name:'Toyota Hilux',        baseHrs:2,   pricePerHr:175, tipo:'vh'},
    {name:'Toyota Corolla',      baseHrs:1.5, pricePerHr:150, tipo:'vh'},
    {name:'Chevrolet Silverado', baseHrs:2.5, pricePerHr:180, tipo:'vh'},
    {name:'Hyundai Tucson',      baseHrs:1.5, pricePerHr:160, tipo:'vh'},
    {name:'Honda CR-V',          baseHrs:1.5, pricePerHr:155, tipo:'vh'},
    {name:'Ford F-150',          baseHrs:2.5, pricePerHr:185, tipo:'vh'},
    {name:'Mitsubishi L200',     baseHrs:2,   pricePerHr:170, tipo:'vh'},
    {name:'Kia Sportage',        baseHrs:1.5, pricePerHr:155, tipo:'vh'},
    {name:'Nissan Frontier',     baseHrs:2,   pricePerHr:175, tipo:'vh'},
    {name:'Volkswagen Tiguan',   baseHrs:1.5, pricePerHr:160, tipo:'vh'},
    {name:'Camión pesado',       baseHrs:4,   pricePerHr:220, tipo:'vh'},
    {name:'Honda CB500',         baseHrs:1,   pricePerHr:100, tipo:'moto'},
    {name:'Yamaha YZF R3',       baseHrs:1,   pricePerHr:100, tipo:'moto'},
    {name:'Kawasaki Ninja 400',  baseHrs:1,   pricePerHr:110, tipo:'moto'},
    {name:'Suzuki GN125',        baseHrs:0.5, pricePerHr:90,  tipo:'moto'},
    {name:'Honda XR150',         baseHrs:1,   pricePerHr:95,  tipo:'moto'},
  ]
});

let clients        = load('clients', []);
let proLog         = load('proLog', []);
let users          = load('users', []);
let clientProfiles = load('clientProfiles', {});

// ── Estado sesión y cotización ──
let currentUser      = null;
let currentFactura   = null;
let quote            = [];
let catFilter        = 'Todos';
let selectedClientId = null;
let selectedVeh      = null;
let laborHrs         = 1;
let vehDropOpen      = false;

function toast(msg, type='success') {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'toast show ' + type;
  setTimeout(() => t.classList.remove('show'), 3500);
}
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ── Catálogo activo según tipo de proforma ──
function getCatalog() { return tipoProforma === 'moto' ? catalogMoto : catalog; }
function saveCatalog() {
  if (tipoProforma === 'moto') save('catalog_moto', catalogMoto);
  else save('catalog_vh', catalog);
}

// ═══════════════════════════════════════════════════
//  RESET DE DATOS + SESIÓN PERSISTENTE
// ═══════════════════════════════════════════════════

// ── Limpiar datos una sola vez (bandera dataResetV3) ──
(function resetData() {
  if (localStorage.getItem('dataResetV3')) return;
  ['clients','proLog','users','clientProfiles',
   'pdfHistory','pickingLists','inventory'].forEach(k => localStorage.removeItem(k));
  localStorage.setItem('dataResetV3', '1');
})();

// ── SESIÓN PERSISTENTE ──
// Guarda la sesión activa en localStorage para no tener que
// iniciar sesión cada vez que se abre la aplicación.
const SESSION_KEY = 'proformas_session';

function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    email: user.email,
    name:  user.name,
    role:  user.role,
    ts:    Date.now()
  }));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function loadSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!s) return null;
    // Sesión válida por 30 días
    if (Date.now() - s.ts > 30 * 24 * 60 * 60 * 1000) {
      clearSession(); return null;
    }
    return s;
  } catch(e) { return null; }
}
