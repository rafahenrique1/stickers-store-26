// ── FIREBASE CONFIG ───────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyAwaZeYX4ptyjhT25KgjkruTB6KlFPiwFc",
  authDomain: "stickers-app-gnr.firebaseapp.com",
  projectId: "stickers-app-gnr",
  storageBucket: "stickers-app-gnr.firebasestorage.app",
  messagingSenderId: "422589710594",
  appId: "1:422589710594:web:c649306f8f7b3f7c1f821b",
  databaseURL: "https://stickers-app-gnr-default-rtdb.firebaseio.com/"
};
firebase.initializeApp(firebaseConfig);
const dbRef = firebase.database().ref('appdata');

// ── AUTH ──────────────────────────────────────────
let currentUser = null;
let _isAdmin = false;

function isAdmin() { return _isAdmin; }

// Detecta admin testando uma permissão no banco — sem e-mails no cliente.
// A regra de leitura de /admin_check só passa pros e-mails autorizados (definidos nas regras do Firebase).
async function checkAdminAccess(user) {
  if (!user) return false;
  try {
    await firebase.database().ref('admin_check').once('value');
    return true;
  } catch (e) {
    return false;
  }
}

function initAuth() {
  firebase.auth().getRedirectResult()
    .then(r => { if (r && r.user) console.log('[Auth] Redirect OK'); })
    .catch(e => { console.error('[Auth] Redirect error:', e.code, e.message); alert('Erro auth: ' + e.code + ' — ' + e.message); });
  firebase.auth().onAuthStateChanged(async user => {
    currentUser = user;
    _isAdmin = await checkAdminAccess(user);
    renderAuthUI();
    renderAll();
  });
}

function renderAuthUI() {
  const wrap = document.getElementById('auth-wrap');
  if (wrap) {
    if (isAdmin()) {
      const name  = currentUser.email.split('@')[0];
      const letra = name.charAt(0).toUpperCase();
      wrap.innerHTML = `
        <div class="avatar-circle" id="auth-btn" onclick="toggleAvatarMenu()" title="${name}">
          ${letra}
        </div>
        <div class="avatar-dropdown" id="avatar-dropdown">
          <div class="avatar-dropdown-info">
            <div class="avatar-dropdown-name">${name}</div>
            <div class="avatar-dropdown-email">${currentUser.email}</div>
          </div>
          <button class="avatar-dropdown-logout" onclick="firebase.auth().signOut()">
            <span class="material-symbols-outlined">logout</span> Sair
          </button>
        </div>`;
    } else {
      wrap.innerHTML = `
        <button id="auth-btn" class="icon-btn auth-guest-btn" onclick="loginWithGoogle()" title="Entrar como admin">
          <span class="material-symbols-outlined">lock</span>
        </button>`;
    }
  }
  const adminContent = document.getElementById('admin-content');
  const loginPrompt  = document.getElementById('login-prompt');
  if (adminContent) adminContent.style.display = isAdmin() ? '' : 'none';
  if (loginPrompt)  loginPrompt.style.display  = isAdmin() ? 'none' : '';

  const hn = document.getElementById('header-nav');
  if (hn) hn.dataset.admin = isAdmin() ? 'true' : 'false';

  const navGestao = document.getElementById('nav-gestao');
  const navAcervo = document.getElementById('nav-acervo');
  const navSoc    = document.getElementById('nav-sociedade');
  if (navGestao) navGestao.style.display = isAdmin() ? '' : 'none';
  if (navAcervo) navAcervo.style.display = isAdmin() ? '' : 'none';
  if (navSoc)    navSoc.style.display    = isAdmin() ? '' : 'none';

  if (!isAdmin()) {
    const active = document.querySelector('.page.active');
    if (active && active.id !== 'page-consulta') setPage('consulta');
  }
}

function toggleAvatarMenu() {
  const dd = document.getElementById('avatar-dropdown');
  if (dd) dd.classList.toggle('open');
}

// Fechar dropdown ao clicar fora
document.addEventListener('click', e => {
  if (!e.target.closest('#auth-wrap')) {
    const dd = document.getElementById('avatar-dropdown');
    if (dd) dd.classList.remove('open');
  }
});

async function loginWithGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();
  try {
    const result = await firebase.auth().signInWithPopup(provider);
    console.log('[Auth] Login OK:', result.user.email);
  } catch(e) {
    console.error('[Auth] Login error:', e.code, e.message);
    if (e.code === 'auth/popup-blocked') {
      alert('Popup bloqueado! Clique no ícone 🚫 na barra de endereço do browser e permita popups para este site.');
    } else if (e.code !== 'auth/popup-closed-by-user') {
      alert('Erro: ' + e.code + '\n' + e.message);
    }
  }
}

function addStickers()    { updateStickers('add',    document.getElementById('hist-person')?.value.trim()||'—', document.getElementById('hist-type')?.value||'—'); }
function removeStickers() {
  const tipo=document.getElementById('hist-type')?.value||'—';
  const desc=tipo==='Venda' ? (parseFloat(document.getElementById('venda-desconto')?.value)||0) : 0;
  updateStickers('remove', document.getElementById('hist-person')?.value.trim()||'—', tipo, desc);
}

function confirmarLimparHistorico() {
  if (!isAdmin()) return;
  document.getElementById('confirm-overlay')?.classList.add('open');
}
function fecharConfirm() {
  document.getElementById('confirm-overlay')?.classList.remove('open');
}
function executarLimparHistorico() {
  if (!isAdmin()) return;
  history = [];
  saveStock();
  renderHistory();
  fecharConfirm();
}

// ── STORAGE KEYS ──────────────────────────────────
const SK_LISTA = 'copa2026_minhalista_v1';
const SK_THEME = 'copa2026_theme_v1';

function setSaveStatus(state) {
  const el = document.getElementById('save-status');
  if (!el) return;
  if (state === 'saving')   { el.textContent = '💾 Salvando…';                            el.style.color = 'var(--copa-gold)'; }
  else if (state === 'ok')  { el.textContent = '✅ Salvo!';                                el.style.color = 'var(--green)'; setTimeout(()=>el.textContent='',3000); }
  else if (state === 'err') { el.textContent = '❌ Erro ao salvar — verifique a conexão.'; el.style.color = 'var(--copa-red)'; }
}

// ── GRUPOS ────────────────────────────────────────
// Dados estáticos (GRUPOS, COUNTRY_GROUP, ALL_COUNTRIES, FLAGS, PLAYERS, INITIAL) → data.js

let stock={}, history=[], sortBy='unique', detailSortBy='group', activeGroup='all', activeDetailGroup='all';

// ── THEME ─────────────────────────────────────────
function toggleTheme(){
  const t=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',t);
  const btn=document.getElementById('theme-btn');
  if(btn) btn.innerHTML=`<span class="material-symbols-outlined">${t==='dark'?'light_mode':'dark_mode'}</span>`;
  try{localStorage.setItem(SK_THEME,t);}catch(e){}
  // Re-renderiza o gráfico (Chart.js não usa CSS vars — precisa recriar com as cores do tema)
  if(document.getElementById('page-gestao')?.classList.contains('active')) renderEvolution();
}
function loadTheme(){
  try{
    const t=localStorage.getItem(SK_THEME)||'light';
    document.documentElement.setAttribute('data-theme',t);
    const btn=document.getElementById('theme-btn');
    if(btn) btn.innerHTML=`<span class="material-symbols-outlined">${t==='dark'?'light_mode':'dark_mode'}</span>`;
  }catch(e){}
}

// ── LOAD / SAVE ───────────────────────────────────
let _initialized = false;
let acervoVisible = false;
let acervoObserver = null;

// Renderiza o acervo detalhado só quando ele se aproxima da viewport (load limpo e rápido)
function initAcervoLazy(){
  const el = document.getElementById('detail-grid');
  if(!el || acervoObserver) return;
  acervoObserver = new IntersectionObserver((entries)=>{
    if(entries.some(e=>e.isIntersecting)){
      acervoVisible = true;
      renderDetail(computeStats());
    }
  }, {rootMargin: '300px 0px'});
  acervoObserver.observe(el);
}

function setLastUpdate(text){
  document.querySelectorAll('.js-last-update').forEach(el=>el.textContent=text);
}

function initFirebase() {
  setLastUpdate('Conectando…');
  dbRef.on('value', (snapshot) => {
    const data = snapshot.val() || {};
    stock   = data.stock   || JSON.parse(JSON.stringify(INITIAL));
    history = data.history || [];
    society = null;
    const saved = data.lastUpdate || '';
    setLastUpdate(saved || 'Nunca');
    resetAndReplaySociety();
    if (!_initialized) { buildGroupBtns(); initAcervoLazy(); _initialized = true; }
    renderAll();
  }, (error) => {
    console.error('Firebase read error', error);
    setSaveStatus('err');
    setLastUpdate('Erro de conexão');
  });
}

