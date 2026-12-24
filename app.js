// ════════════════════════════════════════════════════════════════════════
//  UsoEmbsa PWA — lógica principal
//  Backend: Supabase (mismo que la app Android)
// ════════════════════════════════════════════════════════════════════════
'use strict';

const CFG = window.USOEMBSA_CONFIG;
const ICONS = window.ICONS;
const app = document.getElementById('app');

// ─────────────────────────── Supabase mini-cliente ──────────────────────
const SB = {
  headers() {
    return {
      'apikey': CFG.SUPABASE_KEY,
      'Authorization': 'Bearer ' + CFG.SUPABASE_KEY,
      'Content-Type': 'application/json',
    };
  },
  async select(table, query='') {
    const url = `${CFG.SUPABASE_URL}/rest/v1/${table}` + (query ? `?${query}` : '');
    const r = await fetch(url, { headers: this.headers() });
    if (!r.ok) throw new Error(`GET ${table}: ${r.status}`);
    return r.json();
  },
  async insert(table, payload) {
    const url = `${CFG.SUPABASE_URL}/rest/v1/${table}`;
    const r = await fetch(url, {
      method: 'POST',
      headers: { ...this.headers(), 'Prefer': 'return=representation' },
      body: JSON.stringify(payload),
    });
    if (!r.ok) throw new Error(`POST ${table}: ${r.status} ${await r.text()}`);
    return r.json();
  },
  async del(table, query) {
    const url = `${CFG.SUPABASE_URL}/rest/v1/${table}?${query}`;
    const r = await fetch(url, { method: 'DELETE', headers: this.headers() });
    if (!r.ok) throw new Error(`DELETE ${table}: ${r.status}`);
  },
  async update(table, query, payload) {
    const url = `${CFG.SUPABASE_URL}/rest/v1/${table}?${query}`;
    const r = await fetch(url, { method: 'PATCH', headers: this.headers(), body: JSON.stringify(payload) });
    if (!r.ok) throw new Error(`PATCH ${table}: ${r.status}`);
  },
  async archiveItem(id){ return this.update('content_items', `id=eq.${id}`, { archived:true }); },
  async upsert(table, payload, onConflict){
    const url = `${CFG.SUPABASE_URL}/rest/v1/${table}?on_conflict=${onConflict}`;
    const r = await fetch(url, { method:'POST',
      headers:{ ...this.headers(), 'Prefer':'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify(payload) });
    if (!r.ok) throw new Error(`UPSERT ${table}: ${r.status} ${await r.text()}`);
    return r.json();
  },
  async getComisionContactos(){ return this.select('comision_contactos', 'select=*'); },
  async saveComisionContacto(cat_key, nombre, whatsapp, via){
    return this.upsert('comision_contactos', { cat_key, nombre, whatsapp, via }, 'cat_key');
  },
  async getSugerencias(archived=false){
    const rows = await this.select('content_items', `category=eq.sugerencias&select=*&order=created_at.desc`);
    return rows.filter(r => !!r.archived === archived);
  },
  // Selecciona una categoría ocultando los archivados (filtro en cliente,
  // así funciona aunque la columna 'archived' aún no exista en Supabase).
  async selectActive(cat){
    const rows = await this.select('content_items', `category=eq.${cat}&select=*&order=created_at.desc`);
    return rows.filter(r => !r.archived);
  },
  // NOTICIAS: contenido añadido en las últimas 48 h (de cualquier sección),
  // menos las sugerencias privadas, lo archivado y lo ocultado a mano.
  async getNoticias(){
    const cutoff = new Date(Date.now() - 2*24*3600*1000).toISOString();
    const rows = await this.select('content_items',
      `created_at=gte.${cutoff}&select=*&order=created_at.desc&limit=40`);
    const OCULTAS = ['sugerencias','privado'];
    return rows.filter(r => !OCULTAS.includes(r.category) && !r.archived && !r.news_hidden);
  },
  async hideFromNews(id){ return this.update('content_items', `id=eq.${id}`, { news_hidden:true }); },
  async addNoticia(title, body, extra){
    return this.insert('content_items',
      { category:'noticias', title, body, uploader:(typeof Auth!=='undefined'?Auth.matricula:''), date_text:nowStr(), ...(extra||{}) });
  },
  async rpc(fn, payload) {
    const url = `${CFG.SUPABASE_URL}/rest/v1/rpc/${fn}`;
    const r = await fetch(url, { method: 'POST', headers: this.headers(), body: JSON.stringify(payload) });
    if (!r.ok) throw new Error(`RPC ${fn}: ${r.status}`);
    return r.text();
  },
  async uploadFile(path, file, contentType) {
    const url = `${CFG.SUPABASE_URL}/storage/v1/object/${CFG.STORAGE_BUCKET}/${path}`;
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'apikey': CFG.SUPABASE_KEY, 'Authorization': 'Bearer ' + CFG.SUPABASE_KEY,
                 'Content-Type': contentType, 'x-upsert': 'true' },
      body: file,
    });
    if (!r.ok) throw new Error(`UPLOAD: ${r.status} ${await r.text()}`);
    return `${CFG.SUPABASE_URL}/storage/v1/object/public/${CFG.STORAGE_BUCKET}/${path}`;
  },
  async askAi(question) {
    const url = `${CFG.SUPABASE_URL}/functions/v1/preguntar-convenio`;
    const r = await fetch(url, { method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ question }) });
    const data = await r.json().catch(()=>({}));
    if (!r.ok) throw new Error(data.error || `Error ${r.status}`);
    return data.answer;
  },
  // Carpetas personalizadas
  async getFolders() {
    return this.select('custom_folders', 'select=*&order=created_at.asc');
  },
  async createFolder(title) {
    const key = 'custom_' + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
    return this.insert('custom_folders', { cat_key:key, title });
  },
  async deleteFolder(id, catKey) {
    await this.del('content_items', `category=eq.${encodeURIComponent(catKey)}`).catch(()=>{});
    await this.del('custom_folders', `id=eq.${id}`);
  },
  // Matrículas permitidas
  async getMatriculas() {
    return this.select('matriculas_allowed', 'select=*&order=matricula.asc');
  },
  async addMatricula(matricula) {
    return this.insert('matriculas_allowed', { matricula: matricula.trim().toUpperCase() });
  },
  async deleteMatricula(id) {
    return this.del('matriculas_allowed', `id=eq.${id}`);
  },
  // Suelta el enganche matrícula<->dispositivo (para que vuelva a poder entrar).
  async releaseMatricula(matricula) {
    try { return await this.rpc('release_matricula', { p_matricula: matricula.trim().toUpperCase() }); }
    catch(e){ console.warn('release', e); }
  },
};

// ─────────────────────────── Auth (localStorage) ────────────────────────
const Auth = {
  get matricula() { return localStorage.getItem('matricula') || ''; },
  set matricula(v) { localStorage.setItem('matricula', v); },
  get deviceId() {
    let id = localStorage.getItem('deviceId');
    if (!id) { id = 'web-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
               localStorage.setItem('deviceId', id); }
    return id;
  },
  get isLogged() { return !!this.matricula; },
  get isAdmin() { return this.matricula === CFG.PERMANENT_MATRICULA; },
  // Modo gestión: queda guardado en el móvil la contraseña con la que se
  // desbloqueó. Si el admin cambia la contraseña, deja de coincidir y se
  // vuelve a pedir en todos los móviles.
  get manageMode() { return localStorage.getItem('managePw') === pwActual(); },
  set manageMode(v) { if(v) localStorage.setItem('managePw', pwActual()); else localStorage.removeItem('managePw'); },
  checkPrivadoPassword(pw) { return pw === pwActual(); },
  logout() { localStorage.removeItem('matricula'); localStorage.removeItem('managePw'); },
};

// Contraseña de la zona privada: se guarda en Supabase (editable desde
// Privado) para poder compartirla entre compañeros y cambiarla cuando haga
// falta. Si no se puede leer, cae a la de config.js.
let PW_PRIVADO = null;
function pwActual(){ return PW_PRIVADO || CFG.PRIVADO_PASSWORD; }
async function loadPwPrivado(force){
  if (PW_PRIVADO !== null && !force) return PW_PRIVADO;
  try {
    const rows = await SB.select('app_config', 'key=eq.privado_password&select=value');
    PW_PRIVADO = (rows[0] && rows[0].value) || CFG.PRIVADO_PASSWORD;
  } catch(e){ PW_PRIVADO = CFG.PRIVADO_PASSWORD; }
  return PW_PRIVADO;
}
async function savePwPrivado(nueva){
  await SB.upsert('app_config', { key:'privado_password', value:nueva }, 'key');
  PW_PRIVADO = nueva;
}

// ─────────────────────────── Categorías ─────────────────────────────────
// Calendarios 2027 — PDFs estáticos (carpeta calendarios2027/ del repo)
// Tipos por franqueo: cada uno tiene un PDF por letra en calendarios2027/<key>/D<n>.pdf
const rango = n => Array.from({length:n},(_,i)=>i+1);
const CAL_FRANQUEOS = [
  { key:'100',  name:'Línea 100',  nums:rango(75) },
  { key:'50',   name:'Línea 50',   nums:rango(26) },
  { key:'3197', name:'Línea 3197', nums:rango(16) },
  { key:'3198', name:'Línea 3198', nums:rango(12) },
  { key:'SAE',  name:'SAE',        nums:rango(7)  },
];
// Otros calendarios (PDF entero, no van por letra de franqueo)
const CAL_OTROS = [
  { group:'Noche', items:[
    { name:'SAE Noche',        file:'calendarios2027/SAE_Noche.pdf' },
    { name:'Taller Noche',     file:'calendarios2027/Taller_Noche.pdf' },
    { name:'Chapista Noche',   file:'calendarios2027/Chapista_Noche.pdf' },
    { name:'Peones Noche',     file:'calendarios2027/Peones_Noche.pdf' },
    { name:'Lavacoches Noche', file:'calendarios2027/Lavacoches_Noche.pdf' },
  ]},
  { group:'Día', items:[
    { name:'Inspección',    file:'calendarios2027/Inspeccion.pdf' },
    { name:'Maniobras Día', file:'calendarios2027/Maniobras_Dia.pdf' },
  ]},
];

// Comisiones (cada una es una categoría de contenido: actas/documentos)
const COMISIONES = [
  { cat:'comite',      title:'Comité',              icon:'comite',  color:'#8E24AA' },
  { cat:'com_trafico', title:'Comisión de Tráfico', icon:'trafico', color:'#1565C0' },
  { cat:'com_lineas',  title:'Comisión Líneas',     icon:'lineas',  color:'#F57C00' },
  { cat:'com_empleo',  title:'Comisión de Empleo',  icon:'empleo',  color:'#2E7D32' },
  { cat:'cssl',        title:'CSSL',                icon:'cssl',    color:'#C62828' },
  { cat:'dac',         title:'DAC',                 icon:'dac',     color:'#F9A825',
    btn:'🛠️ Reportar un problema',
    h3:'Reportar a DAC',
    ph:'Describe el problema: bache, marquesina sin luz, parada en mal estado, incidencia del día a día…' },
];