async function saveStock() {
  const now = new Date();
  const ds = now.toLocaleDateString('pt-BR') + ' ' + now.toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
  setLastUpdate(ds);
  const societyToSave = society ? { startDate: society.startDate, rotation: society.rotation } : null;
  const payload = { stock, history: history.slice(0, 200), society: societyToSave, lastUpdate: ds };
  setSaveStatus('saving');
  try {
    await dbRef.set(payload);
    setSaveStatus('ok');
  } catch(e) {
    console.error('Firebase write error', e);
    setSaveStatus('err');
  }
}

async function saveHistory() {
  history = history.slice(0, 200);
}

// ── GROUP BUTTONS ─────────────────────────────────
function buildGroupBtns(){
  const grps=Object.keys(GROUPS);
  ['grp-btns','dgrp-btns'].forEach((id,di)=>{
    document.getElementById(id).innerHTML=grps.map(g=>
      `<button class="filter-btn group-btn" id="${di?'d':''}grp-${g}" onclick="${di?'setDetailGroup':'setGroup'}('${g}')">${g==='FWC'?'⭐ FWC':'Gr. '+g}</button>`
    ).join('');
  });
}
function setGroup(g){
  activeGroup=g;
  document.querySelectorAll('#grp-all,[id^=grp-]:not([id^=grp-btns])').forEach(b=>b.classList.remove('active'));
  document.getElementById(g==='all'?'grp-all':'grp-'+g).classList.add('active');
  renderRanking();
}
function setDetailGroup(g){
  activeDetailGroup=g;
  document.querySelectorAll('#dgrp-all,[id^=dgrp-]:not([id^=dgrp-btns])').forEach(b=>b.classList.remove('active'));
  document.getElementById(g==='all'?'dgrp-all':'dgrp-'+g).classList.add('active');
  renderDetail(computeStats());
}

// ── PARSE ─────────────────────────────────────────
// NAME_TO_CODE → data.js

function stripZero(n) {
  return String(parseInt(n, 10));
}

function parseCodes(txt) {
  const upper = txt.toUpperCase();
  const normalized = upper.replace(/\b([A-Z]{2,4})\s+(\d{1,2})\b/g, '$1$2');
  const hasColon = /[^:]+:\s*\d/.test(normalized);

  if (!hasColon) {
    // Tokeniza por separadores comuns (vírgula, espaço, ; | quebra de linha).
    // Cada token: ou é um código (LETRAS+nº), ou um número solto (→ FWC), ou lixo (ignorado).
    const result = [];
    normalized.split(/[\s,;|]+/).forEach(tokRaw => {
      const tok = tokRaw.replace(/^[^A-Z0-9]+|[^A-Z0-9]+$/g, ''); // tira pontuação das bordas
      if (!tok) return;
      const codeM = tok.match(/^([A-Z]{2,4})(\d{1,2})$/);
      if (codeM) { result.push(codeM[1] + stripZero(codeM[2])); return; }
      if (/^\d{1,2}$/.test(tok)) { result.push('FWC' + stripZero(tok)); return; } // número solto = FWC (ex: 00 → FWC0)
    });
    return [...new Set(result)];
  }

  const result = [];
  const lines = normalized.split('\n');

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const namePart = line.slice(0, colonIdx).trim();
    const afterColon = line.slice(colonIdx + 1);
    const nums = afterColon.match(/\d{1,2}/g);
    if (!nums || !nums.length) continue;

    const codeMatch = namePart.match(/^\s*([A-Z]{2,4})\b/);
    if (codeMatch) {
      nums.forEach(n => result.push(codeMatch[1] + stripZero(n)));
      continue;
    }

    const nameKey = namePart.replace(/[^A-ZÁÀÂÃÉÈÊÍÌÎÓÒÔÕÚÙÛÇ\s]/g, '').trim();
    let code = NAME_TO_CODE[nameKey];
    if (!code) {
      for (const [k, v] of Object.entries(NAME_TO_CODE)) {
        if (nameKey.startsWith(k) || k.startsWith(nameKey)) { code = v; break; }
      }
    }
    if (code) nums.forEach(n => result.push(code + stripZero(n)));
  }
  return result;
}

// ── UPDATE ────────────────────────────────────────
function sanitizePerson(p){
  return (p||'—').toString().trim().slice(0,60)||'—';
}

function setTxType(t){
  const hidden=document.getElementById('hist-type');
  if(hidden)hidden.value=t;
  document.querySelectorAll('#type-pills .type-pill').forEach(b=>b.classList.toggle('active', b.dataset.type===t));
  updateDirectionButtons();
}

// Tipo define a direção: Venda só sai, Compra só entra, Troca/Atualização ambos
function updateDirectionButtons(){
  const t=document.getElementById('hist-type')?.value;
  const entrou=document.getElementById('btn-entrou');
  const saiu=document.getElementById('btn-saiu');
  if(!entrou||!saiu)return;
  entrou.style.display=(t==='Compra'||t==='Troca'||t==='Atualizacao')?'inline-flex':'none';
  saiu.style.display  =(t==='Venda'  ||t==='Troca'||t==='Atualizacao')?'inline-flex':'none';
  const ve=document.getElementById('venda-extra');
  if(ve) ve.style.display = (t==='Venda') ? '' : 'none';
  atualizarTotalVenda();
}

// Mostra o total da venda (bruto − desconto) ao vivo, pra conferir as contas
function atualizarTotalVenda(){
  const el=document.getElementById('venda-total');
  if(!el) return;
  if((document.getElementById('hist-type')?.value)!=='Venda'){ el.innerHTML=''; return; }
  const codes=parseCodes(document.getElementById('sticker-input')?.value||'');
  if(!codes.length){ el.innerHTML='<span class="vt-hint">Cole os códigos pra calcular o total.</span>'; return; }
  const {fwc,escudos,tradicionais}=classificarCodigos(codes);
  const bruto=(fwc.length+escudos.length)*3 + tradicionais.length*1.5;
  const desc=parseFloat(document.getElementById('venda-desconto')?.value)||0;
  const liquido=Math.max(0, bruto-desc);
  const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  el.innerHTML=`<span class="vt-bruto">Total: ${brl(bruto)}</span>`
    + (desc>0?` <span class="vt-desc">− ${brl(desc)}</span> = <strong class="vt-liq">${brl(liquido)}</strong>`
            : ` <span class="vt-qtd">(${codes.length} fig.)</span>`);
}

function updateStickers(action,person,txType,discount){
  if(!isAdmin()) return;
  const input=document.getElementById('sticker-input').value;
  const codes=parseCodes(input);
  const msg=document.getElementById('update-msg');
  if(!codes.length){msg.textContent='⚠️ Nenhum código reconhecido.';msg.className='msg err';return;}
  let done=[],notFound=[];
  codes.forEach(code=>{
    if(action==='add'){stock[code]=(stock[code]||0)+1;done.push(code);}
    else{
      if(!stock[code]||stock[code]<=0){notFound.push(code);return;}
      stock[code]--;if(stock[code]===0)delete stock[code];done.push(code);
    }
  });
  if(done.length){
    const entry={ts:new Date().toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}),type:action,txType:txType||'—',person:sanitizePerson(person),codes:done,count:done.length};
    if(txType==='Venda' && discount>0) entry.discount=discount;
    history.unshift(entry);saveHistory();
  }
  saveStock();
  if(society) resetAndReplaySociety();
  renderAll();
  let t=action==='add'?`✅ ${done.length} adicionada(s): ${done.slice(0,6).join(', ')}${done.length>6?'…':''}`:`✅ ${done.length} removida(s)`;
  if(notFound.length)t+=` · ⚠️ Não encontradas: ${notFound.join(', ')}`;
  msg.textContent=t;msg.className='msg ok';
  const inp=document.getElementById('sticker-input');
  inp.value=''; inp.focus();
  const dsc=document.getElementById('venda-desconto'); if(dsc) dsc.value='0';
  atualizarTotalVenda();
}

// ── STATS ─────────────────────────────────────────
function computeStats(){
  const by={};
  for(const[code,qty] of Object.entries(stock)){
    const m=code.match(/^([A-Z]+)(\d+)$/);if(!m)continue;
    const[,country,numStr]=m;const num=parseInt(numStr);
    if(!by[country])by[country]={total:0,unique:0,repeated:0,shields:0,codes:{}};
    by[country].total+=qty;by[country].unique++;by[country].repeated+=qty-1;
    if(num===1 && country!=="FWC")by[country].shields++;
    by[country].codes[code]=qty;
  }
  return by;
}

// ── RENDER ALL ────────────────────────────────────
// Converte emojis (inclui bandeiras) em imagens — funciona no Windows, que não tem flag emoji
function applyTwemoji(el){
  if(!window.twemoji) return;
  try{
    twemoji.parse(el||document.body, {
      base: 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/',
      folder: 'svg', ext: '.svg'
    });
  }catch(e){}
}

function renderAll(){
  if(!Object.keys(stock).length) return; // evita flash de "todos zerados" antes dos dados chegarem
  const by=computeStats();
  let total=0,unique=0,shields=0;
  for(const d of Object.values(by)){total+=d.total;unique+=d.unique;shields+=d.shields;}
  const setStat=(name,v)=>{document.querySelectorAll('[data-stat="'+name+'"]').forEach(el=>el.textContent=v);};
  setStat('total',total.toLocaleString('pt-BR'));
  setStat('unique',unique.toLocaleString('pt-BR'));
  setStat('shields',shields.toLocaleString('pt-BR'));
  const top=Object.entries(by).sort((a,b)=>b[1].unique-a[1].unique)[0];
  if(top){setStat('top',`${top[0]} ${FLAGS[top[0]]||''}`);}
  const fwcTotal=Object.entries(stock).filter(([k])=>k.startsWith('FWC')).reduce((s,[,v])=>s+v,0);
  setStat('fwc',fwcTotal);
  renderZeroed(by);
  if(acervoVisible) renderDetail(by);
  // Renderiza apenas o conteúdo pesado da página que está visível no momento
  const activePage=document.querySelector('.page.active')?.id?.replace('page-','');
  if(activePage==='gestao'){renderRanking(by);renderCoverage(by);renderHeatmap(by);renderEvolution();renderPessoas();}
  if(activePage==='acervo'){renderHistory();}
  applyTwemoji();
}

// ── CHART ─────────────────────────────────────────
function renderChart(by){
  const grpOrder=Object.keys(GROUPS);
  const maxVal=Math.max(...grpOrder.map(g=>{
    const cs=GROUPS[g];let t=0,u=0;
    cs.forEach(c=>{if(by[c]){t+=by[c].total;u+=by[c].unique;}});
    return t;
  }),1);
  const H=120;
  document.getElementById('chart-bars').innerHTML=grpOrder.map(g=>{
    const cs=GROUPS[g];let t=0,u=0;
    cs.forEach(c=>{if(by[c]){t+=by[c].total;u+=by[c].unique;}});
    const rep=t-u;
    const hU=Math.round((u/maxVal)*H);const hR=Math.round((rep/maxVal)*H);
    const label=g==='FWC'?'FWC':'Gr.'+g;
    return `<div class="chart-bar-wrap" title="Grupo ${g}: ${u} únicas, ${rep} repetidas">
      <div class="chart-bar-stack" style="height:${H}px">
        ${rep>0?`<div class="bar-seg-rep" style="height:${hR}px"></div>`:''}
        ${u>0?`<div class="bar-seg-unique" style="height:${hU}px"></div>`:''}
      </div>
      <div class="chart-label">${label}</div>
    </div>`;
  }).join('');
}

// ── RANKING ───────────────────────────────────────
function setSort(s){
  sortBy=s;
  document.querySelectorAll('#sort-unique,#sort-total,#sort-alpha,#sort-group').forEach(b=>b.classList.remove('active'));
  document.getElementById('sort-'+s).classList.add('active');
  renderRanking();
}
function rankingSorter(rows){
  if(sortBy==='unique') return rows.sort((a,b)=>b[1].unique-a[1].unique);
  if(sortBy==='total')  return rows.sort((a,b)=>b[1].total-a[1].total);
  if(sortBy==='alpha')  return rows.sort((a,b)=>a[0].localeCompare(b[0]));
  if(sortBy==='group')  return rows.sort((a,b)=>{
    const ga=COUNTRY_GROUP[a[0]]||'Z', gb=COUNTRY_GROUP[b[0]]||'Z';
    return ga===gb ? a[0].localeCompare(b[0]) : ga.localeCompare(gb);
  });
  return rows;
}
function renderRanking(by){
  if(!by)by=computeStats();
  const search=(document.getElementById('search')?.value||'').toUpperCase();
  let rows=Object.entries(by).filter(([c])=>!search||c.includes(search));
  if(activeGroup!=='all')rows=rows.filter(([c])=>COUNTRY_GROUP[c]===activeGroup);
  rows=rankingSorter(rows);
  const maxU=rows[0]?.[1]?.unique||1;
  const tbody=document.getElementById('ranking-body');
  if(!rows.length){tbody.innerHTML=`<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--muted)">Nenhuma seleção encontrada.</td></tr>`;return;}
  tbody.innerHTML=rows.map(([c,d],i)=>{
    const medal=i===0?'🥇':i===1?'🥈':i===2?'🥉':'';
    const pct=Math.round((d.unique/maxU)*100);
    const grp=COUNTRY_GROUP[c]?`<span style="font-size:10px;color:var(--muted);margin-left:4px">Gr.${COUNTRY_GROUP[c]}</span>`:'';
    return `<tr>
      <td class="right" style="color:var(--muted);font-size:12px">${medal||i+1}</td>
      <td><span style="font-weight:600">${FLAGS[c]||'🏳️'} ${c}</span>${grp}</td>
      <td class="right val-blue">${d.unique}</td>
      <td class="right">${d.total}</td>
      <td class="right val-rep">${d.repeated}</td>
      <td class="right val-shield">${d.shields||'—'}</td>
      <td><div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div></td>
    </tr>`;
  }).join('');
  applyTwemoji(tbody);
}

// ── ZEROED ────────────────────────────────────────
function renderZeroed(by){
  const z=ALL_COUNTRIES.filter(c=>!by[c]||by[c].unique===0);
  const sec=document.getElementById('zeroed-section');
  if(sec) sec.style.display = z.length ? '' : 'none';
  document.getElementById('zeroed-list').innerHTML=z.map(c=>`<span class="zeroed-chip">${FLAGS[c]||'🏳️'} ${c}</span>`).join('');
}

// ── DETAIL ────────────────────────────────────────
function spareCount(d){ return Object.values(d.codes).filter(q=>q>=2).length; }

function setDetailSort(s){
  detailSortBy=s;
  document.querySelectorAll('#dsort-group,#dsort-alpha,#dsort-zalpha,#dsort-available').forEach(b=>b.classList.remove('active'));
  document.getElementById('dsort-'+s).classList.add('active');
  renderDetail(computeStats());
}
function detailSorter(entries){
  if(detailSortBy==='available') return entries.sort((a,b)=>b[1].unique-a[1].unique);
  if(detailSortBy==='alpha')     return entries.sort((a,b)=>a[0].localeCompare(b[0]));
  if(detailSortBy==='zalpha')    return entries.sort((a,b)=>b[0].localeCompare(a[0]));
  return entries.sort((a,b)=>{
    const ga=COUNTRY_GROUP[a[0]]||'Z', gb=COUNTRY_GROUP[b[0]]||'Z';
    return ga===gb ? a[0].localeCompare(b[0]) : ga.localeCompare(gb);
  });
}
function detailCardHTML(c,d){
  const chips=Object.entries(d.codes)
    .sort((a,b)=>parseInt(a[0].match(/\d+/)[0])-parseInt(b[0].match(/\d+/)[0]))
    .map(([code,qty])=>{
      const cls=qty>=2?'spare':'single';
      const codeNum=parseInt(code.match(/\d+$/)?.[0]||'0');
      const codeCountry=code.match(/^[A-Z]+/)?.[0]||'';
      let labelText='';
      if(codeNum===1&&codeCountry!=='FWC')      labelText='Escudo';
      else if(codeNum===13)                   labelText='Perfilada';
      else if(PLAYERS[code])                  labelText=PLAYERS[code];
      const player=labelText?`<span class="sticker-chip-label">${labelText}</span>`:'';
      const qtyBadge=qty>=2?`<span class="sticker-chip-qty">+${qty-1}</span>`:'';
      const sel=selecionadas.has(code)?' selected':'';
      return `<span class="sticker-chip ${cls}${sel}" data-code="${code}" onclick="toggleSelecionada(this,'${code}')"><span class="sticker-chip-code">${code}${qtyBadge}</span>${player}</span>`;
    }).join('');
  const countryFlag=FLAGS[c]||'🏳️';
  const tradeBadge=`<span class="c-trade has">${d.unique} pra troca</span>`;
  return `<div class="country-card">
    <div class="country-card-header">
      <h4><span style="font-size:20px;margin-right:6px;line-height:1">${countryFlag}</span>${c}</h4>
      ${tradeBadge}
    </div>
    <div class="country-card-meta">${d.unique} distintas · ${d.total} no total</div>
    <div class="country-card-body">${chips}</div>
  </div>`;
}