const MENU = [
  { cat:'convenio',   title:'Convenio',       icon:'convenio',   color:'var(--azul)' },
  { cat:'calendarios',title:'Calendarios 2027',icon:'calendarios',color:'var(--verde)' },
  { cat:'manual_turnos', title:'App Calendario de turnos', img:'manuales/turnos-calc.png',
    color:'#C62828', url:'manuales/Guia_Turnos_Calc_EMB.pdf' },
  ...COMISIONES.map(c => ({ cat:c.cat, title:c.title, icon:c.icon, color:c.color, comision:true })),
  { cat:'documentos', title:'Documentos Descargables', icon:'documentos', color:'#3949AB', hideIfEmpty:true },
  { cat:'contactos',  title:'Contactos',      icon:'contactos',  color:'var(--teal)' },
  { cat:'privado',    title:'Privado',        icon:'privado',    color:'var(--gris)', auth:true },
];

const CAT_META = {
  convenio:{name:'CONVENIO',icon:'convenio',color:'var(--azul)'},
  calendarios:{name:'CALENDARIOS 2027',icon:'calendarios',color:'var(--verde)'},
  contactos:{name:'CONTACTOS',icon:'contactos',color:'var(--teal)'},
  privado:{name:'PRIVADO',icon:'privado',color:'var(--gris)'},
  sugerencias:{name:'SUGERENCIAS',icon:'quejas',color:'var(--rojo)'},
  // comisiones
  comite:{name:'COMITÉ',icon:'comite',color:'#8E24AA'},
  com_trafico:{name:'COMISIÓN DE TRÁFICO',icon:'trafico',color:'#1565C0'},
  com_lineas:{name:'COMISIÓN LÍNEAS',icon:'lineas',color:'#F57C00'},
  com_empleo:{name:'COMISIÓN DE EMPLEO',icon:'empleo',color:'#2E7D32'},
  cssl:{name:'CSSL',icon:'cssl',color:'#C62828'},
  dac:{name:'DAC',icon:'dac',color:'#F9A825'},
  documentos:{name:'DOCUMENTOS',icon:'documentos',color:'#3949AB'},
  noticias:{name:'NOTICIA',icon:'noticias',color:'#E53935'},
};
function comisionTitle(cat){ return (COMISIONES.find(c=>c.cat===cat)||{}).title || (CAT_META[cat]||{name:cat}).name; }

// Caché de contactos de comisión (Supabase, editable en Privado).
// Fallback a config.js si la tabla aún no existe.
let CONTACTOS_CACHE = null;
async function loadContactos(force){
  if (CONTACTOS_CACHE && !force) return CONTACTOS_CACHE;
  const map = {};
  try {
    const rows = await SB.getComisionContactos();
    rows.forEach(r => map[r.cat_key] = r);
  } catch(e){ /* tabla no creada todavía */ }
  CONTACTOS_CACHE = map;
  return map;
}
function contactoDe(cat){
  const c = (CONTACTOS_CACHE||{})[cat];
  if (c && (c.whatsapp||'').trim()) return { whatsapp:c.whatsapp, via:c.via||'whatsapp' };
  return (CFG.COMISION_CONTACTOS||{})[cat] || { whatsapp:'', via:'whatsapp' };
}

// ─────────────────────────── Utilidades UI ──────────────────────────────
function el(html){ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstChild; }
function toast(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2600); }
function esc(s){ return (s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function nowStr(){ const d=new Date(); const p=n=>String(n).padStart(2,'0');
  return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`; }
function catLabel(cat){ if(cat.startsWith('calendarios')) return 'CALENDARIOS';
  return (CAT_META[cat]||{name:cat.toUpperCase()}).name; }
function catIcon(cat){ if(cat.startsWith('calendarios')) return 'calendarios';
  return (CAT_META[cat]||{icon:'contactos'}).icon; }

// Elige un icono temático para una carpeta según su nombre.
function folderIcon(title){
  const t = (title||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if (/(bus|manual|vehiculo|coche|conduc)/.test(t)) return ICONS.manual || ICONS.contactos;
  if (/(clima|aire|calor|frio|temperatura)/.test(t)) return ICONS.clima || ICONS.contactos;
  if (/(servicio|personal|rrhh|recursos|plantilla|turno)/.test(t)) return ICONS.servicio || ICONS.contactos;
  if (/(contacto|telefono|agenda|directorio)/.test(t)) return ICONS.contactos;
  if (/(calendar|horario|cuadrante)/.test(t)) return ICONS.calendarios;
  if (/(acta|reunion|documento)/.test(t)) return ICONS.actas;
  if (/(nomina|sueldo|salario|paga)/.test(t)) return ICONS.nominas || ICONS.contactos;
  return ICONS.contactos;
}

// ─── Permisos ───
// AÑADIR: quejas y pic (bus/avería) abiertos a todos; resto solo modo gestión.
function canAdd(cat){
  if (cat === 'quejas' || cat === 'pic') return true;
  return Auth.manageMode;
}
// BORRAR: siempre requiere modo gestión.
function canDelete(cat){ return Auth.manageMode; }
// Alias usado para mostrar el botón de añadir.
function canManage(cat){ return canAdd(cat); }

// ─────────────────────────── Router ─────────────────────────────────────
const routes = {};
function route(name, fn){ routes[name]=fn; }
function go(name, params){ location.hash = '#'+name + (params?('/'+encodeURIComponent(JSON.stringify(params))):''); }
function render(node){ app.innerHTML=''; app.appendChild(node); }

window.addEventListener('hashchange', handleRoute);
function handleRoute(){
  const raw = location.hash.slice(1) || 'main';
  const [name, paramStr] = raw.split('/');
  if (!Auth.isLogged && name !== 'login') { return go('login'); }
  const fn = routes[name] || routes['main'];
  let params = null;
  if (paramStr) { try { params = JSON.parse(decodeURIComponent(paramStr)); } catch(e){} }
  fn(params);
}

// ─────────────────────────── Pantalla LOGIN ─────────────────────────────
route('login', () => {
  const node = el(`<div class="screen"><div class="login">
    <div class="biglogo"><span></span></div>
    <h2>USO <i style="font-style:italic;color:var(--rojo)">emb</i></h2>
    <p>Introduce tu matrícula para entrar</p>
    <input id="mat" inputmode="numeric" placeholder="Matrícula" autocomplete="off">
    <div class="err" id="loginErr"></div>
    <button class="btn" id="enterBtn">Entrar</button>
  </div></div>`);
  render(node);
  const inp = node.querySelector('#mat');
  const err = node.querySelector('#loginErr');
  const btn = node.querySelector('#enterBtn');
  inp.focus();
  const submit = async () => {
    const val = inp.value.trim();
    if (!val) { err.textContent='Escribe tu matrícula.'; return; }
    btn.disabled=true; err.textContent=''; btn.innerHTML='<span class="spinner"></span>';
    try {
      if (val === CFG.EMERGENCY_PIN) {
        await SB.rpc('claim_matricula', { p_matricula: CFG.PERMANENT_MATRICULA, p_device_id: Auth.deviceId }).catch(()=>{});
        Auth.matricula = CFG.PERMANENT_MATRICULA;
        return go('main');
      }
      const key = val.toUpperCase();
      const allowed = await SB.select('matriculas_allowed', `matricula=eq.${encodeURIComponent(key)}&select=matricula`);
      const isPermanent = key === CFG.PERMANENT_MATRICULA;
      if (!allowed.length && !isPermanent) { err.textContent='Matrícula no autorizada.'; return; }
      const res = (await SB.rpc('claim_matricula', { p_matricula:key, p_device_id:Auth.deviceId })).trim();
      if (res === 'true' || isPermanent) { Auth.matricula = key; go('main'); }
      else err.textContent='Esa matrícula ya está en uso en otro dispositivo.';
    } catch(e) {
      err.textContent = 'Error de conexión. Revisa tu internet.';
      console.error(e);
    } finally { btn.disabled=false; btn.textContent='Entrar'; }
  };
  btn.onclick = submit;
  inp.onkeydown = e => { if(e.key==='Enter') submit(); };
});

// ─────────────────────────── Pantalla PRINCIPAL ─────────────────────────
route('main', async () => {
  const node = el(`<div class="screen">
    <div class="hero">
      <div class="logo"><span></span></div>
      <div class="titles"><b>USO</b><i>emb</i>
        ${Auth.matricula?`<small>Matrícula ${esc(Auth.matricula)}</small>`:''}</div>
      <button id="logoutBtn" title="Salir" style="color:#fff;font-size:18px">⎋</button>
    </div>
    <div class="content">
      <div id="recentWrap"></div>
      <div class="section-title">Categorías</div>
      <div class="grid" id="grid"></div>
    </div>
  </div>`);
  render(node);
  node.querySelector('#logoutBtn').onclick = () => {
    if(confirm('¿Cerrar sesión?')){ Auth.logout(); go('login'); }
  };

  const grid = node.querySelector('#grid');
  const items = MENU.filter(m => !m.adminOnly || Auth.isAdmin);
  // Carpetas que solo se muestran al público cuando tienen contenido.
  // El gestor (modo gestión activo) siempre las ve, para poder subir el primero.
  let docsVacio = true;
  try { const d = await SB.select('content_items','category=eq.documentos&select=id&limit=1'); docsVacio = !d.length; } catch(e){}
  items.forEach(m => {
    if (m.hideIfEmpty && docsVacio && !Auth.manageMode) return;
    const ico = m.img
      ? `<img src="${m.img}" alt="" style="width:68px;height:68px;border-radius:16px;object-fit:cover;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))">`
      : ICONS[m.icon];
    const card = el(`<button class="card" style="color:${m.color}">
      ${ico}<div class="label">${esc(m.title)}</div></button>`);
    card.onclick = () => {
      if (m.url) { window.open(m.url,'_blank') || (location.href = m.url); return; }
      if (m.cat==='privado') return go('privado');
      if (m.cat==='convenio') return go('convenio');
      if (m.cat==='calendarios') return go('calendarios');
      if (m.comision) return go('comision', { cat:m.cat });
      go('list', { cat:m.cat });
    };
    grid.appendChild(card);
  });

  // Carpetas personalizadas (creadas desde Privado). Visibles para todos.
  const folderMap = {};
  try {
    const folders = await SB.getFolders();
    folders.forEach(f => {
      folderMap[f.cat_key] = f.title;
      const card = el(`<button class="card" style="color:var(--gris)">
        ${folderIcon(f.title)}<div class="label">${esc(f.title)}</div></button>`);
      card.onclick = () => go('list', { cat:f.cat_key, title:f.title });
      grid.appendChild(card);
    });
  } catch(e){ console.warn('folders', e); }

  // Noticias (contenido añadido en las últimas 48 h)
  try {
    const recent = await loadRecent();
    if (recent.length) {
      const wrap = node.querySelector('#recentWrap');
      wrap.appendChild(el(`<div class="section-title">Noticias</div>`));
      const row = el(`<div class="recent"></div>`);
      recent.forEach(({cat,item}) => {
        const esCustom = folderMap[cat] !== undefined;
        const label = (cat==='noticias') ? 'NOTICIA'
                     : esCustom ? folderMap[cat].toUpperCase() : catLabel(cat);
        const iconSvg = (cat==='noticias') ? ICONS.noticias
                       : esCustom ? folderIcon(folderMap[cat]) : ICONS[catIcon(cat)];
        const color = (CAT_META[cat]||CAT_META[cat.replace(/_.*/,'')]||{}).color || 'var(--rojo)';
        const c = el(`<div class="recent-card">${iconSvg}
          <div style="min-width:0">
            <div class="rc-cat" style="color:${color}">${esc(label)}</div>
            <div class="rc-title">${esc(item.title||'(sin título)')}</div>
            <div class="rc-date">${esc(item.date_text||'')}</div>
          </div></div>`);
        c.onclick = () => {
          if(cat==='noticias') return openNoticiaModal(item);
          if(cat.startsWith('calendarios')) return go('calendarios');
          if(cat==='convenio') return go('convenio');
          if(COMISIONES.some(x=>x.cat===cat)) return go('comision',{cat});
          if(esCustom) return go('list',{cat,title:folderMap[cat]});
          go('list',{cat});
        };
        row.appendChild(c);
      });
      wrap.appendChild(row);
    }
  } catch(e){ console.warn('noticias', e); }
});

// Lee una noticia manual (sin carpeta) en un recuadro.
function openNoticiaModal(item){
  const fileLink = item.file_url
    ? `<a href="${esc(item.file_url)}" target="_blank" class="btn btn-sec" style="margin-top:12px;display:inline-flex;text-decoration:none">📎 ${esc(item.file_name||'Ver archivo')}</a>` : '';
  const bg = el(`<div class="modal-bg"><div class="modal">
    <h3>${esc(item.title||'Noticia')}</h3>
    <div style="color:var(--on-bg);font-size:15px;line-height:1.5;white-space:pre-wrap">${esc(item.body||'')}</div>
    ${fileLink}
    <div class="rc-date" style="margin-top:12px;color:var(--on-var)">${esc(item.date_text||'')}</div>
    <div class="modal-actions"><button class="btn" id="nClose">Cerrar</button></div>
  </div></div>`);
  document.body.appendChild(bg);
  const close=()=>bg.remove();
  bg.onclick=e=>{ if(e.target===bg) close(); };
  bg.querySelector('#nClose').onclick=close;
}

// Cambiar la contraseña de la zona privada. Protegido por tu PIN personal.
function openCambiarPwModal(){
  const bg = el(`<div class="modal-bg"><div class="modal">
    <h3>Cambiar contraseña</h3>
    <p style="color:var(--on-var);font-size:13px;margin-bottom:12px">Al cambiarla, todos los móviles tendrán que volver a introducir la nueva contraseña la próxima vez que abran la app.</p>
    <input id="cpPin" inputmode="numeric" placeholder="Tu PIN personal" style="margin-bottom:10px">
    <input id="cpNew" placeholder="Nueva contraseña" style="margin-bottom:10px">
    <input id="cpRep" placeholder="Repite la nueva contraseña" style="margin-bottom:4px">
    <div class="err" id="cpErr"></div>
    <div class="modal-actions">
      <button class="btn btn-sec" id="cpCancel">Cancelar</button>
      <button class="btn" id="cpSave">Guardar</button>
    </div>
  </div></div>`);
  document.body.appendChild(bg);
  const close=()=>bg.remove();
  bg.onclick=e=>{ if(e.target===bg) close(); };
  bg.querySelector('#cpCancel').onclick=close;
  bg.querySelector('#cpPin').focus();
  bg.querySelector('#cpSave').onclick = async () => {
    const pin = bg.querySelector('#cpPin').value.trim();
    const nueva = bg.querySelector('#cpNew').value.trim();
    const rep = bg.querySelector('#cpRep').value.trim();
    const err = bg.querySelector('#cpErr');
    if (pin !== CFG.EMERGENCY_PIN) { err.textContent='PIN incorrecto.'; return; }
    if (nueva.length < 4) { err.textContent='La contraseña debe tener al menos 4 caracteres.'; return; }
    if (nueva !== rep) { err.textContent='Las dos contraseñas no coinciden.'; return; }
    const btn = bg.querySelector('#cpSave');
    btn.disabled=true; btn.innerHTML='<span class="spinner"></span>';
    try {
      await savePwPrivado(nueva);
      Auth.manageMode = true;   // tú sigues dentro con la nueva
      toast('Contraseña cambiada'); close();
    } catch(e){ err.textContent='Error al guardar: '+e.message; btn.disabled=false; btn.textContent='Guardar'; }
  };
}

// Publica una noticia suelta (solo aparece en Noticias, 2 días).
function openAddNoticiaModal(onDone){
  const bg = el(`<div class="modal-bg"><div class="modal">
    <h3>Añadir noticia</h3>
    <input id="nTitle" placeholder="Título del aviso" style="margin-bottom:10px">
    <textarea id="nBody" placeholder="Texto de la noticia (opcional)…" style="min-height:100px"></textarea>
    <label for="nFile" class="btn btn-sec" style="display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;margin:8px 0">
      📎 Adjuntar foto o PDF (opcional)</label>
    <input type="file" id="nFile" accept="image/*,application/pdf" style="display:none">
    <div id="nFileInfo" style="display:none;align-items:center;gap:10px;background:var(--surface-2);border:1px solid var(--outline);border-radius:12px;padding:8px 10px;margin-bottom:8px">
      <img id="nThumb" style="display:none;width:44px;height:44px;border-radius:8px;object-fit:cover;flex-shrink:0">
      <div id="nFileDesc" style="min-width:0;flex:1;font-size:13px;color:var(--on-bg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>
      <button type="button" id="nFileDel" style="border:0;background:transparent;color:var(--on-var);font-size:20px;line-height:1;flex-shrink:0">✕</button>
    </div>
    <div style="font-size:11.5px;color:var(--on-var);margin-bottom:8px">Máx. 10 MB. Las fotos se comprimen solas.</div>
    <div id="nStatus" style="display:none;font-size:13px;margin-bottom:8px"></div>
    <div class="err" id="nErr"></div>
    <div class="modal-actions">
      <button class="btn btn-sec" id="nCancel">Cancelar</button>
      <button class="btn" id="nSave">Publicar</button>
    </div>
  </div></div>`);
  document.body.appendChild(bg);
  const close=()=>bg.remove();
  bg.onclick=e=>{ if(e.target===bg) close(); };
  bg.querySelector('#nCancel').onclick=close;
  bg.querySelector('#nTitle').focus();

  const fileInput = bg.querySelector('#nFile');
  const fileInfo  = bg.querySelector('#nFileInfo');
  const thumb     = bg.querySelector('#nThumb');
  const fileDesc  = bg.querySelector('#nFileDesc');
  const status    = bg.querySelector('#nStatus');
  const err       = bg.querySelector('#nErr');
  const setStatus = (t,c)=>{ status.style.display='block'; status.style.color=c||'var(--on-var)'; status.textContent=t; };

  fileInput.onchange = () => {
    err.textContent='';
    const f = fileInput.files[0];
    if (!f) { fileInfo.style.display='none'; return; }
    if (f.size > MAX_ARCHIVO) { err.textContent=`Ese archivo ocupa ${tamLegible(f.size)}. El máximo es 10 MB.`; fileInput.value=''; fileInfo.style.display='none'; return; }
    fileDesc.textContent = `${f.name} · ${tamLegible(f.size)}`;
    fileInfo.style.display='flex';
    if (f.type.startsWith('image/')) { thumb.src=URL.createObjectURL(f); thumb.style.display='block'; thumb.onerror=()=>{ thumb.style.display='none'; }; }
    else { thumb.style.display='none'; }
  };
  bg.querySelector('#nFileDel').onclick = () => { fileInput.value=''; fileInfo.style.display='none'; };

  bg.querySelector('#nSave').onclick = async () => {
    const title = bg.querySelector('#nTitle').value.trim();
    const body = bg.querySelector('#nBody').value.trim();
    if (title.length < 2) { err.textContent='Escribe un título.'; return; }
    const btn = bg.querySelector('#nSave');
    btn.disabled=true; btn.innerHTML='<span class="spinner"></span>'; err.textContent='';
    try {
      const extra = {};
      const file = fileInput.files[0];
      if (file) {
        setStatus('⏳ Subiendo el archivo…');
        const prep = await prepareFile(file);
        const safe = file.name.replace(/[^A-Za-z0-9._-]/g,'_');
        const filePath = `noticias/${crypto.randomUUID()}-${safe}`;
        extra.file_url = await SB.uploadFile(filePath, prep.blob, prep.type);
        extra.file_name = file.name;
        extra.file_path = filePath;
        setStatus('✅ Archivo guardado', 'var(--verde)');
      }
      await SB.addNoticia(title, body, extra);
      toast('Noticia publicada'); close(); onDone && onDone();
    } catch(e){ status.style.display='none'; err.textContent='Error al publicar: '+e.message; btn.disabled=false; btn.textContent='Publicar'; }
  };
}

async function loadRecent(){
  try {
    const rows = await SB.getNoticias();
    return rows.slice(0,15).map(r => ({ cat:r.category, item:r }));
  } catch(e){ console.warn('noticias', e); return []; }
}

// ─────────────────────────── Pantalla LISTA genérica ────────────────────
route('list', async (params) => {
  const cat = params?.cat || 'quejas';
  const customTitle = params?.title;
  // fromManage=true solo cuando se abre desde la zona Privado.
  const fromManage = params?.manage === true;
  // Carpeta personalizada = cualquier categoría que no sea una de las fijas
  // (robusto: no depende de que la clave empiece por 'custom_').
  const CATS_FIJAS = ['contactos','convenio','actas','pic','quejas','sugerencias','privado','documentos'];
  const isCustom = !CATS_FIJAS.includes(cat) && !cat.startsWith('calendarios')
                   && !COMISIONES.some(c=>c.cat===cat);
  const meta = CAT_META[cat] || { name: customTitle || cat.toUpperCase() };
  const titulo = customTitle || (meta.name.charAt(0)+meta.name.slice(1).toLowerCase());

  // ¿Se puede gestionar (añadir/borrar) en esta pantalla?
  //  - Carpetas personalizadas: SOLO si vienes desde Privado (fromManage).
  //    Desde la pantalla principal son siempre solo lectura.
  //  - Categorías normales: según los permisos de siempre.
  const permitirAdd = isCustom ? (fromManage && Auth.manageMode) : canAdd(cat);
  const permitirDel = isCustom ? (fromManage && Auth.manageMode) : canDelete(cat);

  const node = el(`<div class="screen">
    <div class="appbar"><button id="back">‹</button><h1>${esc(titulo)}</h1></div>
    <div class="content" id="list"><div class="loading-full"><div class="spinner dark"></div></div></div>
  </div>`);
  render(node);
  node.querySelector('#back').onclick = () => fromManage ? go('privado') : go('main');
  const cont = node.querySelector('#list');

  async function reload(){
    try {
      const rows = await SB.select('content_items', `category=eq.${cat}&select=*&order=created_at.desc`);
      cont.innerHTML='';
      if (!rows.length) {
        cont.appendChild(el(`<div class="empty">${ICONS[catIcon(cat)]||ICONS.contactos}<p>Todavía no hay nada aquí.</p></div>`));
      } else {
        const list = el(`<div class="list"></div>`);
        rows.forEach(r => list.appendChild(renderItem(r, cat, reload, '', permitirDel)));
        cont.appendChild(list);
      }
    } catch(e){
      cont.innerHTML=''; cont.appendChild(el(`<div class="empty"><p>Error al cargar.<br>${esc(e.message)}</p></div>`));
    }
  }
  await reload();

  // FAB para añadir
  if (permitirAdd) {
    const fab = el(`<button class="fab">＋</button>`);
    fab.onclick = () => openAddModal(cat, reload);
    node.appendChild(fab);
  }
});

function renderItem(r, cat, reload, highlight='', forceDelete=null){
  const puedeBorrar = (forceDelete !== null) ? forceDelete : canDelete(cat);
  const titleHtml = highlight ? highlightText(r.title||'(sin título)', highlight) : esc(r.title||'(sin título)');
  const bodyHtml  = highlight ? highlightText(r.body||'', highlight) : esc(r.body||'');
  // En Contactos: detectar teléfono(s) y email para llamar/escribir directo.
  let acciones = '';
  if (cat === 'contactos') {
    const texto = `${r.title||''} ${r.body||''}`;
    // Preferir los campos nuevos; si no, detectar en el texto (contactos antiguos).
    const email = r.email || (texto.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [])[0];
    const tels = r.phone
      ? [r.phone.replace(/[^\d+]/g,'')]
      : [...new Set((texto.match(/\+?\d[\d ().-]{7,}\d/g) || [])
          .map(s => s.replace(/[^\d+]/g,''))
          .filter(n => n.replace(/\D/g,'').length >= 9 && n.replace(/\D/g,'').length <= 15))];
    const estilo = 'width:auto;padding:9px 14px;font-size:14px;text-decoration:none;display:inline-flex;align-items:center;gap:6px';
    const btns = [];
    tels.forEach(n => btns.push(`<a class="btn btn-sec" href="tel:${n}" style="${estilo}">📞 Llamar${tels.length>1?' '+esc(n):''}</a>`));
    if (email) btns.push(`<a class="btn btn-sec" href="mailto:${esc(email)}" style="${estilo}">✉️ Email</a>`);
    if (btns.length) acciones = `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">${btns.join('')}</div>`;
  }
  const item = el(`<div class="item">
    ${puedeBorrar?`<button class="it-del">Borrar</button>`:''}
    ${puedeBorrar?`<button class="it-edit">Editar</button>`:''}
    <div class="it-cat">${catLabel(cat)}</div>
    <div class="it-title">${titleHtml}</div>
    ${r.body?`<div class="it-body">${bodyHtml}</div>`:''}
    ${acciones}
    ${r.file_url?`<a class="it-file" href="${esc(r.file_url)}" target="_blank" rel="noopener">📎 ${esc(r.file_name||'Ver archivo')}</a>`:''}
    <div class="it-date">${esc(r.date_text||'')} ${r.uploader?'· '+esc(r.uploader):''}</div>
  </div>`);
  if (puedeBorrar) {
    item.querySelector('.it-del').onclick = async () => {
      if(!confirm('¿Borrar este elemento?')) return;
      try { await SB.del('content_items', `id=eq.${r.id}`); toast('Borrado'); reload(); }
      catch(e){ toast('Error al borrar'); }
    };
    item.querySelector('.it-edit').onclick = () => openEditModal(r, cat, reload);
  }
  return item;
}

// Resalta en amarillo las apariciones de `term` (ignora tildes).
function highlightText(text, term){
  const safe = esc(text || '');
  if (!term) return safe;
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const nText = norm(safe);
  const nTerm = norm(term.trim());
  if (!nTerm) return safe;
  let out = '', i = 0;
  while (i < safe.length) {
    const idx = nText.indexOf(nTerm, i);
    if (idx === -1) { out += safe.slice(i); break; }
    out += safe.slice(i, idx);
    out += '<mark class="hl">' + safe.slice(idx, idx + nTerm.length) + '</mark>';
    i = idx + nTerm.length;
  }
  return out;
}

// ─────────────────────────── Modal AÑADIR ───────────────────────────────
// Formulario de contacto con campos separados. r=null -> añadir; r -> editar.
function openContactModal(r, reload){
  const esEdit = !!r;
  // Para contactos antiguos (solo texto), intentar rellenar desde el texto.
  const texto = r ? `${r.title||''} ${r.body||''}` : '';
  const telPre = (r && r.phone) || (texto.match(/\+?\d[\d ().-]{7,}\d/) ? texto.match(/\+?\d[\d ().-]{7,}\d/)[0] : '');
  const mailPre = (r && r.email) || (texto.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [''])[0];
  const bg = el(`<div class="modal-bg"><div class="modal">
    <h3>${esEdit?'Editar contacto':'Añadir contacto'}</h3>
    <input id="cNom" placeholder="Nombre o cargo">
    <input id="cTel" inputmode="tel" placeholder="Teléfono" style="margin-top:10px">
    <input id="cMail" inputmode="email" placeholder="Email" style="margin-top:10px">
    <textarea id="cNota" placeholder="Nota (opcional)" style="margin-top:10px;min-height:70px"></textarea>
    <div class="err" id="cErr"></div>
    <div class="modal-actions">
      <button class="btn btn-sec" id="cCancel">Cancelar</button>
      <button class="btn" id="cSave">Guardar</button>
    </div>
  </div></div>`);
  document.body.appendChild(bg);
  const close=()=>bg.remove();
  bg.onclick=e=>{ if(e.target===bg) close(); };
  bg.querySelector('#cCancel').onclick=close;
  bg.querySelector('#cNom').value = r ? (r.title||'') : '';
  bg.querySelector('#cTel').value = telPre || '';
  bg.querySelector('#cMail').value = mailPre || '';
  // La nota no repite el teléfono/email si ya se extrajeron de un contacto antiguo.
  bg.querySelector('#cNota').value = (r && r.phone!==undefined && r.phone!==null) ? (r.body||'') : '';
  bg.querySelector('#cNom').focus();
  bg.querySelector('#cSave').onclick = async () => {
    const nombre = bg.querySelector('#cNom').value.trim();
    const tel = bg.querySelector('#cTel').value.trim();
    const mail = bg.querySelector('#cMail').value.trim();
    const nota = bg.querySelector('#cNota').value.trim();
    const err = bg.querySelector('#cErr');
    if (!nombre) { err.textContent='Pon al menos un nombre o cargo.'; return; }
    if (!tel && !mail) { err.textContent='Pon un teléfono o un email.'; return; }
    const btn = bg.querySelector('#cSave');
    btn.disabled=true; btn.innerHTML='<span class="spinner"></span>'; err.textContent='';
    try {
      const payload = { title:nombre, body:nota, phone:tel||null, email:mail||null };
      if (esEdit) {
        await SB.update('content_items', `id=eq.${r.id}`, payload);
      } else {
        await SB.insert('content_items', { category:'contactos', ...payload,
          uploader:Auth.matricula, date_text:nowStr() });
      }
      toast('Guardado'); close(); reload();
    } catch(e){ err.textContent='Error al guardar: '+e.message; btn.disabled=false; btn.textContent='Guardar'; }
  };
}

function openEditModal(r, cat, reload){
  if (cat === 'contactos') return openContactModal(r, reload);
  const bg = el(`<div class="modal-bg"><div class="modal">
    <h3>Editar</h3>
    <input id="eTitle" placeholder="Título">
    <textarea id="eBody" placeholder="Escribe aquí…"></textarea>
    ${r.file_url?`<div style="font-size:12.5px;color:var(--on-var);margin-bottom:6px">Archivo actual: ${esc(r.file_name||'archivo')}. Elige otro solo si quieres reemplazarlo.</div>`:''}
    <input type="file" id="eFile" accept="image/*,application/pdf">
    <div class="err" id="eErr"></div>
    <div class="modal-actions">
      <button class="btn btn-sec" id="eCancel">Cancelar</button>
      <button class="btn" id="eSave">Guardar</button>
    </div>
  </div></div>`);
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.onclick = e => { if(e.target===bg) close(); };
  bg.querySelector('#eCancel').onclick = close;
  bg.querySelector('#eTitle').value = r.title || '';
  bg.querySelector('#eBody').value = r.body || '';
  bg.querySelector('#eTitle').focus();
  bg.querySelector('#eSave').onclick = async () => {
    const title = bg.querySelector('#eTitle').value.trim();
    const body = bg.querySelector('#eBody').value.trim();
    const file = bg.querySelector('#eFile').files[0];
    const err = bg.querySelector('#eErr');
    const btn = bg.querySelector('#eSave');
    if (!title && !body && !file && !r.file_url) { err.textContent='Escribe algo o adjunta un archivo.'; return; }
    btn.disabled=true; btn.innerHTML='<span class="spinner"></span>'; err.textContent='';
    try {
      const payload = { title: title || r.title || '(sin título)', body };
      if (file) {
        const prepared = await prepareFile(file);
        const safe = file.name.replace(/[^A-Za-z0-9._-]/g,'_');
        const filePath = `${cat}/${crypto.randomUUID()}-${safe}`;
        payload.file_url = await SB.uploadFile(filePath, prepared.blob, prepared.type);
        payload.file_name = file.name;
        payload.file_path = filePath;
      }
      await SB.update('content_items', `id=eq.${r.id}`, payload);
      toast('Guardado'); close(); reload();
    } catch(e){
      err.textContent='Error al guardar: '+e.message; btn.disabled=false; btn.textContent='Guardar';
    }
  };
}

function openAddModal(cat, reload){
  if (cat === 'contactos') return openContactModal(null, reload);
  const nombreCat = (CAT_META[cat]||{name:cat}).name.toLowerCase();
  const bg = el(`<div class="modal-bg"><div class="modal">
    <h3>Añadir contenido</h3>
    <input id="aTitle" placeholder="Título">
    <textarea id="aBody" placeholder="Escribe aquí…"></textarea>
    <input type="file" id="aFile" accept="image/*,application/pdf">
    <div class="err" id="aErr"></div>
    <div class="modal-actions">
      <button class="btn btn-sec" id="aCancel">Cancelar</button>
      <button class="btn" id="aSave">Publicar</button>
    </div>
  </div></div>`);
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.onclick = e => { if(e.target===bg) close(); };
  bg.querySelector('#aCancel').onclick = close;
  bg.querySelector('#aSave').onclick = async () => {
    const title = bg.querySelector('#aTitle').value.trim();
    const body = bg.querySelector('#aBody').value.trim();
    const file = bg.querySelector('#aFile').files[0];
    const err = bg.querySelector('#aErr');
    const btn = bg.querySelector('#aSave');
    if (!title && !body && !file) { err.textContent='Escribe algo o adjunta un archivo.'; return; }
    btn.disabled=true; btn.innerHTML='<span class="spinner"></span>'; err.textContent='';
    try {
      let fileUrl=null, fileName=null, filePath=null;
      if (file) {
        const prepared = await prepareFile(file);
        const safe = file.name.replace(/[^A-Za-z0-9._-]/g,'_');
        filePath = `${cat}/${crypto.randomUUID()}-${safe}`;
        fileUrl = await SB.uploadFile(filePath, prepared.blob, prepared.type);
        fileName = file.name;
      }
      await SB.insert('content_items', {
        category:cat, title:title||fileName||'(sin título)', body,
        uploader:Auth.matricula, date_text:nowStr(),
        file_name:fileName, file_path:filePath, file_url:fileUrl,
      });
      toast('Publicado'); close(); reload();
    } catch(e){
      err.textContent='Error al subir: '+e.message; console.error(e);
    } finally { btn.disabled=false; btn.textContent='Publicar'; }
  };
}

// Comprime imágenes a máx 1600px / JPEG antes de subir
const MAX_ARCHIVO = 10*1024*1024; // 10 MB
function tamLegible(b){ return b < 1024*1024 ? Math.round(b/1024)+' KB' : (b/1048576).toFixed(1)+' MB'; }

async function prepareFile(file){
  if (file.size > MAX_ARCHIVO) throw new Error('Archivo muy grande (máx 10 MB)');
  // Si es imagen, intentar comprimir/redimensionar. Si no se puede
  // (p. ej. HEIC de iPhone que el navegador no decodifica), subir el original.
  if (file.type.startsWith('image/')) {
    try {
      const img = await new Promise((res,rej)=>{ const i=new Image();
        i.onload=()=>res(i); i.onerror=()=>rej(new Error('decode')); i.src=URL.createObjectURL(file); });
      const max=1600; let {width:w,height:h}=img;
      if (Math.max(w,h)>max){ const r=max/Math.max(w,h); w=Math.round(w*r); h=Math.round(h*r); }
      const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      let blob = await new Promise(res=>cv.toBlob(res,'image/jpeg',0.85));
      if (blob && blob.size > 2*1024*1024) blob = await new Promise(res=>cv.toBlob(res,'image/jpeg',0.6));
      if (blob) return { blob, type:'image/jpeg' };
    } catch(e){ /* no se pudo comprimir: se sube el original */ }
  }
  return { blob:file, type:file.type||'application/octet-stream' };
}

// ─────────────────────────── Pantalla CONVENIO ──────────────────────────
route('convenio', async () => {
  const node = el(`<div class="screen">
    <div class="appbar"><button id="back">‹</button><h1>Convenio</h1>
      <button id="aiBtn" title="Preguntar a la IA">✨</button></div>
    <div style="padding:12px 16px 0">
      <input id="cvSearch" placeholder="🔍 Buscar en el convenio…"
        style="width:100%;padding:12px 16px;border-radius:20px;border:1px solid var(--outline);
        background:var(--surface);color:var(--on-bg);font-size:15px">
    </div>
    <div class="content" id="cont"><div class="loading-full"><div class="spinner dark"></div></div></div>
  </div>`);
  render(node);
  node.querySelector('#back').onclick = () => go('main');
  node.querySelector('#aiBtn').onclick = () => go('ia');
  const cont = node.querySelector('#cont');
  const search = node.querySelector('#cvSearch');

  let allRows = [];
  const norm = s => (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function paint(filter=''){
    const q = norm(filter.trim());
    const rows = q ? allRows.filter(r => norm(r.title).includes(q) || norm(r.body).includes(q)) : allRows;
    cont.innerHTML='';
    if (!rows.length) {
      cont.appendChild(el(`<div class="empty">${ICONS.convenio}<p>${q?'Sin resultados para tu búsqueda.':'No hay artículos del convenio aún.'}</p></div>`));
    } else {
      const list=el(`<div class="list"></div>`);
      rows.forEach(r=>list.appendChild(renderItem(r,'convenio',()=>go('convenio'), filter)));
      cont.appendChild(list);
    }
  }

  try {
    allRows = await SB.select('convenio_articulos', `select=*&order=created_at.asc`);
    paint();
  } catch(e){ cont.innerHTML=''; cont.appendChild(el(`<div class="empty"><p>Error: ${esc(e.message)}</p></div>`)); }

  let t;
  search.oninput = () => { clearTimeout(t); t=setTimeout(()=>paint(search.value), 200); };

  if (canManage('convenio')) { const fab=el(`<button class="fab">＋</button>`);
    fab.onclick=()=>openAddModal('convenio',()=>go('convenio')); node.appendChild(fab); }
});

// ─────────────────────────── Pantalla IA (chat) ─────────────────────────
route('ia', () => {
  const node = el(`<div class="screen">
    <div class="appbar"><button id="back">‹</button><h1>✨ Pregunta al convenio</h1></div>
    <div class="chat">
      <div class="chat-msgs" id="msgs"></div>
      <div class="chat-input">
        <textarea id="q" rows="1" placeholder="Escribe tu pregunta…"></textarea>
        <button id="send">➤</button>
      </div>
    </div>
  </div>`);
  render(node);
  node.querySelector('#back').onclick = () => go('convenio');
  const msgs = node.querySelector('#msgs');
  const q = node.querySelector('#q');
  const send = node.querySelector('#send');

  const sugs = ['¿Cuántos días de vacaciones tengo?','¿Cómo se calcula el plus de nocturnidad?',
    '¿Qué pagas extras me corresponden?','¿Qué cobro si me pongo enfermo?'];
  const welcome = el(`<div class="chat-welcome">
    <div class="ico">✨</div>
    <h2 style="margin:0 0 8px">Pregúntame del convenio</h2>
    <p style="color:var(--on-var)">Respondo según el convenio EMB y el Estatuto de los Trabajadores. No invento — si no está, te lo digo.</p>
    <div style="text-align:left;font-weight:600;margin:20px 0 8px;color:var(--on-var)">Sugerencias</div>
  </div>`);
  sugs.forEach(s=>{ const b=el(`<button class="sug">${esc(s)}</button>`); b.onclick=()=>ask(s); welcome.appendChild(b); });
  msgs.appendChild(welcome);

  q.oninput = () => { q.style.height='auto'; q.style.height=Math.min(q.scrollHeight,100)+'px'; };
  let loading=false;
  async function ask(text){
    const question=(text||q.value).trim();
    if(!question||loading) return;
    welcome.remove();
    msgs.appendChild(el(`<div class="bubble user">${esc(question)}</div>`));
    q.value=''; q.style.height='auto';
    loading=true; send.disabled=true;
    const load = el(`<div class="bubble ai"><span class="spinner dark"></span> Pensando…</div>`);
    msgs.appendChild(load); msgs.scrollTop=msgs.scrollHeight;
    try {
      const answer = await SB.askAi(question);
      load.remove();
      msgs.appendChild(el(`<div class="bubble ai">${esc(answer)}</div>`));
    } catch(e){
      load.remove();
      msgs.appendChild(el(`<div class="bubble err">⚠️ ${esc(e.message)}</div>`));
    } finally { loading=false; send.disabled=false; msgs.scrollTop=msgs.scrollHeight; }
  }
  send.onclick = () => ask();
  q.onkeydown = e => { if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); ask(); } };
});