function renderDetail(by){
  acervoVisible=true; // a partir daqui, mantém o acervo atualizado nos próximos renders
  if(!by)by=computeStats();
  const search=(document.getElementById('player-search')?.value||'').trim().toLowerCase();
  const gridEl  = document.getElementById('detail-grid');
  const legendEl= document.getElementById('detail-legend');
  const emptyEl = document.getElementById('detail-empty-state');
  if(emptyEl) emptyEl.style.display='none';
  if(legendEl)legendEl.style.display='';
  if(gridEl)  gridEl.style.display='';

  let entries=Object.entries(by);
  if(activeDetailGroup!=='all')entries=entries.filter(([c])=>COUNTRY_GROUP[c]===activeDetailGroup);

  if(search){
    entries=entries.map(([c,d])=>{
      const filteredCodes={};
      for(const [code,qty] of Object.entries(d.codes)){
        const codeNum=parseInt(code.match(/\d+$/)?.[0]||'0');
        const codeCountry=code.match(/^[A-Z]+/)?.[0]||'';
        let searchLabel='';
        if(codeNum===1&&codeCountry!=='FWC') searchLabel='escudo';
        else if(codeNum===13)  searchLabel='perfilada';
        else                   searchLabel=(PLAYERS[code]||'').toLowerCase();
        if(code.toLowerCase().includes(search)||searchLabel.includes(search))filteredCodes[code]=qty;
      }
      if(Object.keys(filteredCodes).length===0)return null;
      return [c,{...d,codes:filteredCodes}];
    }).filter(Boolean);
  }

  if(!entries.length){
    if(legendEl)legendEl.style.display='none';
    gridEl.innerHTML=`<div style="text-align:center;padding:40px;color:var(--muted);font-size:14px">Nenhuma figurinha encontrada${search?` para "${search}"`:''}.</div>`;
    return;
  }

  // Por grupo → seções com header (4 times por linha). Demais sorts → grid plano.
  if(detailSortBy==='group' && !search){
    const byGroup={};
    entries.forEach(([c,d])=>{const g=COUNTRY_GROUP[c]||'Z';(byGroup[g]=byGroup[g]||[]).push([c,d]);});
    gridEl.innerHTML=Object.keys(GROUPS).filter(g=>byGroup[g]).map(g=>{
      const cards=byGroup[g].sort((a,b)=>a[0].localeCompare(b[0])).map(([c,d])=>detailCardHTML(c,d)).join('');
      const label=g==='FWC'?'⭐ FIFA World Cup':'Grupo '+g;
      return `<div class="group-section"><div class="group-section-header">${label}</div><div class="detail-cards-grid">${cards}</div></div>`;
    }).join('');
  } else {
    entries=detailSorter(entries);
    gridEl.innerHTML=`<div class="detail-cards-grid">${entries.map(([c,d])=>detailCardHTML(c,d)).join('')}</div>`;
  }
  applyTwemoji(gridEl);
}

// ── HISTORY ───────────────────────────────────────
let histSearch='', histTypeFilter='all';
function onHistSearch(v){ histSearch=(v||'').trim().toLowerCase(); renderHistory(); }
function setHistFilter(t){
  histTypeFilter=t;
  document.querySelectorAll('.hist-type-filters .filter-btn').forEach(b=>b.classList.toggle('active', b.dataset.htf===t));
  renderHistory();
}

function renderHistory(){
  const tbody=document.getElementById('hist-body');
  const countEl=document.getElementById('hist-count');
  if(!history.length){
    if(countEl)countEl.textContent='';
    tbody.innerHTML=`<tr><td colspan="7" class="hist-empty">Nenhuma transação registrada ainda.</td></tr>`;return;
  }
  const TIPO_ICON={'Venda':'sell','Troca':'swap_horiz','Compra':'shopping_cart','Atualizacao':'tune'};
  const TIPO_TEXT={'Venda':'Venda','Troca':'Troca','Compra':'Compra','Atualizacao':'Atualização','—':'—'};
  let rows=history.map((h,i)=>({h,i}));
  if(histTypeFilter!=='all') rows=rows.filter(({h})=>h.txType===histTypeFilter);
  if(histSearch) rows=rows.filter(({h})=>
    (h.person||'').toLowerCase().includes(histSearch) ||
    (h.codes||[]).join(' ').toLowerCase().includes(histSearch) ||
    (h.ts||'').toLowerCase().includes(histSearch)
  );
  if(countEl) countEl.textContent = (histTypeFilter!=='all'||histSearch) ? `${rows.length} de ${history.length}` : `${history.length}`;
  if(!rows.length){tbody.innerHTML=`<tr><td colspan="7" class="hist-empty">Nenhum lançamento encontrado.</td></tr>`;return;}
  tbody.innerHTML=rows.map(({h,i})=>{
    const preview=h.codes.slice(0,5).join(', ')+(h.codes.length>5?` <span style="color:var(--muted)">+${h.codes.length-5} mais</span>`:'');
    const ico=TIPO_ICON[h.txType];
    const txt=TIPO_TEXT[h.txType]||h.txType||'—';
    const tipoCell=ico?`<span class="material-symbols-outlined hist-tipo-ico">${ico}</span>${txt}`:txt;
    return `<tr>
    <td style="color:var(--muted);white-space:nowrap;font-size:11px">${h.ts}</td>
    <td><span class="hist-badge ${h.type==='add'?'in':'out'}">${h.type==='add'?'+ Entrou':'− Saiu'}</span></td>
    <td class="hist-tipo">${tipoCell}</td>
    <td class="hist-person" title="${h.person}" style="overflow:hidden;text-overflow:ellipsis;max-width:100px">${h.person}</td>
    <td class="hist-codes" style="font-size:11px;color:var(--text);white-space:normal;word-break:break-word;">${preview}</td>
    <td style="text-align:right;font-weight:600">${h.count}</td>
    <td style="white-space:nowrap;overflow:visible;text-overflow:unset">
      ${isAdmin()?`<button class="icon-action edit" onclick="abrirEditModal(${i})" title="Editar"><span class="material-symbols-outlined">edit</span></button><button class="icon-action del" onclick="excluirTransacao(${i})" title="Apagar e reverter transação"><span class="material-symbols-outlined">delete</span></button>`:''}
    </td>
  </tr>`;
  }).join('');
}

// ── DELETE HISTORY ─────────────────────────────────
function excluirTransacao(idx) {
  if (!isAdmin()) return;
  const h = history[idx];
  if (!h) return;

  const codes = h.codes || [];
  if (h.type === 'add') {
    codes.forEach(code => {
      if (stock[code] > 0) { stock[code]--; if (stock[code] === 0) delete stock[code]; }
    });
  } else {
    codes.forEach(code => { stock[code] = (stock[code] || 0) + 1; });
  }

  history.splice(idx, 1);

  if (society) resetAndReplaySociety();
  saveHistory();
  saveStock();
  renderAll();
}

// ── EDIT HISTORY ──────────────────────────────────
let editIndex = null;

function abrirEditModal(idx) {
  const h = history[idx];
  if (!h) return;
  editIndex = idx;
  document.getElementById('edit-meta').textContent =
    `${h.ts}  ·  ${h.type==='add'?'+ Entrou':'− Saiu'}  ·  ${h.count} figurinha(s)`;
  const tipoSel = document.getElementById('edit-tipo');
  tipoSel.value = h.txType || '—';
  if (!tipoSel.value) tipoSel.value = '—';
  document.getElementById('edit-pessoa').value = h.person || '';
  document.getElementById('edit-codes').value = (h.codes || []).join(', ');
  document.getElementById('edit-dialog').show();
}

function fecharEditModal() {
  document.getElementById('edit-dialog').close();
  editIndex = null;
}

function salvarEdicaoHistorico() {
  if (editIndex === null) return;
  const h = history[editIndex];

  const newCodes = parseCodes(document.getElementById('edit-codes').value);
  const oldCodes = h.codes || [];

  const oldSet = new Set(oldCodes);
  const newSet = new Set(newCodes);
  const removedFromTx = oldCodes.filter(c => !newSet.has(c));
  const addedToTx    = newCodes.filter(c => !oldSet.has(c));

  if (h.type === 'add') {
    removedFromTx.forEach(code => {
      if (stock[code] > 0) { stock[code]--; if (stock[code] === 0) delete stock[code]; }
    });
    addedToTx.forEach(code => { stock[code] = (stock[code] || 0) + 1; });
  } else {
    removedFromTx.forEach(code => { stock[code] = (stock[code] || 0) + 1; });
    addedToTx.forEach(code => {
      if (stock[code] > 0) { stock[code]--; if (stock[code] === 0) delete stock[code]; }
    });
  }

  history[editIndex].txType = document.getElementById('edit-tipo').value;
  history[editIndex].person = sanitizePerson(document.getElementById('edit-pessoa').value);
  history[editIndex].codes  = newCodes;
  history[editIndex].count  = newCodes.length;

  fecharEditModal();
  if (society) resetAndReplaySociety();
  saveHistory();
  saveStock();
  renderAll();
}