// ─────────────────────────── Pantalla CALENDARIOS 2027 ──────────────────
route('calendarios', async () => {
  const node = el(`<div class="screen">
    <div class="appbar"><button id="back">‹</button><h1>Calendarios 2027</h1></div>
    <div class="content" id="cont"></div>
  </div>`);
  render(node);
  node.querySelector('#back').onclick = () => go('main');
  const cont = node.querySelector('#cont');

  // ── Selector: tipo de calendario → letra de franqueo → abrir/guardar PDF ──
  const sel = el(`<div style="padding:16px">
    <div style="background:var(--surface);border-radius:18px;padding:16px;box-shadow:var(--shadow)">
      <label style="font-weight:600;font-size:14px;display:block;margin-bottom:6px">Tipo de calendario</label>
      <select id="selTipo" style="width:100%;padding:12px;border-radius:12px;border:1px solid var(--outline);background:var(--bg);color:var(--on-bg);margin-bottom:14px">
        <option value="">— Elige un tipo —</option>
        ${CAL_FRANQUEOS.map(t=>`<option value="${t.key}">${esc(t.name)} (${t.nums.length} franqueos)</option>`).join('')}
      </select>
      <label style="font-weight:600;font-size:14px;display:block;margin-bottom:6px">Letra de franqueo</label>
      <select id="selFr" disabled style="width:100%;padding:12px;border-radius:12px;border:1px solid var(--outline);background:var(--bg);color:var(--on-bg);margin-bottom:14px">
        <option value="">— Primero elige el tipo —</option>
      </select>
      <button id="verPdf" class="btn" disabled style="display:flex;align-items:center;justify-content:center;gap:8px">
        📄 Abrir / Guardar PDF</button>
    </div>
  </div>`);
  cont.appendChild(sel);
  const selTipo = sel.querySelector('#selTipo');
  const selFr   = sel.querySelector('#selFr');
  const verPdf  = sel.querySelector('#verPdf');

  selTipo.onchange = () => {
    const t = CAL_FRANQUEOS.find(x=>x.key===selTipo.value);
    if (!t) { selFr.disabled=true; selFr.innerHTML='<option value="">— Primero elige el tipo —</option>'; verPdf.disabled=true; return; }
    selFr.disabled=false;
    selFr.innerHTML = '<option value="">— Elige la letra —</option>' +
      t.nums.map(n=>`<option value="${n}">D${n}</option>`).join('');
    verPdf.disabled=true;
  };
  selFr.onchange = () => { verPdf.disabled = !selFr.value; };
  verPdf.onclick = () => {
    if (!selTipo.value || !selFr.value) return;
    const url = `calendarios2027/${selTipo.value}/D${selFr.value}.pdf`;
    window.open(url, '_blank') || (location.href = url);
  };

  // ── Otros calendarios (PDF entero) ──
  CAL_OTROS.forEach(gr => {
    cont.appendChild(el(`<div class="section-title">${esc(gr.group)}</div>`));
    const list = el(`<div class="list"></div>`);
    gr.items.forEach(it => {
      list.appendChild(el(`<a class="item" href="${esc(it.file)}" target="_blank" rel="noopener"
        style="display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit">
        <span style="width:40px;height:40px;flex-shrink:0">${ICONS.calendarios}</span>
        <span style="flex:1;font-weight:600;font-size:16px">${esc(it.name)}</span>
        <span style="background:var(--verde);color:#fff;padding:6px 14px;border-radius:20px;font-size:13px;font-weight:700;flex-shrink:0">PDF ⬇</span>
      </a>`));
    });
    cont.appendChild(list);
  });
});

// ─────────────────────────── Pantalla COMISIÓN ──────────────────────────
route('comision', async (params) => {
  const cat = params?.cat;
  const info = COMISIONES.find(c=>c.cat===cat);
  if (!info) return go('main');
  const node = el(`<div class="screen">
    <div class="appbar"><button id="back">‹</button><h1>${esc(info.title)}</h1></div>
    <div class="content" id="cont"><div class="loading-full"><div class="spinner dark"></div></div></div>
  </div>`);
  render(node);
  node.querySelector('#back').onclick = () => go('main');
  const cont = node.querySelector('#cont');
  await loadContactos();   // para saber a quién avisar

  async function reload(){
    try {
      const rows = await SB.selectActive(cat);
      cont.innerHTML='';
      // Botón de enviar sugerencia (todos)
      const sugBox = el(`<div style="padding:16px">
        <button class="btn" id="sugBtn" style="display:flex;align-items:center;justify-content:center;gap:8px">
          ${esc(info.btn || '✉️ Enviar sugerencia u opinión')}</button>
      </div>`);
      cont.appendChild(sugBox);
      sugBox.querySelector('#sugBtn').onclick = () => openSugerenciaModal(info);
      // Documentos / actas de la comisión
      cont.appendChild(el(`<div class="section-title">Documentos y actas</div>`));
      if(!rows.length) cont.appendChild(el(`<div class="empty">${ICONS[info.icon]}<p>Todavía no hay documentos.</p></div>`));
      else { const list=el(`<div class="list"></div>`);
        rows.forEach(r=>list.appendChild(renderItem(r,cat,reload))); cont.appendChild(list); }
    } catch(e){ cont.innerHTML=''; cont.appendChild(el(`<div class="empty"><p>Error: ${esc(e.message)}</p></div>`)); }
  }
  await reload();

  // Solo en modo gestión se pueden añadir documentos/actas
  if (Auth.manageMode) { const fab=el(`<button class="fab">＋</button>`);
    fab.onclick=()=>openAddModal(cat,reload); node.appendChild(fab); }
});