// ── TROCA ─────────────────────────────────────────
let trocaHaveList=[];
let trocaNoList=[];
function consultarTroca(){
  const raw=document.getElementById('troca-input').value;
  const info=document.getElementById('minha-lista-info');
  const codes=parseCodes(raw);
  if(!codes.length){
    if(info) info.innerHTML = raw.trim()
      ? `<span style="color:var(--md-sys-color-tertiary)">⚠️ Não reconheci nenhum código. Use o formato <strong>MEX1, CAN5, 00</strong>…</span>`
      : '';
    document.getElementById('troca-result').style.display='none';
    return;
  }
  if(info) info.innerHTML='';
  trocaHaveList=[];const have=[],nothave=[];
  codes.forEach(code=>{const qty=stock[code]||0;if(qty>0 && !separados.has(code)){have.push({code,qty});trocaHaveList.push(code);}else nothave.push(code);});
  trocaNoList=nothave.slice();
  document.getElementById('troca-count-have').textContent=`${have.length} disponíve${have.length!==1?'is':'l'}`;
  document.getElementById('troca-count-no').textContent=`${nothave.length} indisponíve${nothave.length!==1?'is':'l'}`;
  document.getElementById('troca-have').innerHTML=have.length?have.map(({code})=>`<span class="troca-chip-have">${code}</span>`).join(''):`<span class="troca-empty-msg">Nenhuma das que você procura está disponível agora.</span>`;
  document.getElementById('troca-nothave').innerHTML=nothave.map(c=>`<span class="troca-chip-no">${c}</span>`).join('');
  document.getElementById('troca-block-no').style.display=nothave.length?'':'none';
  document.getElementById('troca-block-have').style.display=have.length?'':'none';
  const priceEl=document.getElementById('troca-price');
  if(have.length){
    const {fwc,escudos,tradicionais}=classificarCodigos(trocaHaveList);
    const valor=calcularPreco(fwc,escudos,tradicionais);
    priceEl.style.display='';
    priceEl.innerHTML=`<div class="troca-price-main"><span class="material-symbols-outlined">sell</span><span>Total <strong>${valor}</strong></span><span class="troca-price-qtd">${have.length} figurinha${have.length>1?'s':''}</span></div><div class="troca-price-detail">FWC e Escudos R$ 3,00 · Tradicionais R$ 1,50</div>`;
  } else { priceEl.style.display='none'; }
  document.getElementById('troca-none').style.display=have.length?'none':'flex';
  document.getElementById('troca-actions').style.display=have.length?'flex':'none';
  document.getElementById('troca-hint').style.display=have.length?'flex':'none';
  const res=document.getElementById('troca-result');res.style.display='block';res.scrollIntoView({behavior:'smooth',block:'nearest'});
  document.getElementById('btn-whatsapp-troca').style.display=have.length?'inline-flex':'none';
}
function limparTroca(){document.getElementById('troca-input').value='';document.getElementById('troca-result').style.display='none';document.getElementById('btn-whatsapp-troca').style.display='none';trocaHaveList=[];trocaNoList=[];limparSelecionadas();}

// ── SELEÇÃO POR CLIQUE (acervo → campo de busca, em memória) ──
let selecionadas = new Set();
function toggleSelecionada(el, code){
  if(selecionadas.has(code)){ selecionadas.delete(code); el.classList.remove('selected'); }
  else { selecionadas.add(code); el.classList.add('selected'); }
  syncSelecionadas();
}
function syncSelecionadas(){
  const arr=[...selecionadas];
  const inp=document.getElementById('troca-input');
  if(inp) inp.value=arr.join(', ');
  const cnt=document.getElementById('sel-count');
  if(cnt) cnt.textContent=arr.length;
  updateSelBar();
}
// A barra de seleção só aparece na Consulta (onde estão os chips)
function updateSelBar(){
  const bar=document.getElementById('sel-bar');
  if(!bar)return;
  const onConsulta=document.getElementById('page-consulta')?.classList.contains('active');
  bar.style.display=(selecionadas.size && onConsulta)?'flex':'none';
}
function limparSelecionadas(){
  if(!selecionadas.size) return;
  selecionadas.clear();
  document.querySelectorAll('.sticker-chip.selected').forEach(c=>c.classList.remove('selected'));
  syncSelecionadas();
}
function buscarSelecionadas(){
  window.scrollTo({top:0,behavior:'smooth'});
  consultarTroca();
}

// ── SEPARAR LISTA (reserva temporária em memória — some ao recarregar/fechar) ──
let separados = new Set();
function separarLista(){
  if(!trocaHaveList.length) return;
  trocaHaveList.forEach(c=>separados.add(c));
  renderSeparadas();
  limparTroca();
  document.getElementById('troca-input').focus();
}
function devolverSeparadas(){
  separados.clear();
  renderSeparadas();
}

// ── SHARE (QR Code) ───────────────────────────────
function abrirShare(){ document.getElementById('share-overlay')?.classList.add('open'); }
function fecharShare(){ document.getElementById('share-overlay')?.classList.remove('open'); }
function copiarLink(){
  navigator.clipboard.writeText('https://stickers-app-gnr.web.app/')
    .then(()=>{
      const b=document.getElementById('share-copy-btn');
      if(!b)return; const o=b.innerHTML;
      b.innerHTML='<span class="material-symbols-outlined">check</span> Link copiado!';
      setTimeout(()=>{b.innerHTML=o;},2000);
    })
    .catch(()=>prompt('Copie o link:', 'https://stickers-app-gnr.web.app/'));
}
function renderSeparadas(){
  const panel=document.getElementById('separadas-panel');
  const chips=document.getElementById('separadas-chips');
  const count=document.getElementById('separadas-count');
  if(!panel) return;
  const arr=[...separados];
  panel.style.display = arr.length ? '' : 'none';
  if(count) count.textContent = arr.length;
  if(chips){
    chips.innerHTML = arr.map(c=>`<span class="separada-chip">${c}</span>`).join('');
    applyTwemoji(chips);
  }
}

// ── MINHA LISTA ───────────────────────────────────
function salvarMinhaLista(){
  const val=document.getElementById('troca-input').value.trim();
  if(!val){document.getElementById('minha-lista-info').textContent='⚠️ Campo vazio.';return;}
  try{localStorage.setItem(SK_LISTA,val);const n=parseCodes(val).length;document.getElementById('minha-lista-info').textContent=`✅ Lista salva com ${n} figurinhas!`;}
  catch{document.getElementById('minha-lista-info').textContent='❌ Erro ao salvar. Tente copiar a lista manualmente.';}
}
function carregarMinhaLista(){
  try{const v=localStorage.getItem(SK_LISTA);
    if(!v){document.getElementById('minha-lista-info').textContent='⚠️ Nenhuma lista salva.';return;}
    document.getElementById('troca-input').value=v;
    const n=parseCodes(v).length;
    document.getElementById('minha-lista-info').textContent=`📋 Lista carregada com ${n} figurinhas. Clique em Consultar!`;
  }catch{document.getElementById('minha-lista-info').textContent='❌ Erro ao carregar.';}
}
function limparMinhaLista(){
  try{localStorage.removeItem(SK_LISTA);document.getElementById('minha-lista-info').textContent='🗑 Lista apagada.';}catch{}
}

// ── PRICE CALCULATION ─────────────────────────────
function calcularPreco(fwc, escudos, tradicionais) {
  const total = (fwc.length + escudos.length) * 3.00 + tradicionais.length * 1.50;
  return total.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
}

function classificarCodigos(lista) {
  const fwc=[], escudos=[], tradicionais=[];
  lista.forEach(code=>{
    const m=code.match(/^([A-Z]+)(\d+)$/);
    if(!m){tradicionais.push(code);return;}
    const[,country,numStr]=m; const num=parseInt(numStr);
    if(country==='FWC') fwc.push(code);
    else if(num===1)    escudos.push(code);
    else                tradicionais.push(code);
  });
  return {fwc, escudos, tradicionais};
}

function montarMensagem(fwc, escudos, tradicionais, naoEncontradas) {
  const total = fwc.length + escudos.length + tradicionais.length;
  const valor = calcularPreco(fwc, escudos, tradicionais);
  const all   = [...fwc, ...escudos, ...tradicionais];
  const linhas = [
    'Olá, Lucas! 👋',
    '',
    'Tenho interesse nestas figurinhas que você tem disponíveis:',
    '',
    all.join(', '),
    '',
    '━━━━━━━━━━━━━━',
  ];
  if(fwc.length)          linhas.push(`🌟 FWC: ${fwc.length}`);
  if(escudos.length)      linhas.push(`🛡 Escudos: ${escudos.length}`);
  if(tradicionais.length) linhas.push(`⚽ Tradicionais: ${tradicionais.length}`);
  linhas.push(
    `📦 Total: ${total} figurinha${total>1?'s':''}`,
    '',
    `💰 Valor: ${valor}`,
    `Tabela: FWC e Escudos R$ 3,00 · Tradicionais R$ 1,50`,
    '━━━━━━━━━━━━━━'
  );
  if(naoEncontradas && naoEncontradas.length){
    linhas.push(
      '',
      `❌ Não encontrei estas (${naoEncontradas.length}) — ainda procuro:`,
      naoEncontradas.join(', '),
      '━━━━━━━━━━━━━━'
    );
  }
  linhas.push(
    '',
    'Pode separar e reservar essas pra mim? Já combino o pagamento e a retirada. 🙌'
  );
  return linhas.join('\n');
}

function abrirWhatsapp(){
  if(!trocaHaveList.length)return;
  const {fwc, escudos, tradicionais} = classificarCodigos(trocaHaveList);
  const msg = montarMensagem(fwc, escudos, tradicionais, trocaNoList);
  const url='https://wa.me/5511981503805?text='+encodeURIComponent(msg);
  window.open(url,'_blank');
}

function copiarResultado(){
  if(!trocaHaveList.length)return;
  const txt = trocaHaveList.join(', '); // lista crua de códigos — pra colar na baixa do acervo
  navigator.clipboard.writeText(txt)
    .then(()=>{
      const b=document.querySelector('.btn-copy-result');
      if(!b)return;
      const o=b.innerHTML;
      b.innerHTML='<span class="material-symbols-outlined">check</span> Copiado!';
      setTimeout(()=>{b.innerHTML=o;},2000);
    })
    .catch(()=>prompt('Copie os códigos:', txt));
}


// ── GESTÃO CHARTS ─────────────────────────────────
let chartEvol = null;