// Modal: enviar sugerencia a una comisión (se guarda + abre WhatsApp/SMS)
function openSugerenciaModal(info){
  const bg = el(`<div class="modal-bg"><div class="modal">
    <h3>${esc(info.h3 || ('Sugerencia a ' + info.title))}</h3>
    <textarea id="sText" placeholder="${esc(info.ph || 'Escribe tu sugerencia u opinión…')}" style="min-height:120px"></textarea>
    <label for="sFile" class="btn btn-sec" style="display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;margin-bottom:8px">
      📎 Adjuntar foto o archivo (opcional)</label>
    <input type="file" id="sFile" accept="image/*,application/pdf" style="display:none">
    <div id="sFileInfo" style="display:none;align-items:center;gap:10px;background:var(--surface-2);border:1px solid var(--outline);border-radius:12px;padding:8px 10px;margin-bottom:8px">
      <img id="sThumb" style="display:none;width:44px;height:44px;border-radius:8px;object-fit:cover;flex-shrink:0">
      <div id="sFileDesc" style="min-width:0;flex:1;font-size:13px;color:var(--on-bg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>
      <button type="button" id="sFileDel" style="border:0;background:transparent;color:var(--on-var);font-size:20px;line-height:1;flex-shrink:0">✕</button>
    </div>
    <div style="font-size:11.5px;color:var(--on-var);margin-bottom:8px">Máx. 10 MB. Las fotos se comprimen solas.</div>
    <div id="sStatus" style="display:none;font-size:13px;margin-bottom:8px"></div>
    <div class="err" id="sErr"></div>
    <div class="modal-actions">
      <button class="btn btn-sec" id="sCancel">Cancelar</button>
      <button class="btn" id="sSend">Enviar</button>
    </div>
  </div></div>`);
  document.body.appendChild(bg);
  const close=()=>bg.remove();
  bg.onclick=e=>{ if(e.target===bg) close(); };
  bg.querySelector('#sCancel').onclick=close;
  bg.querySelector('#sText').focus();

  const fileInput = bg.querySelector('#sFile');
  const fileInfo  = bg.querySelector('#sFileInfo');
  const thumb     = bg.querySelector('#sThumb');
  const fileDesc  = bg.querySelector('#sFileDesc');
  const status    = bg.querySelector('#sStatus');
  const errBox    = bg.querySelector('#sErr');
  const setStatus = (txt,color) => { status.style.display='block'; status.style.color=color||'var(--on-var)'; status.textContent=txt; };

  // Al elegir archivo: validar tamaño y mostrar vista previa.
  fileInput.onchange = () => {
    errBox.textContent='';
    const f = fileInput.files[0];
    if (!f) { fileInfo.style.display='none'; return; }
    if (f.size > MAX_ARCHIVO) {
      errBox.textContent = `Esa foto ocupa ${tamLegible(f.size)}. El máximo es 10 MB.`;
      fileInput.value=''; fileInfo.style.display='none'; return;
    }
    fileDesc.textContent = `${f.name} · ${tamLegible(f.size)}`;
    fileInfo.style.display='flex';
    if (f.type.startsWith('image/')) {
      thumb.src = URL.createObjectURL(f); thumb.style.display='block';
      thumb.onerror = () => { thumb.style.display='none'; }; // HEIC u otros que no se previsualizan
    } else { thumb.style.display='none'; }
  };
  bg.querySelector('#sFileDel').onclick = () => { fileInput.value=''; fileInfo.style.display='none'; };

  bg.querySelector('#sSend').onclick = async () => {
    const text = bg.querySelector('#sText').value.trim();
    if (text.length < 3) { errBox.textContent='Escribe tu mensaje.'; return; }
    const btn = bg.querySelector('#sSend');
    const esDac = info.cat==='dac';
    btn.disabled=true; btn.innerHTML='<span class="spinner"></span>'; errBox.textContent='';
    try {
      // 1) Subir archivo adjunto (si lo hay) y comprobar que queda guardado.
      let fileUrl=null, fileName=null, filePath=null;
      const file = fileInput.files[0];
      if (file) {
        setStatus('⏳ Subiendo el archivo…');
        const prep = await prepareFile(file);
        const safe = file.name.replace(/[^A-Za-z0-9._-]/g,'_');
        filePath = `sugerencias/${crypto.randomUUID()}-${safe}`;
        fileUrl = await SB.uploadFile(filePath, prep.blob, prep.type);
        fileName = file.name;
        setStatus('✅ Archivo guardado ('+tamLegible(prep.blob.size)+')', 'var(--verde)');
      }
      // 2) Guardar el mensaje (para gestionarlo luego en Privado).
      await SB.insert('content_items', {
        category:'sugerencias',
        title:`${info.title} · Matrícula ${Auth.matricula}`,
        body:text, uploader:Auth.matricula, date_text:nowStr(),
        file_name:fileName, file_path:filePath, file_url:fileUrl,
      });
      // 3) Avisar al responsable por WhatsApp / SMS si hay número configurado.
      const c = contactoDe(info.cat);
      const msg = (esDac
        ? `Problema reportado a DAC (app USO emb):\n\n${text}\n\n— Matrícula ${Auth.matricula}`
        : `Sugerencia para ${info.title} (app USO emb):\n\n${text}\n\n— Matrícula ${Auth.matricula}`);
      let url = null;
      if (c.whatsapp) {
        const num = c.whatsapp.replace(/\D/g,'');
        url = (c.via==='sms')
          ? `sms:${num}?body=${encodeURIComponent(msg)}`
          : `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
      }
      const via = (c.via==='sms') ? 'SMS' : 'WhatsApp';
      const esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
                 || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
      // Sin número configurado: solo guardar.
      if (!url) {
        toast(esDac ? 'Problema reportado. ¡Gracias!' : 'Sugerencia enviada. ¡Gracias!'); close(); return;
      }
      // iPhone: iOS solo abre otra app con un toque directo. Mostramos un botón
      // que pulsa el usuario (el guardado ya está hecho).
      if (esIOS) {
        setStatus('✅ Guardado. Pulsa para avisar por ' + via + ':', 'var(--verde)');
        const actions = bg.querySelector('.modal-actions');
        actions.innerHTML = '';
        const a = el(`<a class="btn" href="${url}" target="_blank" rel="noopener"
          style="text-decoration:none;display:flex;align-items:center;justify-content:center;gap:8px">📲 Abrir ${via}</a>`);
        const cerrar = el(`<button class="btn btn-sec">Cerrar</button>`);
        cerrar.onclick = close;
        a.addEventListener('click', () => setTimeout(close, 400));
        actions.appendChild(cerrar); actions.appendChild(a);
        return;
      }
      // Android y resto: se abre solo.
      setStatus(file ? '✅ Guardado (mensaje y archivo). Abriendo ' + via + '…' : '✅ Guardado. Abriendo ' + via + '…', 'var(--verde)');
      await new Promise(r=>setTimeout(r, 800));
      if (!window.open(url, '_blank')) window.location.href = url;
      toast(esDac ? 'Problema reportado. ¡Gracias!' : 'Sugerencia enviada. ¡Gracias!'); close();
    } catch(e){
      setStatus('', 'var(--on-var)'); status.style.display='none';
      errBox.textContent='Error al enviar: '+e.message; btn.disabled=false; btn.textContent='Enviar';
    }
  };
}

// ─────────────────────────── Pantalla PRIVADO ───────────────────────────
route('privado', async () => {
  await loadPwPrivado(true);   // contraseña actual (por si otro la cambió)
  // Si aún no está desbloqueado el modo gestión, pedir la contraseña.
  if (!Auth.manageMode) {
    const node = el(`<div class="screen">
      <div class="appbar"><button id="back">‹</button><h1>Privado</h1></div>
      <div class="login" style="justify-content:flex-start;padding-top:50px">
        <div class="biglogo" style="width:80px;height:80px">${ICONS.privado}</div>
        <h2 style="margin-top:16px">Zona privada</h2>
        <p>Introduce la contraseña para gestionar el contenido de la app.</p>
        <input id="pw" type="password" placeholder="Contraseña" autocomplete="off">
        <div class="err" id="pwErr"></div>
        <button class="btn" id="pwBtn">Desbloquear</button>
      </div>
    </div>`);
    render(node);
    node.querySelector('#back').onclick = () => go('main');
    const inp = node.querySelector('#pw');
    const err = node.querySelector('#pwErr');
    inp.focus();
    const submit = () => {
      if (Auth.checkPrivadoPassword(inp.value)) {
        Auth.manageMode = true;
        toast('Modo gestión activado');
        go('privado');
      } else {
        err.textContent = 'Contraseña incorrecta.';
        inp.value = '';
      }
    };
    node.querySelector('#pwBtn').onclick = submit;
    inp.onkeydown = e => { if(e.key==='Enter') submit(); };
    return;
  }

  // Ya desbloqueado.
  const node = el(`<div class="screen">
    <div class="appbar"><button id="back">‹</button><h1>Privado</h1>
      <button id="lock" title="Bloquear gestión">🔓</button></div>
    <div class="content" id="cont"><div class="loading-full"><div class="spinner dark"></div></div></div>
  </div>`);
  render(node);
  node.querySelector('#back').onclick=()=>go('main');
  node.querySelector('#lock').onclick=()=>{
    Auth.manageMode = false; toast('Gestión bloqueada'); go('main');
  };
  const cont = node.querySelector('#cont');

  async function reload(){
    try {
      const rows = await SB.select('content_items', `category=eq.privado&select=*&order=created_at.desc`);
      cont.innerHTML='';
      const info = el(`<div style="padding:14px 16px 0;color:var(--on-var);font-size:14px">
        ✅ Modo gestión activo. Ya puedes añadir y borrar contenido en todas las secciones.</div>`);
      cont.appendChild(info);

      // ── Cambiar contraseña (solo con tu PIN) ──
      const pwBox = el(`<div style="padding:12px 16px 0">
        <button id="cambiarPw" class="btn btn-sec" style="width:auto;padding:9px 16px;font-size:14px">🔑 Cambiar contraseña</button>
      </div>`);
      cont.appendChild(pwBox);
      pwBox.querySelector('#cambiarPw').onclick = () => openCambiarPwModal();

      // ── Editor de NOTICIAS ──
      const noticiasBox = el(`<div style="padding:16px 16px 0">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
          <b style="font-size:16px">Noticias</b>
          <button id="newNoticia" class="btn" style="width:auto;padding:8px 16px;font-size:14px">＋ Añadir noticia</button>
        </div>
        <div style="color:var(--on-var);font-size:13px;margin-bottom:10px">
          Lo añadido en cualquier sección sale aquí durante 2 días y luego desaparece solo (no de su carpeta). Puedes quitar algo de Noticias o publicar un aviso suelto.</div>
        <div id="noticiasList"></div>
      </div>`);
      cont.appendChild(noticiasBox);
      noticiasBox.querySelector('#newNoticia').onclick = () => openAddNoticiaModal(reload);
      try {
        const nots = await SB.getNoticias();
        const nl = noticiasBox.querySelector('#noticiasList');
        if (!nots.length) {
          nl.appendChild(el(`<div style="color:var(--on-var);font-size:14px">No hay nada en Noticias ahora mismo.</div>`));
        } else {
          nots.forEach(n => {
            const et = (n.category==='noticias') ? 'NOTICIA'
                      : (CAT_META[n.category]||{name:(n.category||'').toUpperCase()}).name;
            const row = el(`<div class="item" style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;gap:10px">
              <div style="min-width:0;flex:1">
                <div class="rc-cat" style="color:var(--rojo);font-size:12px">${esc(et)}</div>
                <div class="rc-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(n.title||'(sin título)')}</div>
                <div class="rc-date" style="color:var(--on-var);font-size:12px">${esc(n.date_text||'')}</div>
              </div>
              <button class="btn btn-sec quitarNot" style="width:auto;padding:8px 14px;font-size:13px;flex-shrink:0">Quitar</button>
            </div>`);
            row.querySelector('.quitarNot').onclick = async () => {
              try { await SB.hideFromNews(n.id); toast('Quitado de Noticias'); reload(); }
              catch(e){ toast('Error'); }
            };
            nl.appendChild(row);
          });
        }
      } catch(e){ console.warn('noticias priv', e); }

      // ── Gestor de carpetas de inicio ──
      const folderBox = el(`<div style="padding:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <b style="font-size:16px">Carpetas de inicio</b>
          <button id="newFolder" class="btn" style="width:auto;padding:8px 16px;font-size:14px">＋ Nueva</button>
        </div>
        <div id="folderList"></div>
      </div>`);
      cont.appendChild(folderBox);
      folderBox.querySelector('#newFolder').onclick = () => openNewFolderModal(reload);
      try {
        const folders = await SB.getFolders();
        const fl = folderBox.querySelector('#folderList');
        if (!folders.length) {
          fl.appendChild(el(`<div style="color:var(--on-var);font-size:14px">No has creado carpetas aún.</div>`));
        } else {
          folders.forEach(f => {
            const row = el(`<div class="item" style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;gap:10px">
              <button class="folderOpen" style="display:flex;align-items:center;gap:10px;flex:1;text-align:left;min-width:0">
                <span style="width:32px;height:32px;flex-shrink:0">${folderIcon(f.title)}</span>
                <span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.title)}</span>
                <span style="color:var(--on-var);font-size:13px;flex-shrink:0">›</span>
              </button>
              <button class="it-del" style="float:none;flex-shrink:0">Borrar</button>
            </div>`);
            // Tocar la carpeta → entrar a ver/gestionar su contenido (modo gestión)
            row.querySelector('.folderOpen').onclick = () => go('list', { cat:f.cat_key, title:f.title, manage:true });
            // Botón Borrar → borra la carpeta entera
            row.querySelector('.it-del').onclick = async () => {
              if(!confirm(`¿Borrar la carpeta "${f.title}" y todo su contenido?`)) return;
              try { await SB.deleteFolder(f.id, f.cat_key); toast('Carpeta borrada'); reload(); }
              catch(e){ toast('Error al borrar'); }
            };
            fl.appendChild(row);
          });
        }
      } catch(e){ console.warn('folders', e); }

      // ── Gestor de matrículas permitidas ──
      const matBox = el(`<div style="padding:0 16px 16px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <b style="font-size:16px">Matrículas permitidas</b>
          <button id="newMat" class="btn" style="width:auto;padding:8px 16px;font-size:14px">＋ Añadir</button>
        </div>
        <div id="matList"></div>
      </div>`);
      cont.appendChild(matBox);
      matBox.querySelector('#newMat').onclick = () => openNewMatriculaModal(reload);
      try {
        const mats = await SB.getMatriculas();
        const ml = matBox.querySelector('#matList');
        if (!mats.length) {
          ml.appendChild(el(`<div style="color:var(--on-var);font-size:14px">No hay matrículas registradas.</div>`));
        } else {
          const wrap = el(`<div style="display:flex;flex-wrap:wrap;gap:8px"></div>`);
          mats.forEach(m => {
            const esAdmin = m.matricula === CFG.PERMANENT_MATRICULA;
            const chip = el(`<div style="display:flex;align-items:center;gap:6px;background:var(--surface-var);
              padding:6px 10px;border-radius:16px;font-size:14px;font-weight:600">
              <span>${esc(m.matricula)}</span>
              ${esAdmin?'':`<button class="matDel" style="color:var(--rojo);font-weight:700;font-size:16px;line-height:1">×</button>`}
            </div>`);
            const del = chip.querySelector('.matDel');
            if (del) del.onclick = async () => {
              if(!confirm(`¿Quitar la matrícula ${m.matricula}?`)) return;
              try {
                await SB.deleteMatricula(m.id);
                await SB.releaseMatricula(m.matricula);  // soltar el dispositivo
                toast('Matrícula eliminada'); reload();
              } catch(e){ toast('Error al eliminar'); }
            };
            wrap.appendChild(chip);
          });
          ml.appendChild(wrap);
        }
      } catch(e){ console.warn('matriculas', e); }

      // ── WhatsApp de comisiones (quién recibe los avisos; se cambia a mano) ──
      const wBox = el(`<div style="padding:0 16px 16px">
        <b style="font-size:16px;display:block;margin-bottom:4px">WhatsApp de comisiones</b>
        <div style="color:var(--on-var);font-size:13px;margin-bottom:10px">
          Quién recibe el aviso de cada comisión. Número con prefijo y sin símbolos (ej. 34688123456). Cámbialo cuando rote el responsable.</div>
        <div id="wList"></div>
        <button id="wSave" class="btn" style="margin-top:10px">Guardar avisos</button>
      </div>`);
      cont.appendChild(wBox);
      const wList = wBox.querySelector('#wList');
      await loadContactos(true);
      COMISIONES.forEach(cm => {
        const c = (CONTACTOS_CACHE||{})[cm.cat] || {};
        const row = el(`<div style="background:var(--surface-var);border-radius:12px;padding:10px;margin-bottom:8px">
          <div style="font-weight:600;font-size:14px;margin-bottom:6px;color:${cm.color}">${esc(cm.title)}</div>
          <input class="wNom" data-cat="${cm.cat}" placeholder="Nombre (opcional)" value="${esc(c.nombre||'')}"
            style="width:100%;padding:9px;border-radius:9px;border:1px solid var(--outline);background:var(--bg);color:var(--on-bg);margin-bottom:6px">
          <input class="wNum" data-cat="${cm.cat}" inputmode="tel" placeholder="Número WhatsApp (ej. 34688123456)" value="${esc(c.whatsapp||'')}"
            style="width:100%;padding:9px;border-radius:9px;border:1px solid var(--outline);background:var(--bg);color:var(--on-bg)">
        </div>`);
        wList.appendChild(row);
      });
      wBox.querySelector('#wSave').onclick = async () => {
        const btn = wBox.querySelector('#wSave');
        btn.disabled=true; btn.innerHTML='<span class="spinner"></span>';
        try {
          for (const cm of COMISIONES) {
            const nom = wList.querySelector(`.wNom[data-cat="${cm.cat}"]`).value.trim();
            const num = wList.querySelector(`.wNum[data-cat="${cm.cat}"]`).value.replace(/\s/g,'');
            await SB.saveComisionContacto(cm.cat, nom, num, 'whatsapp');
          }
          await loadContactos(true);
          toast('Avisos guardados');
        } catch(e){ toast('Error: '+e.message); }
        finally { btn.disabled=false; btn.textContent='Guardar avisos'; }
      };

      // ── Sugerencias recibidas (archivar / descartar) ──
      let verArchivadas = false;
      const sugBox = el(`<div style="padding:0 16px 16px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <b style="font-size:16px">Sugerencias recibidas</b>
          <button id="toggleArch" class="btn btn-sec" style="width:auto;padding:8px 14px;font-size:13px">Ver archivadas</button>
        </div>
        <div id="sugChips" style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:4px"></div>
        <div id="sugList"></div>
      </div>`);
      cont.appendChild(sugBox);
      const sugList = sugBox.querySelector('#sugList');
      // Carpeta (comisión/DAC) a la que pertenece una sugerencia: prefijo del título.
      const grupoDe = r => ((r.title||'').split(' · Matrícula')[0].trim()) || 'Otras';
      const colorGrupo = t => (COMISIONES.find(c=>c.title===t)||{}).color || 'var(--rojo)';
      const ordenGrupos = COMISIONES.map(c=>c.title);
      const corto = t => t.replace(/^Comisión de /,'').replace(/^Comisión /,'');
      const miniCarpeta = c => `<svg width="15" height="15" viewBox="0 0 24 24" style="flex-shrink:0"><path fill="${c}" d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`;
      const sugChips = sugBox.querySelector('#sugChips');
      let cacheAll = null, grupoSel = null;

      function pintarSug(r){
        const row = el(`<div class="item">
          <div class="it-body">${esc(r.body||'')}</div>
          ${r.file_url?`<a class="it-file" href="${esc(r.file_url)}" target="_blank" rel="noopener">📎 ${esc(r.file_name||'Ver archivo')}</a>`:''}
          <div class="it-date">${esc((r.title||'').split(' · ')[1]||'')} · ${esc(r.date_text||'')}</div>
          <div style="display:flex;gap:8px;margin-top:10px">
            ${verArchivadas?'':`<button class="btn btn-sec arch" style="width:auto;padding:8px 14px;font-size:13px">Archivar</button>`}
            <button class="btn desc" style="width:auto;padding:8px 14px;font-size:13px;background:var(--rojo)">Descartar</button>
          </div></div>`);
        const archBtn=row.querySelector('.arch');
        if(archBtn) archBtn.onclick=async()=>{ try{ await SB.archiveItem(r.id); toast('Archivada'); loadSug(); }catch(e){ toast('Error'); } };
        row.querySelector('.desc').onclick=async()=>{ if(!confirm('¿Descartar esta sugerencia? Se borra definitivamente.'))return;
          try{ await SB.del('content_items',`id=eq.${r.id}`); toast('Descartada'); loadSug(); }catch(e){ toast('Error'); } };
        sugList.appendChild(row);
      }

      function dibujar(){
        const pend = cacheAll.filter(r=>!r.archived);
        const arch = cacheAll.filter(r=>!!r.archived);
        sugBox.querySelector('#toggleArch').textContent =
          verArchivadas ? `Ver pendientes (${pend.length})` : `Ver archivadas (${arch.length})`;
        const vista = verArchivadas ? arch : pend;
        // Agrupar
        const grupos = {};
        vista.forEach(r=>{ const g=grupoDe(r); (grupos[g]=grupos[g]||[]).push(r); });
        const claves = Object.keys(grupos).sort((a,b)=>{
          const ia=ordenGrupos.indexOf(a), ib=ordenGrupos.indexOf(b);
          return (ia<0?99:ia)-(ib<0?99:ib) || a.localeCompare(b);
        });
        // Carpetas-chip con color y contador
        sugChips.innerHTML='';
        if (claves.length){
          const mkChip = (g, label, color, n, sel) => {
            const chip = el(`<button style="display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:999px;white-space:nowrap;font-size:13px;
              border:1.5px solid ${sel?color:'var(--outline)'};background:${sel?`color-mix(in srgb, ${color} 22%, var(--surface-2))`:'var(--surface-2)'};color:var(--on-bg)">
              ${g?miniCarpeta(color):''}<span>${esc(label)}</span>
              <span style="background:${color};color:#fff;border-radius:999px;padding:0 7px;font-size:12px;font-weight:700;min-width:18px;text-align:center">${n}</span></button>`);
            chip.onclick=()=>{ grupoSel = (grupoSel===g)?null:g; dibujar(); };
            sugChips.appendChild(chip);
          };
          mkChip(null, 'Todas', 'var(--rojo)', vista.length, grupoSel===null);
          claves.forEach(g=> mkChip(g, corto(g), colorGrupo(g), grupos[g].length, grupoSel===g));
        }
        // Lista (filtrada por carpeta si hay una seleccionada)
        sugList.innerHTML='';
        if(!vista.length){ sugList.appendChild(el(`<div style="color:var(--on-var);font-size:14px">${verArchivadas?'No hay sugerencias archivadas.':'No hay sugerencias pendientes.'}</div>`)); return; }
        const mostrar = (grupoSel && claves.includes(grupoSel)) ? [grupoSel] : claves;
        mostrar.forEach(g=>{
          sugList.appendChild(el(`<div style="display:flex;align-items:center;gap:8px;margin:16px 0 6px">
            <span style="width:11px;height:11px;border-radius:50%;background:${colorGrupo(g)};flex-shrink:0"></span>
            <b style="font-size:14px">${esc(g)}</b>
            <span style="color:var(--on-var);font-size:12px">(${grupos[g].length})</span></div>`));
          grupos[g].forEach(pintarSug);
        });
      }

      async function loadSug(){
        sugChips.innerHTML=''; sugList.innerHTML='<div style="color:var(--on-var);font-size:14px">Cargando…</div>';
        try {
          cacheAll = await SB.select('content_items','category=eq.sugerencias&select=*&order=created_at.desc');
          grupoSel = null; dibujar();
        } catch(e){ sugList.innerHTML=`<div style="color:var(--on-var);font-size:14px">Error: ${esc(e.message)}</div>`; }
      }
      sugBox.querySelector('#toggleArch').onclick=()=>{ verArchivadas=!verArchivadas; grupoSel=null;
        if(cacheAll) dibujar(); else loadSug(); };
      loadSug();

      // ── Contenido de la sección Privado ──
      cont.appendChild(el(`<div class="section-title" style="padding-top:8px">Contenido privado</div>`));
      if(!rows.length) cont.appendChild(el(`<div class="empty">${ICONS.privado}<p>Zona privada vacía.</p></div>`));
      else { const list=el(`<div class="list"></div>`);
        rows.forEach(r=>list.appendChild(renderItem(r,'privado',reload))); cont.appendChild(list); }
    } catch(e){ cont.innerHTML=''; cont.appendChild(el(`<div class="empty"><p>Error: ${esc(e.message)}</p></div>`)); }
  }
  await reload();
  const fab=el(`<button class="fab">＋</button>`); fab.onclick=()=>openAddModal('privado',reload); node.appendChild(fab);
});

// Modal para crear una carpeta nueva
function openNewFolderModal(reload){
  const bg = el(`<div class="modal-bg"><div class="modal">
    <h3>Nueva carpeta</h3>
    <input id="fName" placeholder="Nombre de la carpeta" autocomplete="off">
    <div class="err" id="fErr"></div>
    <div class="modal-actions">
      <button class="btn btn-sec" id="fCancel">Cancelar</button>
      <button class="btn" id="fSave">Crear</button>
    </div>
  </div></div>`);
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.onclick = e => { if(e.target===bg) close(); };
  bg.querySelector('#fCancel').onclick = close;
  bg.querySelector('#fName').focus();
  bg.querySelector('#fSave').onclick = async () => {
    const name = bg.querySelector('#fName').value.trim();
    const err = bg.querySelector('#fErr');
    if (name.length < 2) { err.textContent='Escribe un nombre.'; return; }
    const btn = bg.querySelector('#fSave');
    btn.disabled=true; btn.innerHTML='<span class="spinner"></span>';
    try { await SB.createFolder(name); toast('Carpeta creada'); close(); reload(); }
    catch(e){ err.textContent='Error: '+e.message; btn.disabled=false; btn.textContent='Crear'; }
  };
}

// Modal para añadir una matrícula nueva
function openNewMatriculaModal(reload){
  const bg = el(`<div class="modal-bg"><div class="modal">
    <h3>Añadir matrícula</h3>
    <input id="mName" inputmode="numeric" placeholder="Número de matrícula" autocomplete="off">
    <div class="err" id="mErr"></div>
    <div class="modal-actions">
      <button class="btn btn-sec" id="mCancel">Cancelar</button>
      <button class="btn" id="mSave">Añadir</button>
    </div>
  </div></div>`);
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.onclick = e => { if(e.target===bg) close(); };
  bg.querySelector('#mCancel').onclick = close;
  bg.querySelector('#mName').focus();
  bg.querySelector('#mSave').onclick = async () => {
    const val = bg.querySelector('#mName').value.trim();
    const err = bg.querySelector('#mErr');
    if (val.length < 1) { err.textContent='Escribe una matrícula.'; return; }
    const btn = bg.querySelector('#mSave');
    btn.disabled=true; btn.innerHTML='<span class="spinner"></span>';
    try { await SB.addMatricula(val); toast('Matrícula añadida'); close(); reload(); }
    catch(e){
      const msg = e.message.includes('409') || e.message.includes('duplicate')
        ? 'Esa matrícula ya estaba registrada.' : 'Error: '+e.message;
      err.textContent = msg; btn.disabled=false; btn.textContent='Añadir';
    }
  };
}

// ─────────────────────────── Arranque ───────────────────────────────────
if (CFG.SUPABASE_URL.includes('REEMPLAZAR')) {
  app.innerHTML = `<div class="login"><div class="biglogo"><span></span></div>
    <h2>Configura la app</h2>
    <p style="max-width:340px">Edita el archivo <b>config.js</b> y pega tu URL y clave de Supabase
    (los mismos de la app Android). Luego recarga.</p></div>`;
} else {
  loadPwPrivado().then(handleRoute, handleRoute);
}