function renderCoverage(by){
  const el=document.getElementById('chart-coverage');if(!el)return;
  const grpOrder=Object.keys(GROUPS);
  const total_per_group=80;
  el.innerHTML=grpOrder.map(g=>{
    const cs=GROUPS[g];let u=0;
    cs.forEach(c=>{if(by[c])u+=by[c].unique;});
    const pct=Math.min(100,Math.round((u/total_per_group)*100));
    const color=pct>=70?'var(--green)':pct>=40?'var(--copa-gold)':'var(--copa-red)';
    return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:12px">
      <span style="width:52px;font-family:Barlow Condensed,sans-serif;font-weight:700;color:var(--muted)">${g==='FWC'?'FWC':'Gr. '+g}</span>
      <div style="flex:1;background:var(--surface3);border-radius:6px;height:18px;overflow:hidden">
        <div style="width:${pct}%;background:${color};height:18px;border-radius:6px;transition:width .4s;display:flex;align-items:center;padding:0 8px">
          <span style="font-size:10px;color:#fff;font-weight:700;white-space:nowrap">${pct>15?pct+'%':''}</span>
        </div>
      </div>
      <span style="width:60px;text-align:right;font-weight:600;color:var(--text)">${u}/${total_per_group}</span>
    </div>`;
  }).join('');
}

function renderHeatmap(by){
  const el=document.getElementById('chart-heatmap');if(!el)return;
  const max=Math.max(...Object.values(by).map(d=>d.unique),1);
  const grpOrder=Object.keys(GROUPS);
  el.innerHTML=grpOrder.map(g=>{
    const cs=GROUPS[g];
    const cards=cs.map(c=>{
      const d=by[c]||{total:0,unique:0};
      const pct=d.unique/max;
      const r=Math.round(200*(1-pct)+10), gr=Math.round(150*pct), b=30;
      const bg=`rgb(${r},${gr},${b})`;
      const textColor=pct>0.4?'#fff':'var(--text)';
      return `<div style="background:${bg};border-radius:8px;padding:8px 6px;text-align:center;color:${textColor};font-size:11px;font-weight:700">
        <div style="font-size:16px">${FLAGS[c]||'🏳️'}</div>
        <div>${c}</div>
        <div style="font-size:13px;margin-top:2px">${d.unique}</div>
      </div>`;
    }).join('');
    return `<div style="grid-column:1/-1">
      <div style="font-size:11px;color:var(--muted);font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:1px">Grupo ${g}</div>
      <div class="heatmap-grid" style="gap:6px;margin-bottom:14px">${cards}</div>
    </div>`;
  }).join('');
  applyTwemoji(el);
}

function renderEvolution(){
  const canvas=document.getElementById('chart-evolution');
  if(!canvas)return;
  if(!window.Chart){
    const p=canvas.parentElement.querySelector('p');
    if(p)p.textContent='⚠️ Gráfico indisponível — recarregue a página.';
    return;
  }
  if(chartEvol){chartEvol.destroy();chartEvol=null;}
  if(!history.length){canvas.parentElement.querySelector('p').textContent='Nenhuma transação registrada ainda.';return;}
  const daily={};
  history.slice().reverse().forEach(h=>{
    const day=h.ts.split(' ')[0];
    if(!daily[day])daily[day]={in:0,out:0};
    if(h.type==='add')daily[day].in+=h.count;
    else daily[day].out+=h.count;
  });
  const labels=Object.keys(daily).sort();
  const ins=labels.map(d=>daily[d].in);
  const outs=labels.map(d=>daily[d].out);
  const dark=document.documentElement.getAttribute('data-theme')==='dark';
  const txtColor   = dark ? '#E3E2E9' : '#1A1B20';
  const mutedColor = dark ? '#C4C6D0' : '#44464F';
  const gridColor  = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)';
  chartEvol=new Chart(canvas,{
    type:'bar',
    data:{labels,datasets:[
      {label:'Entradas',data:ins,backgroundColor:'rgba(10,124,78,.75)',borderRadius:4},
      {label:'Saídas',data:outs,backgroundColor:'rgba(200,16,46,.65)',borderRadius:4}
    ]},
    options:{responsive:true,plugins:{legend:{labels:{color:txtColor},position:'top'}},
      scales:{x:{ticks:{color:mutedColor},grid:{color:gridColor}},y:{ticks:{color:mutedColor},grid:{color:gridColor}}}}
  });
}

function renderPessoas(){
  const el=document.getElementById('chart-pessoas');if(!el)return;
  if(!history.length){el.innerHTML='<p style="color:var(--muted);font-size:13px">Nenhuma transação registrada ainda.</p>';return;}
  const pessoaMap={};
  history.forEach(h=>{
    const p=h.person||'—';
    if(!pessoaMap[p])pessoaMap[p]={total:0,vendas:0,trocas:0,compras:0,ultima:h.ts};
    pessoaMap[p].total+=h.count;
    const t=(h.txType||'').toLowerCase();
    if(t==='venda')pessoaMap[p].vendas+=h.count;
    else if(t==='troca')pessoaMap[p].trocas+=h.count;
    else if(t==='compra')pessoaMap[p].compras+=h.count;
  });
  const sorted=Object.entries(pessoaMap).sort((a,b)=>b[1].total-a[1].total);
  const max=sorted[0]?.[1]?.total||1;
  el.innerHTML=`<table style="width:100%;border-collapse:collapse;font-size:13px">
    <thead><tr style="background:linear-gradient(90deg,var(--copa-blue),#001f6b)">
      <th style="padding:10px 12px;text-align:left;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">#</th>
      <th style="padding:10px 12px;text-align:left;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Pessoa</th>
      <th style="padding:10px 12px;text-align:right;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Total</th>
      <th style="padding:10px 12px;text-align:right;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Vendas</th>
      <th style="padding:10px 12px;text-align:right;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Trocas</th>
      <th style="padding:10px 12px;text-align:right;color:rgba(255,255,255,.75);font-family:Barlow Condensed,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:1px">Última</th>
    </tr></thead>
    <tbody>
    ${sorted.map(([p,d],i)=>{
      const pct=Math.round((d.total/max)*100);
      const medal=i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1;
      return `<tr style="border-top:1px solid var(--border)">
        <td style="padding:9px 12px;color:var(--muted)">${medal}</td>
        <td style="padding:9px 12px;font-weight:600">${p}</td>
        <td style="padding:9px 12px;text-align:right;font-weight:700;color:var(--copa-blue)">${d.total}</td>
        <td style="padding:9px 12px;text-align:right;color:var(--green)">${d.vendas||0}</td>
        <td style="padding:9px 12px;text-align:right;color:var(--copa-gold)">${d.trocas||0}</td>
        <td style="padding:9px 12px;text-align:right;color:var(--muted);font-size:11px">${d.ultima}</td>
      </tr>`;
    }).join('')}
    </tbody>
  </table>`;
  applyTwemoji(el);
}

// ── EXPORT XLSX ───────────────────────────────────
function exportarHistoricoXLSX(){
  if(!history.length){alert('Nenhuma transação para exportar.');return;}
  if(!window.XLSX){alert('Biblioteca XLSX não carregada ainda. Aguarde e tente novamente.');return;}
  const rows=history.map(h=>({
    'Data/Hora':h.ts,
    'Ação':h.type==='add'?'Entrou':'Saiu',
    'Tipo':h.txType||'—',
    'Pessoa':h.person||'—',
    'Figurinhas':h.codes.join(', '),
    'Quantidade':h.count
  }));
  const ws=XLSX.utils.json_to_sheet(rows);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Histórico');
  const cols=[{wch:18},{wch:10},{wch:10},{wch:20},{wch:60},{wch:10}];
  ws['!cols']=cols;
  XLSX.writeFile(wb,'historico_figurinhas_copa2026.xlsx');
}

// ── WISH LIST — LISTA DE FALTANTES ────────────────
const CODE_TO_NAME_PT = {
  MEX:'México',RSA:'África do Sul',KOR:'Coreia do Sul',CZE:'República Tcheca',
  CAN:'Canadá',BIH:'Bósnia e Herzegovina',QAT:'Catar',SUI:'Suíça',
  BRA:'Brasil',MAR:'Marrocos',HAI:'Haiti',SCO:'Escócia',
  USA:'Estados Unidos',PAR:'Paraguai',AUS:'Austrália',TUR:'Turquia',
  GER:'Alemanha',CUW:'Curaçao',CIV:'Costa do Marfim',ECU:'Equador',
  NED:'Holanda',JPN:'Japão',SWE:'Suécia',TUN:'Tunísia',
  BEL:'Bélgica',EGY:'Egito',IRN:'Irã',NZL:'Nova Zelândia',
  ESP:'Espanha',CPV:'Cabo Verde',KSA:'Arábia Saudita',URU:'Uruguai',
  FRA:'França',SEN:'Senegal',IRQ:'Iraque',NOR:'Noruega',
  ARG:'Argentina',ALG:'Argélia',AUT:'Áustria',JOR:'Jordânia',
  POR:'Portugal',COD:'Congo RD',UZB:'Uzbequistão',COL:'Colômbia',
  ENG:'Inglaterra',CRO:'Croácia',GHA:'Gana',PAN:'Panamá',FWC:'FWC ⭐'
};

const TOTAL_PER_TEAM = 20;
let wishData = [];

function gerarListaFaltantes() {
  const qty = Math.max(1, parseInt(document.getElementById('wish-qty').value) || 50);
  const by = computeStats();
  const teams = ALL_COUNTRIES;

  const teamMissing = [];
  for (const code of teams) {
    const owned = by[code] ? by[code].unique : 0;
    const missing = [];
    const start = code === 'FWC' ? 0 : 1;
    const end   = code === 'FWC' ? 19 : TOTAL_PER_TEAM;
    for (let n = start; n <= end; n++) {
      const key = code + n;
      if (!stock[key] || stock[key] <= 0) missing.push(n);
    }
    if (missing.length > 0) {
      teamMissing.push({ code, name: CODE_TO_NAME_PT[code]||code, owned, missing });
    }
  }

  teamMissing.sort((a,b) => a.owned - b.owned || a.name.localeCompare(b.name));

  let remaining = qty;
  wishData = [];
  for (const team of teamMissing) {
    if (remaining <= 0) break;
    const slice = team.missing.slice(0, remaining);
    wishData.push({ ...team, slice });
    remaining -= slice.length;
  }

  const box = document.getElementById('wish-result');
  const total = wishData.reduce((s,t) => s+t.slice.length, 0);

  if (!wishData.length) {
    box.innerHTML = '<div class="wish-empty">🎉 Você tem todas as figurinhas!</div>';
  } else {
    box.innerHTML = wishData.map(t => {
      const badgeCls = t.owned <= 3 ? 'low' : '';
      const codes = t.slice.map(n => `<span class="wish-chip">${t.code}${n}</span>`).join('');
      return `<div class="wish-team-block">
        <div class="wish-team-header">
          <span class="wish-team-name">${FLAGS[t.code]||''} ${t.name}</span>
          <span class="wish-team-badge ${badgeCls}">${t.owned}/${TOTAL_PER_TEAM}</span>
        </div>
        <div class="wish-chips">${codes}</div>
      </div>`;
    }).join('<hr style="border:none;border-top:1px solid var(--border);margin:12px 0">');
  }

  document.getElementById('wish-summary').textContent =
    `${total} figurinhas faltantes · ${wishData.length} seleções · limite: ${qty}`;
  box.style.display = 'block';
  document.getElementById('btn-wish-copy').style.display = wishData.length ? 'flex' : 'none';
  applyTwemoji(box);
}

function limparListaFaltantes() {
  wishData = [];
  document.getElementById('wish-result').style.display = 'none';
  document.getElementById('btn-wish-copy').style.display = 'none';
  document.getElementById('wish-summary').textContent = '';
  document.getElementById('wish-qty').value = '50';
}

function copiarListaFaltantes() {
  if (!wishData.length) return;
  const lines = [];
  lines.push('Lista de figurinhas faltantes em meu acervo por ordem de prioridade das seleções com menos figurinhas distintas:');
  lines.push('');
  wishData.forEach(t => {
    lines.push(`${t.name} (${t.owned}/${TOTAL_PER_TEAM})`);
    lines.push(t.slice.map(n => t.code+n).join(', '));
    lines.push('');
  });
  lines.push('─────────────────────');
  lines.push('Gerado por Lucas Nascimento | Controle de Figurinhas Copa 2026');

  const txt = lines.join('\n');
  navigator.clipboard.writeText(txt)
    .then(() => {
      const b = document.getElementById('btn-wish-copy');
      const orig = b.textContent;
      b.textContent = '✅ Lista copiada!';
      setTimeout(() => b.textContent = orig, 2500);
    })
    .catch(() => prompt('Copie a lista:', txt));
}

// ── SOCIETY ───────────────────────────────────────
const PARTNERS     = ['Lucas','Rafa','Maylson'];
const ALL_ENTITIES = ['Lucas','Rafa','Maylson','Estoque'];
const SOCIETY_START_DATE = '05/06/2026';
let society = null;

function parseBRDate(ts) {
  const m = ts ? ts.match(/(\d{2})\/(\d{2})\/(\d{4})/) : null;
  if (!m) return new Date(0);
  return new Date(parseInt(m[3]), parseInt(m[2])-1, parseInt(m[1]));
}
const SOCIETY_CUTOFF = parseBRDate(SOCIETY_START_DATE);

function stickerPrice(code) {
  const m = code.match(/^([A-Z]+)(\d+)$/);
  if(!m) return 1.50;
  const [,country, numStr] = m;
  return (country==='FWC' || parseInt(numStr)===1) ? 3.00 : 1.50;
}

function initSociety() {
  society = { startDate: SOCIETY_START_DATE, rotation: 0,
    partnerStock: { Lucas:{}, Rafa:{}, Maylson:{}, Estoque:{} },
    partners: {
      Lucas:   { added:0, sold:0, traded:0, soldValue:0 },
      Rafa:    { added:0, sold:0, traded:0, soldValue:0 },
      Maylson: { added:0, sold:0, traded:0, soldValue:0 },
      Estoque: { added:0, sold:0, traded:0, soldValue:0 }
    }
  };
}

function resetAndReplaySociety() {
  if(!society) initSociety();

  let rot = society.rotation = 0;
  const ps     = { Lucas:{}, Rafa:{}, Maylson:{}, Estoque:{} };
  const added  = { Lucas:0,  Rafa:0,  Maylson:0,  Estoque:0 };
  const sold   = { Lucas:0,  Rafa:0,  Maylson:0,  Estoque:0 };
  const traded = { Lucas:0,  Rafa:0,  Maylson:0,  Estoque:0 };
  const sv     = { Lucas:0,  Rafa:0,  Maylson:0,  Estoque:0 };
  let totalDiscount = 0;

  const relevant = history
    .filter(h => parseBRDate(h.ts||'') >= SOCIETY_CUTOFF)
    .slice().reverse();

  relevant.forEach(h => {
    const txType = h.txType || '—';
    if(txType === 'Venda' && h.discount) totalDiscount += Number(h.discount) || 0;

    if(h.type === 'add') {
      let target = 'Lucas';
      if(txType === 'Troca') {
        target = 'Estoque';
      } else if(h.person && h.person.toUpperCase().startsWith('S_')) {
        const raw = h.person.slice(2).trim();
        const match = ALL_ENTITIES.find(p => p.toLowerCase() === raw.toLowerCase());
        if(match) target = match;
      }
      (h.codes||[]).forEach(code => {
        ps[target][code] = (ps[target][code] || 0) + 1;
        added[target]++;
      });
    }

    else if(h.type === 'remove') {
      const isVenda  = (txType === 'Venda');
      const isTroca  = (txType === 'Troca');
      const isAjuste = (txType === 'Atualização' || txType === 'Atualizacao');

      (h.codes||[]).forEach(code => {
        const price = stickerPrice(code);

        let done = false;
        for(let i = 0; i < ALL_ENTITIES.length; i++) {
          const idx    = (rot + i) % ALL_ENTITIES.length;
          const entity = ALL_ENTITIES[idx];
          if((ps[entity][code] || 0) > 0) {
            ps[entity][code]--;
            if(ps[entity][code] === 0) delete ps[entity][code];

            if(isVenda) {
              sold[entity]++;
              sv[entity] += price;
              rot = (idx + 1) % ALL_ENTITIES.length;
            } else if(isTroca) {
              traded[entity]++;
            } else if(isAjuste) {
              if(added[entity] > 0) added[entity]--;
            } else {
              sold[entity]++;
              sv[entity] += price;
              rot = (idx + 1) % ALL_ENTITIES.length;
            }
            done = true; break;
          }
        }
        if(!done && isVenda)  { sold.Lucas++;  sv.Lucas += price; }
        else if(!done && isTroca)  { traded.Lucas++;  }
        else if(!done && isAjuste) { if(added.Lucas>0) added.Lucas--; }
      });
    }
  });

  const lucasCurrent = JSON.parse(JSON.stringify(stock));
  ['Rafa','Maylson','Estoque'].forEach(p => {
    Object.entries(ps[p]).forEach(([code,qty]) => {
      if(lucasCurrent[code]) { lucasCurrent[code] -= qty; if(lucasCurrent[code]<=0) delete lucasCurrent[code]; }
    });
  });
  Object.entries(ps.Lucas).forEach(([code,qty]) => {
    if(lucasCurrent[code]) { lucasCurrent[code] -= qty; if(lucasCurrent[code]<=0) delete lucasCurrent[code]; }
  });
  const lucasCurTotal = Object.values(lucasCurrent).reduce((s,v)=>s+v,0);
  const lucasFull = {...lucasCurrent};
  Object.entries(ps.Lucas).forEach(([code,qty]) => { lucasFull[code] = (lucasFull[code]||0)+qty; });
  const lucasAdded = lucasCurTotal + added.Lucas + sold.Lucas + traded.Lucas;

  society.rotation     = rot;
  society.totalDiscount = totalDiscount;
  society.partnerStock = { Lucas:lucasFull, Rafa:ps.Rafa, Maylson:ps.Maylson, Estoque:ps.Estoque };
  ALL_ENTITIES.forEach(p => {
    society.partners[p] = {
      added:   p==='Lucas' ? lucasAdded : added[p],
      sold:    sold[p],
      traded:  traded[p],
      soldValue: sv[p]
    };
  });
}

function processSocietyEntry() { /* no-op */ }

function renderSocietyModal() {
  if(!society) return;

  let totalRevenue=0, totalSold=0, totalTraded=0;
  ALL_ENTITIES.forEach(p => {
    totalRevenue += society.partners[p].soldValue;
    totalSold    += society.partners[p].sold;
    totalTraded  += society.partners[p].traded;
  });
  const totalDiscount = society.totalDiscount || 0;
  const netRevenue = totalRevenue - totalDiscount;
  const parte = netRevenue / 3;

  const brl = v => v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const rotPartner = ALL_ENTITIES[society.rotation % ALL_ENTITIES.length];
  const COLORS = {Lucas:'var(--copa-blue)', Rafa:'var(--copa-gold)', Maylson:'var(--green)', Estoque:'#9333ea'};
  const ICON   = {Lucas:'person', Rafa:'person', Maylson:'person', Estoque:'inventory_2'};

  // Hero (receita líquida = bruta − descontos)
  const hr=document.getElementById('soc-hero-revenue'); if(hr)hr.textContent=brl(netRevenue);
  const hp=document.getElementById('soc-hero-parte');   if(hp)hp.textContent=brl(parte);

  // Rodízio
  const rotFlow = ALL_ENTITIES.map(p => {
    const active=p===rotPartner;
    return `<span class="soc-rot-pill${active?' active':''}" style="--c:${COLORS[p]}">${p}</span>`;
  }).join('<span class="soc-rot-arrow">→</span>');
  document.getElementById('soc-rotation-info').innerHTML =
    `<div class="soc-rotation-head"><span class="material-symbols-outlined">sync</span> Próxima venda</div>
     <div class="soc-rotation-flow">${rotFlow}</div>
     <p class="soc-rotation-note">O rodízio avança só em <strong>vendas</strong> — trocas e ajustes não avançam.</p>`;

  // Cards dos sócios
  document.getElementById('soc-cards').innerHTML = ALL_ENTITIES.map(p => {
    const d = society.partners[p];
    const isEstoque = p==='Estoque';
    const emEstoque = Object.values(society.partnerStock[p]||{}).reduce((s,v)=>s+v, 0);
    const parteTag = isEstoque
      ? `<span class="soc-card-parte none">não rateia</span>`
      : `<span class="soc-card-parte">${brl(parte)}</span>`;
    return `<div class="soc-card${isEstoque?' estoque':''}" style="--c:${COLORS[p]}">
      <div class="soc-card-head">
        <span class="material-symbols-outlined">${ICON[p]}</span>
        <span class="soc-card-name">${p}${isEstoque?' <small>(trocas)</small>':''}</span>
        ${parteTag}
      </div>
      <div class="soc-card-stats">
        <div class="soc-stat"><b>${d.sold}</b><span>vendidas</span></div>
        <div class="soc-stat"><b class="soc-money">${brl(d.soldValue)}</b><span>arrecadado</span></div>
        <div class="soc-stat"><b>${emEstoque}</b><span>em estoque</span></div>
        <div class="soc-stat"><b>${d.traded}</b><span>trocadas</span></div>
        <div class="soc-stat"><b>${d.added}</b><span>inicial</span></div>
      </div>
    </div>`;
  }).join('');

  const totalStock = ALL_ENTITIES.reduce((s,p)=>
    s + Object.values(society.partnerStock[p]||{}).reduce((a,v)=>a+v,0), 0);
  const descontoRow = totalDiscount>0
    ? `<div class="soc-summary-row"><span>Descontos aplicados</span><span style="font-weight:700;color:#e07b39">− ${brl(totalDiscount)}</span></div>`
    : '';
  document.getElementById('soc-summary').innerHTML = `
    <div class="soc-summary-row"><span>Total em estoque calculado</span><span style="font-weight:700;color:var(--copa-blue)">${totalStock}</span></div>
    <div class="soc-summary-row"><span>Total figurinhas trocadas</span><span style="font-weight:700;color:#e07b39">${totalTraded}</span></div>
    <div class="soc-summary-row"><span>Total figurinhas vendidas</span><span style="font-weight:700;color:var(--copa-red)">${totalSold}</span></div>
    <div class="soc-summary-row"><span>Receita bruta de vendas</span><span style="font-weight:700">${brl(totalRevenue)}</span></div>
    ${descontoRow}
    <div class="soc-summary-row"><span>Receita líquida</span><span style="font-weight:700;color:var(--green)">${brl(netRevenue)}</span></div>
    <div class="soc-summary-row"><span>Parte de cada sócio (1/3)</span><span class="soc-stat-parte">${brl(parte)}</span></div>`;
}

function fecharSociedade() { document.getElementById('soc-dialog').close(); }
function abrirSociedade()  { renderSocietyModal(); document.getElementById('soc-dialog').show(); }

function toggleWidget(headEl){
  const w = headEl.closest('.dash-widget');
  if (w) w.classList.toggle('collapsed');
}

function setPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelectorAll('.bottom-nav-item').forEach(t => t.classList.remove('active'));
  const navTab = document.getElementById('nav-' + page);
  if (navTab) navTab.classList.add('active');
  document.querySelectorAll('.header-nav-item').forEach(i => i.classList.remove('active'));
  const hnav = document.getElementById('hnav-' + page);
  if (hnav) hnav.classList.add('active');
  window.scrollTo({top: 0, behavior: 'smooth'});
  if(page==='gestao'){const by=computeStats();renderRanking(by);renderCoverage(by);renderHeatmap(by);renderEvolution();renderPessoas();}
  if(page==='acervo'){renderHistory();}
  if(page==='sociedade'){renderSocietyModal();}
  updateSelBar();
  applyTwemoji();
}

loadTheme();initAuth();initFirebase();updateDirectionButtons();applyTwemoji();
