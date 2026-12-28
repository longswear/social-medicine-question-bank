/* 社会医学题库 PWA 4.0.7 */

/* ===== 兼容层：优先补齐旧版微信 WebView 可能缺少的 API ===== */
(function(){
  if(!Array.prototype.includes){
    Object.defineProperty(Array.prototype, 'includes', { configurable:true, writable:true, value:function(search, fromIndex){
      var len = this.length >>> 0; if(!len) return false;
      var i = Number(fromIndex) || 0; if(i < 0) i = Math.max(0, len + i);
      for(; i < len; i++){ if(this[i] === search || (search !== search && this[i] !== this[i])) return true; }
      return false;
    }});
  }
  if(!Array.prototype.find){
    Object.defineProperty(Array.prototype, 'find', { configurable:true, writable:true, value:function(fn, thisArg){
      for(var i = 0; i < this.length; i++){ if(fn.call(thisArg, this[i], i, this)) return this[i]; }
      return undefined;
    }});
  }
  if(!Array.prototype.flat){
    Object.defineProperty(Array.prototype, 'flat', { configurable:true, writable:true, value:function(depth){
      var d = depth === undefined ? 1 : Number(depth);
      var out = [];
      (function walk(arr, level){
        for(var i = 0; i < arr.length; i++){
          var v = arr[i];
          if(Array.isArray(v) && level > 0) walk(v, level - 1); else out.push(v);
        }
      })(this, isNaN(d) ? 1 : d);
      return out;
    }});
  }
  if(!String.prototype.padStart){
    Object.defineProperty(String.prototype, 'padStart', { configurable:true, writable:true, value:function(target, pad){
      var s = String(this), p = pad === undefined ? ' ' : String(pad);
      target = target >>> 0; if(s.length >= target || !p.length) return s;
      var n = Math.ceil((target - s.length) / p.length);
      var fill = new Array(n + 1).join(p).slice(0, target - s.length);
      return fill + s;
    }});
  }
  if(!String.prototype.padEnd){
    Object.defineProperty(String.prototype, 'padEnd', { configurable:true, writable:true, value:function(target, pad){
      var s = String(this), p = pad === undefined ? ' ' : String(pad);
      target = target >>> 0; if(s.length >= target || !p.length) return s;
      var n = Math.ceil((target - s.length) / p.length);
      var fill = new Array(n + 1).join(p).slice(0, target - s.length);
      return s + fill;
    }});
  }
  if(!Object.values){ Object.values = function(obj){ var out = []; for(var k in obj){ if(Object.prototype.hasOwnProperty.call(obj, k)) out.push(obj[k]); } return out; }; }
  if(!Object.assign){ Object.assign = function(target){ if(target == null) throw new TypeError('Cannot convert undefined or null to object'); var to = Object(target); for(var i = 1; i < arguments.length; i++){ var src = arguments[i]; if(src == null) continue; for(var k in src){ if(Object.prototype.hasOwnProperty.call(src, k)) to[k] = src[k]; } } return to; }; }
  if(!Array.from){ Array.from = function(list){ var out = []; for(var i = 0; i < (list ? list.length : 0); i++) out.push(list[i]); return out; }; }
  if(window.Element){
    if(!Element.prototype.matches){ Element.prototype.matches = Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector; }
    if(!Element.prototype.closest){ Element.prototype.closest = function(sel){ var el = this; while(el && el.nodeType === 1){ if(el.matches(sel)) return el; el = el.parentElement || el.parentNode; } return null; }; }
  }
  if(window.NodeList && !NodeList.prototype.forEach){ NodeList.prototype.forEach = Array.prototype.forEach; }
  if(window.HTMLCollection && !HTMLCollection.prototype.forEach){ HTMLCollection.prototype.forEach = Array.prototype.forEach; }
})();

/* =========================================================
   数据（由河北医科大学学生自主练习平台《社会医学》题库整理）
   ========================================================= */
const QUESTIONS = window.__QUESTIONS_DATA__ || [];
const TOTAL = QUESTIONS.length;
const BY_ID = {};
QUESTIONS.forEach(q => { BY_ID[q.id] = q; });

const TYPES = {
  A1: { name:'A1型题',   desc:'单句型最佳选择题', kind:'single' },
  A3: { name:'A3型题',   desc:'病例组型/共用题干最佳选择题', kind:'single' },
  X:  { name:'X型题',    desc:'不定项选择题（多选、少选均不得分）', kind:'multi' }
};
const TYPE_ORDER = ['A1','A3','X'];
const BY_TYPE = {};
TYPE_ORDER.forEach(t => { BY_TYPE[t] = QUESTIONS.filter(q => q.type === t); });
QUESTIONS.forEach(q => {
  const T = TYPES[q.type] || {};
  q.kind = T.kind || 'single';
  q.typeName = T.name || q.type;
});
const CHAPTERS = [];
(() => {
  const m = new Map();
  QUESTIONS.forEach(q => {
    if(!m.has(q.chapter)) m.set(q.chapter, { no:q.chapter, name:q.chapterName, count:0 });
    m.get(q.chapter).count++;
  });
  [...m.values()].sort((a,b) => a.no - b.no).forEach(x => CHAPTERS.push(x));
})();
const LEGACY_MAP = {};
QUESTIONS.forEach(q => {
  const arr = Array.isArray(q.legacyIds) && q.legacyIds.length ? q.legacyIds : (q.legacyId ? [q.legacyId] : []);
  arr.forEach(oldId => { if(!LEGACY_MAP[oldId]) LEGACY_MAP[oldId] = q.id; });
});

/* =========================================================
   校库主观大题（学校老题库原题，独立数据、独立进度）
   与上面 A1 / A3 / X 选择题完全分开，不参与错题本、收藏、模考与选择题统计
   ========================================================= */
const SUBJECTIVES = window.__SUBJECTIVES_DATA__ || [];
const SUBJ_TOTAL = SUBJECTIVES.length;
const SUBJ_TYPES = {
  DEF:   { name:'名词解释',   desc:'解释社会医学核心名词' },
  SHORT: { name:'简答题',     desc:'简要回答要点，按踩分点核对' },
  ESSAY: { name:'论述题',     desc:'系统论述，结合教材展开' },
  CASE:  { name:'病例分析题', desc:'阅读案例材料，分问作答' }
};
const SUBJ_TYPE_ORDER = ['DEF','SHORT','ESSAY','CASE'];
const SUBJ_BY_TYPE = {};
SUBJ_TYPE_ORDER.forEach(t => { SUBJ_BY_TYPE[t] = SUBJECTIVES.filter(q => q.type === t); });
const SUBJ_CHAPTERS = [];
(() => {
  const m = new Map();
  SUBJECTIVES.forEach(q => {
    if(!m.has(q.chapter)) m.set(q.chapter, { no:q.chapter, name:q.chapterName, count:0 });
    m.get(q.chapter).count++;
  });
  [...m.values()].sort((a,b) => a.no - b.no).forEach(x => SUBJ_CHAPTERS.push(x));
})();
const SUBJ_BY_ID = {};
SUBJECTIVES.forEach(q => { SUBJ_BY_ID[q.id] = q; });

/* =========================================================
   本地存储
   ========================================================= */
const STORE_KEY = 'shehui_med_qb_v1';
const DATA_VERSION = 3;
function defaultStore(){
  return {
    dataVersion:DATA_VERSION,
    records:{}, wrong:{}, favs:[], mockHistory:[],
    activeSession:null, activePaper:null,
    settings:{ mockCfg:{ count:50, scope:'all', minutes:60 } }
  };
}
function mergeRecord(a, b){
  const ts = Math.max(a.ts || 0, b.ts || 0);
  const newer = (b.ts || 0) >= (a.ts || 0) ? b : a;
  return {
    seen:(a.seen || 0) + (b.seen || 0),
    right:(a.right || 0) + (b.right || 0),
    wrong:(a.wrong || 0) + (b.wrong || 0),
    last:newer.last || '', chosen:newer.chosen || [], ts
  };
}
function validSessionObj(x){
  return !!(x && typeof x === 'object' && Array.isArray(x.ids) && x.ids.length && x.ids.every(id => BY_ID[id]));
}
function normalizeStoreV3(d){
  const base = defaultStore();
  const s = Object.assign(base, d && typeof d === 'object' ? d : {});
  s.dataVersion = DATA_VERSION;
  s.records = (s.records && typeof s.records === 'object') ? s.records : {};
  s.wrong = (s.wrong && typeof s.wrong === 'object') ? s.wrong : {};
  Object.keys(s.records).forEach(k => { if(!BY_ID[k]) delete s.records[k]; });
  Object.keys(s.wrong).forEach(k => { if(!BY_ID[k]) delete s.wrong[k]; });
  s.favs = Array.isArray(s.favs) ? [...new Set(s.favs.map(Number).filter(id => !!BY_ID[id]))] : [];
  s.mockHistory = Array.isArray(s.mockHistory) ? s.mockHistory : [];
  s.settings = Object.assign({}, base.settings, s.settings || {});
  s.settings.mockCfg = Object.assign({}, base.settings.mockCfg, (s.settings && s.settings.mockCfg) || {});
  if(s.settings.mockCfg.scope !== 'choice' && s.settings.mockCfg.scope !== 'all') s.settings.mockCfg.scope = 'all';
  s.activeSession = validSessionObj(s.activeSession) ? s.activeSession : null;
  s.activePaper = validSessionObj(s.activePaper) ? s.activePaper : null;
  return s;
}
function migrateStore(d){
  d = (d && typeof d === 'object') ? d : {};
  // v2 及以上的键已经是当前新题号，只补齐结构，绝不再次套用 LEGACY_MAP
  if(Number(d.dataVersion) >= 2) return normalizeStoreV3(d);
  const base = defaultStore();
  const records = {}, wrong = {};
  Object.keys(d.records || {}).forEach(k => {
    const nid = LEGACY_MAP[k]; if(!nid || !BY_ID[nid]) return;
    const r = d.records[k] || {};
    records[nid] = records[nid] ? mergeRecord(records[nid], r) : Object.assign({ seen:0, right:0, wrong:0 }, r);
  });
  Object.keys(d.wrong || {}).forEach(k => {
    const nid = LEGACY_MAP[k]; if(!nid || !BY_ID[nid]) return;
    const w = d.wrong[k] || { count:1, ts:Date.now() };
    if(wrong[nid]){ wrong[nid] = { count:(wrong[nid].count || 1) + (w.count || 1), ts:Math.max(wrong[nid].ts || 0, w.ts || 0) }; }
    else wrong[nid] = { count:w.count || 1, ts:w.ts || Date.now() };
  });
  const favs = [];
  (Array.isArray(d.favs) ? d.favs : []).forEach(k => {
    const nid = LEGACY_MAP[k]; if(nid && BY_ID[nid] && favs.indexOf(nid) < 0) favs.push(nid);
  });
  base.records = records; base.wrong = wrong; base.favs = favs;
  base.mockHistory = Array.isArray(d.mockHistory) ? d.mockHistory : [];
  base.settings = Object.assign(base.settings, d.settings || {});
  base.settings.mockCfg = Object.assign({}, base.settings.mockCfg, (d.settings && d.settings.mockCfg) || {});
  return base;
}
function loadStore(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(!raw) return defaultStore();
    const d = JSON.parse(raw) || {};
    if(d.dataVersion !== DATA_VERSION){
      const migrated = migrateStore(d);
      try{ localStorage.setItem(STORE_KEY, JSON.stringify(migrated)); }catch(err){}
      return migrated;
    }
    return normalizeStoreV3(d);
  }catch(err){ return defaultStore(); }
}
let store = loadStore();
function save(){
  try{
    store.dataVersion = DATA_VERSION;
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }catch(err){
    console.error('保存失败', err);
    toast('进度保存失败（可能浏览器存储已满或被限制），请立即使用「导出学习进度」保存备份');
  }
}

/* 主观题独立存储：键名与选择题不同，互不读写 */
const SUBJ_STORE_KEY = 'shehui_med_subj_v1';
function defaultSubjStore(){ return { dataVersion:1, mastered:{} }; }
function loadSubjStore(){
  try{
    const raw = localStorage.getItem(SUBJ_STORE_KEY);
    if(!raw) return defaultSubjStore();
    const d = JSON.parse(raw) || {};
    const s = defaultSubjStore();
    s.mastered = (d.mastered && typeof d.mastered === 'object') ? d.mastered : {};
    Object.keys(s.mastered).forEach(k => { if(!SUBJ_BY_ID[k]) delete s.mastered[k]; });
    return s;
  }catch(err){ return defaultSubjStore(); }
}
let subjStore = loadSubjStore();
function saveSubj(){
  try{ localStorage.setItem(SUBJ_STORE_KEY, JSON.stringify(subjStore)); }catch(err){}
}
function subjMasteredCount(){ return Object.keys(subjStore.mastered || {}).length; }

/* 学习进度备份：导出 / 导入（选择题与主观题分开存储，但同一备份文件各自还原） */
function makeBackupPayload(){
  return {
    app:'shehui_med_bank', schemaVersion:DATA_VERSION,
    exportedAt:new Date().toISOString(),
    store:store, subjStore:subjStore
  };
}
function downloadBackup(){
  const payload = makeBackupPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type:'application/json' });
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  const name = `社会医学题库备份_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}.json`;
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast('学习进度备份已导出');
}
function applyBackupPayload(obj){
  if(!obj || obj.app !== 'shehui_med_bank' || !obj.store || typeof obj.store !== 'object') throw new Error('invalid backup');
  stopMockTimer();
  const incoming = obj.store;
  store = (incoming.dataVersion == null || Number(incoming.dataVersion) < 2) ? migrateStore(incoming) : normalizeStoreV3(incoming);
  save();
  subjStore = defaultSubjStore();
  const sm = (obj.subjStore && obj.subjStore.mastered && typeof obj.subjStore.mastered === 'object') ? obj.subjStore.mastered : {};
  Object.keys(sm).forEach(k => { if(SUBJ_BY_ID[k]) subjStore.mastered[k] = sm[k]; });
  saveSubj();
  ui.practice = store.activeSession || null;
  ui.paper = store.activePaper || null;
  ui.study = { type:'ALL', ch:'ALL', q:'', page:1 };
  ui.subj = { type:'ALL', ch:'ALL', status:'ALL', q:'', page:1, open:new Set() };
  ui.openDetails = new Set();
  ui.mockCfg = Object.assign({ count:50, scope:'all', minutes:60 }, store.settings.mockCfg);
  closeModal();
  return true;
}

/* =========================================================
   界面状态
   ========================================================= */
const ui = {
  route:'home',
  practice: store.activeSession || null,
  paper: store.activePaper || null,
  study: { type:'ALL', ch:'ALL', q:'', page:1 },
  subj: { type:'ALL', ch:'ALL', status:'ALL', q:'', page:1, open:new Set() },
  openDetails: new Set(),
  mockCfg: Object.assign({ count:50, scope:'all', minutes:60 }, store.settings.mockCfg)
};
const PAGE_SIZE = 10;
const VALID_ROUTES = ['home','practice','study','subjective','mock','mockroom','mockresult','wrong','fav'];

/* =========================================================
   工具函数
   ========================================================= */
const ESC_MAP = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC_MAP[c]); }
function shuffle(arr){
  const a = arr.slice();
  for(let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function sameSet(a, b){
  if(a.length !== b.length) return false;
  const s = new Set(a);
  return b.every(x => s.has(x));
}
function isFav(id){ return store.favs.indexOf(id) >= 0; }
function fmtDate(ts){
  const d = new Date(ts || Date.now());
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function fmtClock(ms){
  let total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  const p = n => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}
function fmtDuration(sec){
  sec = Math.max(0, Math.round(sec || 0));
  if(sec < 60) return `${sec} 秒`;
  const m = Math.floor(sec / 60), s = sec % 60;
  if(m < 60) return s ? `${m} 分 ${s} 秒` : `${m} 分钟`;
  const h = Math.floor(m / 60), mm = m % 60;
  return mm ? `${h} 小时 ${mm} 分` : `${h} 小时`;
}
function hl(text, query){
  const t = String(text == null ? '' : text);
  const tokens = String(query || '').trim().split(/\s+/).filter(x => x && !/^(ans:|p\d+$)/i.test(x));
  if(!tokens.length) return esc(t);
  const pat = tokens.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length).join('|');
  const re = new RegExp(pat, 'gi');
  let out = '', last = 0, m;
  while((m = re.exec(t))){
    if(m.index === last && m[0] === ''){ re.lastIndex++; continue; }
    out += esc(t.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
    last = m.index + m[0].length;
  }
  return out + esc(t.slice(last));
}
function typeBadgeLabel(q){
  if(q.type === 'A3') return q.typeName + ' · 共用题干';
  if(q.kind === 'single') return q.typeName + ' · 单选';
  if(q.kind === 'multi') return q.typeName + ' · 多选';
  return q.typeName;
}
function pagesLabel(q){
  const p = Array.isArray(q.pages) ? q.pages.filter(x => x !== null && x !== '') : [];
  return p.length ? '教材 P' + p.join('、P') : '讲义/大纲补充 · 6版未单列';
}
function metaRowHtml(q){
  const p = Array.isArray(q.pages) ? q.pages : [];
  const pageTag = p.length
    ? `<span class="meta-tag page">教材 P${p.join('、P')}</span>`
    : `<span class="meta-tag extra">讲义/大纲补充 · 6版未单列</span>`;
  const src = q.source ? `<span class="src-tag src-${esc(q.source)}">${esc(q.source)}</span>` : '';
  const legacy = q.legacyId ? `<span class="meta-tag">原题 #${q.legacyId}</span>` : '';
  const tags = Array.isArray(q.tags) ? q.tags.map(t => `<span class="meta-tag legacy-book">${esc(t)}</span>`).join('') : '';
  return `<div class="meta-row">
    <span class="badge t-${q.type}">${typeBadgeLabel(q)}</span>
    <span class="meta-tag">第${q.chapter}章 ${esc(q.chapterName)}</span>
    ${tags}${pageTag}${src}${legacy}
  </div>`;
}
function sharedStemHtml(q){
  if(!q.sharedStem) return '';
  return `<div class="shared-stem"><div class="shared-label">共用题干</div>${esc(q.sharedStem)}</div>`;
}
function expBoxHtml(q){
  if(!q.exp) return '';
  const p = Array.isArray(q.pages) ? q.pages.filter(x => x !== null && x !== '') : [];
  const note = q.note ? `<div class="exp-note"><b>说明：</b>${esc(q.note)}</div>` : '';
  const srcNote = q.srcNote ? `<div class="exp-note"><b>题型转换说明：</b>${esc(q.srcNote)}</div>` : '';
  const foot = `<div class="exp-foot"><b>教材溯源：</b>${p.length ? '《社会医学》第6版 P' + p.join('、P') : '《社会医学》第6版正文未单列，本考点依据学习讲义/复习大纲保留'}${q.source ? ' · 来源：' + esc(q.source) : ''}</div>`;
  return `<div class="exp-box"><div class="exp-head">解析</div><div>${esc(q.exp)}</div>${note}${srcNote}${foot}</div>`;
}

/* Toast */
let toastTimer = null;
function toast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* Modal */
const modalRoot = document.getElementById('modal-root');
let modalMaskHandler = null;
let modalResolve = null;
function openModal(html, onMaskClose){
  modalRoot.innerHTML = `<div class="modal-mask"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  modalMaskHandler = onMaskClose || null;
  const mask = modalRoot.querySelector('.modal-mask');
  mask.addEventListener('mousedown', e => {
    if(e.target === mask){ if(modalMaskHandler) modalMaskHandler(); }
  });
  document.body.style.overflow = 'hidden';
}
function closeModal(result){
  const resolve = modalResolve;
  modalResolve = null;
  modalRoot.innerHTML = '';
  modalMaskHandler = null;
  document.body.style.overflow = '';
  if(resolve) resolve(result === true);
}
function confirmModal(opts){
  return new Promise(resolve => {
    openModal(`
      <div class="modal-head"><h3>${esc(opts.title || '请确认')}</h3></div>
      <div class="modal-body"><p class="confirm-text">${esc(opts.text || '')}</p></div>
      <div class="modal-foot">
        <button class="btn btn-ghost" id="cf-no">${esc(opts.cancelText || '取消')}</button>
        <button class="btn ${opts.danger ? 'btn-danger' : 'btn-primary'}" id="cf-yes">${esc(opts.okText || '确定')}</button>
      </div>`, () => closeModal(false));
    modalResolve = resolve;
    document.getElementById('cf-no').onclick = () => closeModal(false);
    document.getElementById('cf-yes').onclick = () => closeModal(true);
  });
}

/* =========================================================
   统计
   ========================================================= */
function totals(){
  let seen = 0, right = 0, wrong = 0;
  for(const k in store.records){
    const r = store.records[k];
    if(r && r.seen > 0) seen++;
    right += (r && r.right) || 0;
    wrong += (r && r.wrong) || 0;
  }
  return { seen, right, wrong };
}
function typeStat(code){
  let seen = 0, right = 0, wrong = 0;
  for(const q of BY_TYPE[code]){
    const r = store.records[q.id];
    if(r && r.seen > 0){ seen++; right += r.right || 0; wrong += r.wrong || 0; }
  }
  return { seen, right, wrong };
}

/* =========================================================
   练习模式
   ========================================================= */
function startPractice(opt){
  const type = opt.type || 'ALL';
  let ids;
  if(opt.ids){
    ids = opt.shuffle ? shuffle(opt.ids) : opt.ids.slice();
  }else{
    let poolQ = (type === 'ALL' ? QUESTIONS : BY_TYPE[type]);
    if(opt.chapter && opt.chapter !== 'ALL') poolQ = poolQ.filter(q => String(q.chapter) === String(opt.chapter));
    const pool = poolQ.map(q => q.id);
    ids = opt.shuffle ? shuffle(pool) : pool;
  }
  if(!ids.length){ toast('没有可练习的题目'); return; }
  ui.practice = {
    mode: opt.mode || 'order',
    type,
    chapter: opt.chapter || 'ALL',
    title: opt.title || '练习',
    ids,
    idx: 0,
    answers: {},
    revealed: {},
    pending: [],
    startedAt: Date.now(),
    finished: false
  };
  store.activeSession = ui.practice;
  save();
  go('practice');
  if(ui.route === 'practice') { render(false); window.scrollTo(0, 0); }
}
function practiceNext(){
  const s = ui.practice; if(!s || s.finished) return;
  if(s.idx < s.ids.length - 1){
    s.idx++; s.pending = [];
  }else{
    s.idx = s.ids.length; s.finished = true; s.finishedAt = Date.now();
  }
  store.activeSession = s; save();
  render(false); window.scrollTo(0, 0);
}
function practicePrev(){
  const s = ui.practice; if(!s || s.idx <= 0) return;
  s.idx--; s.pending = [];
  store.activeSession = s; save();
  render(false); window.scrollTo(0, 0);
}
function onPracticePick(L){
  const s = ui.practice; if(!s) return;
  const q = BY_ID[s.ids[s.idx]];
  if(!q || s.answers[q.id] || s.revealed[q.id]) return;
  if(q.kind === 'single'){
    answerPractice([L], L === q.answer[0]);
    render(true);
  }else if(q.kind === 'multi'){
    const p = (s.pending || []).slice();
    const i = p.indexOf(L);
    if(i >= 0) p.splice(i, 1); else p.push(L);
    s.pending = p.sort();
    store.activeSession = s; save();
    render(true);
  }
}
function submitMultiPractice(){
  const s = ui.practice; if(!s) return;
  const q = BY_ID[s.ids[s.idx]];
  if(!q || s.answers[q.id] || s.revealed[q.id]) return;
  const pend = (s.pending || []).slice().sort();
  if(!pend.length) return;
  answerPractice(pend, sameSet(pend, q.answer));
  render(true);
}
function answerPractice(chosen, ok){
  const s = ui.practice; const q = BY_ID[s.ids[s.idx]];
  s.answers[q.id] = { chosen: chosen.slice().sort(), ok };
  s.pending = [];
  const rec = store.records[q.id] || (store.records[q.id] = { seen:0, right:0, wrong:0 });
  rec.seen = (rec.seen || 0) + 1;
  if(ok) rec.right = (rec.right || 0) + 1; else rec.wrong = (rec.wrong || 0) + 1;
  rec.last = ok ? 'right' : 'wrong';
  rec.chosen = chosen.slice().sort();
  rec.ts = Date.now();
  if(!ok){
    const w = store.wrong[q.id] || (store.wrong[q.id] = { count:0, ts:Date.now() });
    w.count = (w.count || 0) + 1; w.ts = Date.now();
  }else if(s.mode === 'wrong'){
    if(store.wrong[q.id]){ delete store.wrong[q.id]; toast('已掌握，移出错题本'); }
  }
  store.activeSession = s;
  save();
}
function restartPractice(){
  const s = ui.practice; if(!s) return;
  const ids = s.mode === 'random' ? shuffle(s.ids) : s.ids.slice();
  ui.practice = {
    mode: s.mode, type: s.type, chapter: s.chapter || 'ALL', title: s.title, ids,
    idx:0, answers:{}, revealed:{}, pending:[], startedAt:Date.now(), finished:false
  };
  store.activeSession = ui.practice; save();
  render(false); window.scrollTo(0, 0);
}
function finishPracticeHome(){
  ui.practice = null; store.activeSession = null; save();
  go('home');
}

/* =========================================================
   答题卡
   ========================================================= */
function openSheet(){
  const isMock = ui.route === 'mockroom';
  const p = isMock ? ui.paper : ui.practice;
  if(!p) return;
  const ids = p.ids;
  let okN = 0, badN = 0, noneN = 0;
  const cells = ids.map((id, i) => {
    let cls = '';
    const fav = isFav(id);
    if(isMock){
      const q = BY_ID[id];
      if(q.kind !== 'subjective' && (p.answers[id] || []).length) cls = 'done';
      else if(q.kind === 'subjective' && (p.texts[id] || '').trim()) cls = 'done';
    }else{
      const a = p.answers[id];
      if(a){
        cls = a.ok ? 'ok' : 'bad';
      }else{
        const r = store.records[id];
        if(r && r.last === 'right') cls = 'ok';
        else if(r && r.last === 'wrong') cls = 'bad';
      }
      if(cls === 'ok') okN++;
      else if(cls === 'bad') badN++;
      else noneN++;
    }
    if(fav) cls += ' fav';
    if(i === p.idx) cls += ' cur';
    return `<button class="sheet-cell ${cls}" data-act="jump-q" data-idx="${i}" aria-label="第${i+1}题${fav?'，已收藏':''}">${i+1}${fav?'<span class="sheet-fav" aria-hidden="true">★</span>':''}</button>`;
  }).join('');
  const favLegend = `<span><i class="lg fav">★</i>收藏</span>`;
  const legend = isMock
    ? `<span><i class="lg done"></i>已答</span><span><i class="lg"></i>未答</span><span><i class="lg cur"></i>当前题</span>${favLegend}`
    : `<span><i class="lg ok"></i>答对</span><span><i class="lg bad"></i>答错</span><span><i class="lg"></i>未答</span><span><i class="lg cur"></i>当前题</span>${favLegend}`;
  const summary = isMock
    ? `已答 <b>${mockAnsweredCount(p)}</b> / ${p.count} 题`
    : `答对 <b class="ok">${okN}</b> · 答错 <b class="bad">${badN}</b> · 未答 <b class="none">${noneN}</b> · 共 ${p.ids.length} 题`;
  openModal(`
    <div class="modal-head"><h3>答题卡</h3><button class="icon-btn" data-act="close-modal" aria-label="关闭">✕</button></div>
    <div class="modal-body">
      <div class="sheet-summary">${summary}</div>
      <div class="sheet-grid">${cells}</div>
      <div class="sheet-legend">${legend}</div>
    </div>`);
}
function chapterQuestionIds(chapter){
  return QUESTIONS.filter(q => String(q.chapter) === String(chapter)).map(q => q.id);
}
function chapterActiveSession(chapter){
  const s = ui.practice;
  if(!s || s.finished) return null;
  if(String(s.chapter || 'ALL') !== String(chapter)) return null;
  const ids = chapterQuestionIds(chapter);
  if(!Array.isArray(s.ids) || s.ids.length !== ids.length) return null;
  for(let i = 0; i < ids.length; i++){ if(s.ids[i] !== ids[i]) return null; }
  return s;
}
function openChapterSheet(chapter){
  const c = CHAPTERS.find(x => String(x.no) === String(chapter));
  if(!c) return;
  const ids = chapterQuestionIds(chapter);
  if(!ids.length){ toast('本章暂无题目'); return; }
  const active = chapterActiveSession(chapter);
  let okN = 0, badN = 0, noneN = 0;
  const cells = ids.map((id, i) => {
    let st = '';
    const a = active && active.answers ? active.answers[id] : null;
    if(a) st = a.ok ? 'ok' : 'bad';
    else {
      const r = store.records[id];
      if(r && r.last === 'right') st = 'ok';
      else if(r && r.last === 'wrong') st = 'bad';
    }
    if(st === 'ok') okN++; else if(st === 'bad') badN++; else noneN++;
    const fav = isFav(id);
    let cls = st;
    if(fav) cls += ' fav';
    if(active && i === active.idx) cls += ' cur';
    return `<button class="sheet-cell ${cls}" data-act="chapter-jump" data-chapter="${c.no}" data-idx="${i}" aria-label="第${i + 1}题${fav?'，已收藏':''}">${i + 1}${fav?'<span class="sheet-fav" aria-hidden="true">★</span>':''}</button>`;
  }).join('');
  const curIdx = active && active.idx < ids.length ? active.idx : -1;
  const continueBtn = curIdx >= 0
    ? `<button class="btn btn-primary" data-act="chapter-jump" data-chapter="${c.no}" data-idx="${curIdx}">继续上次 · 第 ${curIdx + 1} 题</button>`
    : '';
  openModal(`
    <div class="modal-head"><h3>第${c.no}章 ${esc(c.name)} · 答题卡</h3><button class="icon-btn" data-act="close-modal" aria-label="关闭">✕</button></div>
    <div class="modal-body chapter-sheet-modal">
      <div class="sheet-summary">答对 <b class="ok">${okN}</b> · 答错 <b class="bad">${badN}</b> · 未做 <b class="none">${noneN}</b> · 共 ${ids.length} 题</div>
      <div class="sheet-grid">${cells}</div>
      <div class="sheet-legend"><span><i class="lg ok"></i>已做对</span><span><i class="lg bad"></i>已做错</span><span><i class="lg"></i>未做</span><span><i class="lg cur"></i>当前题</span><span><i class="lg fav">★</i>收藏</span></div>
      <div class="sheet-actions">${continueBtn}<span class="muted">点任意题号，直接从该题开始或继续</span></div>
    </div>`);
}
function chapterJump(chapter, idx){
  const c = CHAPTERS.find(x => String(x.no) === String(chapter));
  if(!c) return;
  const ids = chapterQuestionIds(chapter);
  if(isNaN(idx) || idx < 0 || idx >= ids.length) return;
  let s = chapterActiveSession(chapter);
  if(s){
    s.idx = idx; s.pending = [];
  }else{
    s = {
      mode:'order', type:'ALL', chapter:c.no, title:`第${c.no}章 ${c.name}`, ids:ids.slice(),
      idx, answers:{}, revealed:{}, pending:[], startedAt:Date.now(), finished:false
    };
    ui.practice = s;
  }
  store.activeSession = s; save();
  closeModal();
  go('practice');
  if(ui.route === 'practice'){ render(false); window.scrollTo(0, 0); }
}
function jumpQuestion(idx){
  const isMock = ui.route === 'mockroom';
  const p = isMock ? ui.paper : ui.practice;
  if(!p || isNaN(idx) || idx < 0 || idx >= p.ids.length) return;
  p.idx = idx;
  if(!isMock) p.pending = [];
  if(isMock) store.activePaper = p; else store.activeSession = p;
  save();
  closeModal();
  render(false);
  window.scrollTo(0, 0);
}

/* =========================================================
   收藏 / 错题本
   ========================================================= */
function toggleFav(id){
  const i = store.favs.indexOf(id);
  if(i >= 0){ store.favs.splice(i, 1); toast('已取消收藏'); }
  else { store.favs.push(id); toast('已收藏'); }
  save();
  render(true);
}
async function clearWrong(){
  const ok = await confirmModal({ title:'清空错题本', text:'将移除错题本中的全部题目（其余练习记录不受影响），确定清空吗？', okText:'清空', danger:true });
  if(!ok) return;
  store.wrong = {}; save(); toast('错题本已清空'); render(true);
}
function startWrongPractice(){
  const ids = Object.keys(store.wrong).map(Number);
  if(!ids.length){ toast('错题本还是空的'); return; }
  startPractice({ mode:'wrong', ids, shuffle:true, title:'错题重做' });
}
function startFavPractice(){
  const ids = store.favs.slice();
  if(!ids.length){ toast('还没有收藏题目'); return; }
  startPractice({ mode:'fav', ids, shuffle:true, title:'收藏练习' });
}

/* =========================================================
   背题模式
   ========================================================= */
function studyFiltered(){
  const st = ui.study;
  let list = st.type === 'ALL' ? QUESTIONS : BY_TYPE[st.type];
  if(st.ch && st.ch !== 'ALL') list = list.filter(x => String(x.chapter) === String(st.ch));
  const tokens = st.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(tokens.length){
    list = list.filter(x => {
      let base = (x.stem || '') + '\n' + (x.chapterName || '');
      if(x.sharedStem) base += '\n' + x.sharedStem;
      if(x.options) base += '\n' + x.options.join('\n');
      if(x.exp) base += '\n' + x.exp;
      base = base.toLowerCase();
      return tokens.every(tok => {
        if(/^ans:[a-h]+$/i.test(tok)) return x.answer.join('').toLowerCase().includes(tok.slice(4));
        if(/^p\d+$/i.test(tok)) return (x.pages || []).includes(Number(tok.slice(1)));
        return base.includes(tok);
      });
    });
  }
  return list;
}
function answerBlock(q){
  const opts = q.options.map((o, i) => {
    const L = String.fromCharCode(65 + i);
    const correct = q.answer.includes(L);
    return `<div class="sopt ${correct ? 'correct' : ''}"><span class="opt-letter">${L}</span><span class="opt-text">${esc(o)}</span>${correct ? '<span class="sopt-tag">✓ 正确答案</span>' : ''}</div>`;
  }).join('');
  return `<div class="sopts">${opts}</div><div class="sc-answer">正确答案：<b>${q.answer.join('')}</b></div>${expBoxHtml(q)}`;
}
function studyCardHtml(q, kw){
  return `<article class="study-card">
    <div class="sc-head">
      <span class="badge t-${q.type}">${typeBadgeLabel(q)}</span>
      <span class="sc-no">#${q.id}</span>
      <button class="star-btn ${isFav(q.id) ? 'on' : ''}" data-act="toggle-fav" data-id="${q.id}" aria-label="收藏">${isFav(q.id) ? '★' : '☆'}</button>
    </div>
    ${metaRowHtml(q)}
    ${q.sharedStem ? `<div class="shared-stem"><div class="shared-label">共用题干</div>${hl(q.sharedStem, kw)}</div>` : ''}
    <div class="sc-stem">${hl(q.stem, kw)}</div>
    ${q.stemTable || ''}
    <div class="sopts">${q.options.map((o, i) => {
      const L = String.fromCharCode(65 + i);
      const correct = q.answer.includes(L);
      return `<div class="sopt ${correct ? 'correct' : ''}"><span class="opt-letter">${L}</span><span class="opt-text">${hl(o, kw)}</span>${correct ? '<span class="sopt-tag">✓ 正确答案</span>' : ''}</div>`;
    }).join('')}</div><div class="sc-answer">正确答案：<b>${q.answer.join('')}</b></div>
    ${q.exp ? `<div class="exp-box"><div class="exp-head">解析</div><div>${hl(q.exp, kw)}</div>${q.note ? `<div class="exp-note"><b>说明：</b>${hl(q.note, kw)}</div>` : ''}${q.srcNote ? `<div class="exp-note"><b>题型转换说明：</b>${hl(q.srcNote, kw)}</div>` : ''}<div class="exp-foot"><b>教材溯源：</b>${pagesLabel(q)}${q.source ? ' · 来源：' + esc(q.source) : ''}</div></div>` : ''}
  </article>`;
}
function studyResultsHtml(){
  const st = ui.study;
  const kw = st.q.trim();
  const list = studyFiltered();
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  if(st.page > pages) st.page = pages;
  const start = (st.page - 1) * PAGE_SIZE;
  const items = list.slice(start, start + PAGE_SIZE);
  let body;
  if(!items.length){
    body = `<div class="empty"><div class="eicon">∅</div><div class="e-title">没有找到匹配的题目</div><div class="small">换一个关键词，或切换题型再试试</div></div>`;
  }else{
    body = items.map(q => studyCardHtml(q, kw)).join('');
  }
  const pager = pages > 1 ? `<div class="pager">
      <button data-act="study-page" data-dir="-1" ${st.page <= 1 ? 'disabled' : ''}>← 上一页</button>
      <span>第 ${st.page} / ${pages} 页</span>
      <button data-act="study-page" data-dir="1" ${st.page >= pages ? 'disabled' : ''}>下一页 →</button>
    </div>` : '';
  return `<div class="results-summary">共 <b>${list.length}</b> 道题目${kw ? `（关键词：“${esc(kw)}”）` : ''}</div>${body}${pager}`;
}
function refreshStudyResults(){
  const wrap = document.getElementById('study-results');
  if(wrap) wrap.innerHTML = studyResultsHtml();
}

/* =========================================================
   模拟考试
   ========================================================= */
function mockAnsweredCount(p){
  let n = 0;
  for(const id of p.ids){
    const q = BY_ID[id];
    if(q.kind === 'subjective'){ if((p.texts[id] || '').trim()) n++; }
    else if((p.answers[id] || []).length) n++;
  }
  return n;
}
function mockScore(p){
  let autoC = 0, autoN = 0, subjN = 0, subjRight = 0;
  for(const id of p.ids){
    const q = BY_ID[id];
    if(q.kind === 'subjective'){
      subjN++;
      if((p.selfEval || {})[id] === true) subjRight++;
    }else{
      autoN++;
      if(p.results && p.results[id] === true) autoC++;
    }
  }
  const correct = autoC + subjRight;
  return { autoC, autoN, subjN, subjRight, correct, score: p.count ? Math.round(correct / p.count * 100) : 0 };
}
function buildMockIds(n){
  const groupsMap = {};
  BY_TYPE.A3.forEach(q => {
    const k = q.group || ('g' + q.id);
    if(!groupsMap[k]) groupsMap[k] = [];
    groupsMap[k].push(q.id);
  });
  const groups = Object.values(groupsMap).map(g => g.slice().sort((a, b) => a - b));
  let ng = n >= 12 ? Math.min(groups.length, Math.max(1, Math.round(n * 0.12 / 3))) : 0;
  const pickedGroups = shuffle(groups).slice(0, ng);
  const used = new Set();
  const units = [];
  let usedN = 0;
  pickedGroups.forEach(g => { units.push(g); g.forEach(id => used.add(id)); usedN += g.length; });
  let need = n - usedN;
  if(need < 0){ units.length = 0; used.clear(); usedN = 0; need = n; }
  const singles = shuffle(BY_TYPE.A1.map(q => q.id).concat(BY_TYPE.X.map(q => q.id)).filter(id => !used.has(id)));
  singles.slice(0, need).forEach(id => units.push([id]));
  return shuffle(units).flat();
}
async function startMock(){
  const cfg = ui.mockCfg;
  let n = Math.round(Number(cfg.count) || 50);
  if(n < 5) n = 5;
  if(n > TOTAL) n = TOTAL;
  cfg.count = n; cfg.scope = 'all';
  if(ui.paper && !ui.paper.submitted){
    const ok = await confirmModal({ title:'重新组卷？', text:'有一场进行中的模拟考试，重新组卷将放弃当前进度，确定开始新的考试吗？', okText:'开始新考试', cancelText:'继续原考试' });
    if(!ok) return;
  }
  ui.mockCfg = Object.assign({}, cfg);
  store.settings.mockCfg = Object.assign({}, cfg);
  const ids = buildMockIds(n);
  ui.paper = {
    id: 'mock_' + Date.now(),
    scope:'all', count: ids.length, minutes: Math.max(0, Number(cfg.minutes) || 0),
    ids, answers:{}, texts:{}, idx:0,
    startedAt: Date.now(),
    endsAt: (Number(cfg.minutes) || 0) > 0 ? Date.now() + Number(cfg.minutes) * 60000 : null,
    submitted:false, results:null, selfEval:{}, historyTs:null, timeUsed:0
  };
  store.activePaper = ui.paper;
  save();
  go('mockroom');
  if(ui.route === 'mockroom'){ render(false); window.scrollTo(0, 0); }
}
function onMockPick(L){
  const p = ui.paper; if(!p || p.submitted) return;
  const q = BY_ID[p.ids[p.idx]];
  if(!q || q.kind === 'subjective') return;
  const cur = (p.answers[q.id] || []).slice();
  if(q.kind === 'single'){
    p.answers[q.id] = (cur.length === 1 && cur[0] === L) ? [] : [L];
  }else{
    const i = cur.indexOf(L);
    if(i >= 0) cur.splice(i, 1); else cur.push(L);
    p.answers[q.id] = cur.sort();
  }
  store.activePaper = p;
  save();
  render(true);
}
function mockNext(){
  const p = ui.paper; if(!p || p.submitted) return;
  if(p.idx < p.count - 1){ p.idx++; store.activePaper = p; save(); render(false); window.scrollTo(0, 0); }
}
function mockPrev(){
  const p = ui.paper; if(!p || p.submitted) return;
  if(p.idx > 0){ p.idx--; store.activePaper = p; save(); render(false); window.scrollTo(0, 0); }
}
function submitMock(){
  const p = ui.paper; if(!p || p.submitted) return;
  p.submitted = true;
  p.submittedAt = Date.now();
  p.timeUsed = Math.max(0, Date.now() - p.startedAt);
  const results = {};
  let autoC = 0, autoN = 0, subjN = 0;
  for(const id of p.ids){
    const q = BY_ID[id];
    const chosen = (p.answers[id] || []).slice().sort();
    if(q.kind === 'subjective'){ results[id] = null; subjN++; continue; }
    autoN++;
    const ok = chosen.length > 0 && sameSet(chosen, q.answer);
    results[id] = ok;
    if(ok) autoC++;
    // 无论是否作答都写入做题记录；未作答按答错计入错题本，并保留 unanswered 标记
    const rec = store.records[id] || (store.records[id] = { seen:0, right:0, wrong:0 });
    rec.seen = (rec.seen || 0) + 1;
    if(ok) rec.right = (rec.right || 0) + 1; else rec.wrong = (rec.wrong || 0) + 1;
    rec.last = ok ? 'right' : 'wrong';
    rec.chosen = chosen; rec.ts = Date.now();
    if(chosen.length === 0) rec.unanswered = true; else delete rec.unanswered;
    if(!ok){
      const w = store.wrong[id] || (store.wrong[id] = { count:0, ts:Date.now() });
      w.count = (w.count || 0) + 1; w.ts = Date.now();
    }
  }
  p.results = results;
  p.selfEval = {};
  const entry = {
    ts: Date.now(), scope: p.scope, count: p.count, minutes: p.minutes,
    timeUsed: p.timeUsed, autoN, autoC, subjN, subjRight: 0,
    score: p.count ? Math.round(autoC / p.count * 100) : 0
  };
  p.historyTs = entry.ts;
  store.mockHistory.unshift(entry);
  store.mockHistory = store.mockHistory.slice(0, 15);
  store.activePaper = p;
  save();
  stopMockTimer();
  go('mockresult');
}
function handleSelfEval(id, val){
  const p = ui.paper; if(!p || !p.submitted) return;
  const q = BY_ID[id]; if(!q || q.kind !== 'subjective') return;
  const prev = p.selfEval[id];
  if(prev === val) return;
  p.selfEval[id] = val;
  const rec = store.records[id] || (store.records[id] = { seen:0, right:0, wrong:0 });
  if(prev === undefined) rec.seen = (rec.seen || 0) + 1;
  if(prev === true) rec.right = Math.max(0, (rec.right || 0) - 1);
  if(prev === false) rec.wrong = Math.max(0, (rec.wrong || 0) - 1);
  if(val === true){
    rec.right = (rec.right || 0) + 1;
    rec.last = 'right'; rec.ts = Date.now();
    if(prev === false && store.wrong[id]){
      store.wrong[id].count = (store.wrong[id].count || 1) - 1;
      if(store.wrong[id].count <= 0) delete store.wrong[id];
    }
  }else{
    rec.wrong = (rec.wrong || 0) + 1;
    rec.last = 'wrong'; rec.ts = Date.now();
    const w = store.wrong[id] || (store.wrong[id] = { count:0, ts:Date.now() });
    w.count = (w.count || 0) + 1; w.ts = Date.now();
  }
  const entry = store.mockHistory.find(x => x.ts === p.historyTs);
  if(entry){
    entry.subjRight = Object.values(p.selfEval).filter(x => x === true).length;
    entry.score = mockScore(p).score;
  }
  store.activePaper = p;
  save();
  render(true);
}

/* 计时器 */
let mockTimerId = null;
function stopMockTimer(){
  if(mockTimerId){ clearInterval(mockTimerId); mockTimerId = null; }
}
function startMockTimer(){
  stopMockTimer();
  const p = ui.paper;
  if(!p || p.submitted || !p.minutes || !p.endsAt) return;
  const tick = () => {
    if(!ui.paper || ui.paper !== p || ui.paper.submitted){ stopMockTimer(); return; }
    const rem = p.endsAt - Date.now();
    const el = document.getElementById('mock-timer');
    if(el){
      el.textContent = fmtClock(Math.max(0, rem));
      el.classList.toggle('low', rem < 5 * 60000);
    }
    if(rem <= 0){
      stopMockTimer();
      toast('考试时间到，已自动交卷');
      submitMock();
    }
  };
  tick();
  mockTimerId = setInterval(tick, 500);
}

/* =========================================================
   视图渲染
   ========================================================= */
const app = document.getElementById('app');

function renderHome(){
  const t = totals();
  const pct = TOTAL ? Math.round(t.seen / TOTAL * 100) : 0;
  const acc = (t.right + t.wrong) ? Math.round(t.right / (t.right + t.wrong) * 100) + '%' : '—';
  const wrongN = Object.keys(store.wrong).length;
  const favN = store.favs.length;
  const s = ui.practice;
  const hasActive = s && !s.finished;
  let mainBtn;
  if(hasActive){
    const doneN = Object.keys(s.answers || {}).length;
    mainBtn = `<button class="btn btn-light btn-lg" data-nav="practice">继续练习<span class="btn-sub">${esc(s.title)} · ${doneN}/${s.ids.length}</span></button>`;
  }else{
    mainBtn = `<button class="btn btn-light btn-lg" data-act="start-practice" data-mode="order" data-type="ALL">开始顺序练习</button>`;
  }
  const typeCards = TYPE_ORDER.map(code => {
    const T = TYPES[code], list = BY_TYPE[code], st = typeStat(code);
    const p = list.length ? Math.round(st.seen / list.length * 100) : 0;
    const a = (st.right + st.wrong) ? Math.round(st.right / (st.right + st.wrong) * 100) + '%' : '—';
    return `<button class="type-card t-${code}" data-act="start-practice" data-mode="order" data-type="${code}">
      <div class="type-top"><span class="type-name"><i class="dot"></i>${T.name}</span><span class="type-count">${list.length} 题</span></div>
      <div class="type-desc">${T.desc}</div>
      <div class="bar"><span style="width:${p}%"></span></div>
      <div class="type-meta"><span>已练 ${st.seen} / ${list.length}</span><span>正确率 ${a}</span></div>
    </button>`;
  }).join('');

  const subjEntry = `<button class="subj-entry" data-nav="subjective">
    <div>
      <div class="se-kicker">学校老题库 · 原题大题</div>
      <div class="se-title">校库主观大题（独立板块）</div>
      <div class="se-desc">名词解释 ${SUBJ_BY_TYPE.DEF.length} · 简答题 ${SUBJ_BY_TYPE.SHORT.length} · 论述题 ${SUBJ_BY_TYPE.ESSAY.length} · 病例分析 ${SUBJ_BY_TYPE.CASE.length}<br>保留原题原文与参考答案，与选择题分开练习、互不干涉</div>
    </div>
    <span class="se-go">进入主观题 →</span>
  </button>`;

  return `
  <section class="hero">
    <div class="hero-main">
      <div class="hero-eyebrow">河北医科大学 · 社会医学</div>
      <h1>社会医学题库</h1>
      <p class="hero-sub">3 种选择题型（A1 / A3 / X）· ${TOTAL} 道选择题 · 另设 ${SUBJ_TOTAL} 道校库主观大题 · 离线可用</p>
      <div class="hero-actions">
        ${mainBtn}
        <button class="btn btn-outline-light" data-act="start-practice" data-mode="random" data-type="ALL">随机练习</button>
        <button class="btn btn-outline-light" data-nav="mock">模拟考试</button>
      </div>
    </div>
    <div class="hero-ring">
      <div class="ring" style="--p:${pct}%"><span>${pct}%</span></div>
      <div class="ring-label">题库进度<br>${t.seen} / ${TOTAL}</div>
    </div>
  </section>

  <section class="stat-grid">
    <div class="stat"><b>${t.seen}</b><span>已练题数</span></div>
    <div class="stat"><b>${acc}</b><span>累计正确率</span></div>
    <div class="stat clickable" data-nav="wrong"><b>${wrongN}</b><span>错题本 →</span></div>
    <div class="stat clickable" data-nav="fav"><b>${favN}</b><span>我的收藏 →</span></div>
  </section>

  <div class="section-head"><h2>按题型练习</h2><span class="muted">点击卡片，按顺序开始刷题</span></div>
  <section class="type-grid">${typeCards}</section>

  ${subjEntry}

  ${(() => {
    const rows = CHAPTERS.map(c => {
      let seen = 0;
      QUESTIONS.forEach(q => { if(q.chapter === c.no && store.records[q.id] && store.records[q.id].seen > 0) seen++; });
      const pct = c.count ? Math.round(seen / c.count * 100) : 0;
      return `<button class="chapter-row" data-act="start-practice" data-mode="order" data-type="ALL" data-chapter="${c.no}" data-title="第${c.no}章 ${esc(c.name)}">
        <span class="chapter-no">${String(c.no).padStart(2, '0')}</span>
        <span class="cname">${esc(c.name)}</span>
        <span class="cmeta">${seen}/${c.count} 题 · ${pct}%</span>
        <span class="cbar"><span style="width:${pct}%"></span></span>
      </button>`;
    }).join('');
    return `<div class="section-head"><h2>按章节练习</h2><span class="muted">共 ${CHAPTERS.length} 章 · 点击章节先看本章答题卡</span></div><section class="chapter-list">${rows}</section>`;
  })()}

  <footer class="foot-note">
    <span>学习记录仅保存在当前浏览器中，不会上传；可随时导出备份。</span>
    <span class="foot-actions">
      <button class="link-btn" data-act="export-backup">导出学习进度</button>
      <button class="link-btn" data-act="import-backup">导入学习进度</button>
      <button class="link-btn" data-act="reset-progress">重置学习进度</button>
    </span>
  </footer>`;
}

function practiceFinishHtml(s){
  const arr = Object.values(s.answers || {});
  const right = arr.filter(x => x.ok).length;
  const acc = arr.length ? Math.round(right / arr.length * 100) : 0;
  const used = Math.max(0, (s.finishedAt || Date.now()) - s.startedAt);
  return `<div class="finish-card">
    <div class="finish-check">✓</div>
    <h2>本轮练习完成</h2>
    <p class="muted">${esc(s.title)} · 共 ${s.ids.length} 题</p>
    <div class="finish-stats">
      <div class="fs"><b>${arr.length}</b><span>已答</span></div>
      <div class="fs"><b>${right}</b><span>答对</span></div>
      <div class="fs"><b>${acc}%</b><span>正确率</span></div>
      <div class="fs"><b>${fmtDuration(Math.round(used / 1000))}</b><span>用时</span></div>
    </div>
    <div class="finish-actions">
      <button class="btn btn-primary btn-lg" data-act="restart-practice">再练一遍</button>
      <button class="btn btn-ghost btn-lg" data-act="finish-home">返回首页</button>
    </div>
  </div>`;
}

function renderPractice(){
  const s = ui.practice;
  if(!s) return '';
  if(s.finished || s.idx >= s.ids.length) return practiceFinishHtml(s);
  const q = BY_ID[s.ids[s.idx]];
  const a = s.answers[q.id];
  const answered = !!a;
  const isSubj = q.kind === 'subjective';
  const chosen = a ? a.chosen : (q.kind === 'multi' ? (s.pending || []) : []);
  const revealed = !!s.revealed[q.id] || answered;
  const locked = answered || revealed;
  const total = s.ids.length;
  const vals = Object.values(s.answers);
  const rightN = vals.filter(x => x.ok).length;
  const answeredN = vals.length;

  let optionsHtml = '';
  if(!isSubj){
    optionsHtml = '<div class="opts">' + q.options.map((opt, i) => {
      const L = String.fromCharCode(65 + i);
      let cls = '', mark = '';
      if(answered){
        const isAns = q.answer.includes(L), isSel = chosen.includes(L);
        if(isAns){ cls = 'correct'; mark = '✓'; }
        else if(isSel){ cls = 'wrong'; mark = '✕'; }
        else cls = 'dim';
      }else if(revealed){
        const isAns = q.answer.includes(L), isSel = chosen.includes(L);
        if(isAns){ cls = 'revealed-answer'; mark = '✓'; }
        else if(isSel){ cls = 'wrong'; mark = '✕'; }
        else cls = 'dim';
      }else if(chosen.includes(L)){ cls = 'selected'; }
      return `<button class="opt ${cls}" data-act="pick-opt" data-opt="${L}" ${locked ? 'disabled' : ''}>
        <span class="opt-letter">${L}</span><span class="opt-text">${esc(opt)}</span><span class="opt-mark">${mark}</span></button>`;
    }).join('') + '</div>';
    if(q.kind === 'multi' && !answered){
      const n = (s.pending || []).length;
      optionsHtml += `<div class="multi-submit"><button class="btn btn-primary" data-act="submit-multi" ${n && !revealed ? '' : 'disabled'}>提交答案${n ? `（已选 ${n} 项）` : ''}</button><span class="multi-tip">多选题：选出所有正确选项后提交</span></div>`;
    }
    if(!answered){
      optionsHtml += `<div class="answer-toggle-row"><button class="btn btn-soft" data-act="toggle-choice-answer">${revealed ? '收起答案与解析' : '查看答案与解析'}</button><span class="muted">${revealed ? '已展示答案，本题不记录作答；收起后可继续作答' : '未作答也可直接查看答案与解析'}</span></div>`;
    }
  }

  let subjHtml = '';
  if(isSubj){
    if(!revealed){
      subjHtml = `<div class="subj-cta"><button class="btn btn-soft btn-lg" data-act="reveal-answer">查看参考答案</button><span class="muted">建议先在心里作答，再对照参考答案</span></div>`;
    }else{
      subjHtml = `<div class="answer-box"><div class="answer-label">参考答案</div><div class="answer-text">${esc(q.answerText)}</div></div>`;
      if(!answered){
        subjHtml += `<div class="judge-row"><span class="judge-tip">对照参考答案，你答对了吗？</span>
          <button class="btn btn-ok" data-act="judge-subj" data-ok="1">✓ 我答对了</button>
          <button class="btn btn-bad" data-act="judge-subj" data-ok="0">✕ 没答对</button></div>`;
      }
    }
  }

  let verdict = '';
  if(answered){
    if(isSubj){
      verdict = `<div class="verdict ${a.ok ? 'ok' : 'bad'}"><span class="verdict-title">${a.ok ? '✓ 已标记为掌握' : '✕ 已加入错题本'}</span><span class="verdict-detail">${a.ok ? '这道题已计入答对' : '没记住没关系，之后可以在错题本里重做'}</span></div>`;
    }else{
      verdict = `<div class="verdict ${a.ok ? 'ok' : 'bad'}"><span class="verdict-title">${a.ok ? '✓ 回答正确' : '✕ 回答错误'}</span><span class="verdict-detail">${a.ok ? `正确答案：${q.answer.join('')}` : `正确答案：${q.answer.join('')}　·　你的答案：${chosen.join('') || '未作答'}`}</span></div>`;
    }
  }

  return `
  <div class="practice-head">
    <button class="icon-btn" data-act="exit-practice" aria-label="退出练习">←</button>
    <div class="ph-title">${esc(s.title)}<span class="ph-sub">第 ${s.idx + 1} / ${total} 题 · 已答 ${answeredN} · 答对 ${rightN}</span></div>
    <button class="pill-btn" data-act="open-sheet">答题卡</button>
  </div>
  <div class="progress-line"><span style="width:${((s.idx + 1) / total * 100).toFixed(1)}%"></span></div>
  <article class="q-card">
    <div class="q-meta">
      <span class="q-pos">#${q.id}</span>
      <button class="star-btn ${isFav(q.id) ? 'on' : ''}" data-act="toggle-fav" data-id="${q.id}" aria-label="收藏">${isFav(q.id) ? '★' : '☆'}</button>
    </div>
    ${metaRowHtml(q)}
    ${sharedStemHtml(q)}
    <div class="q-stem">${esc(q.stem)}</div>
    ${q.stemTable || ''}
    ${optionsHtml}
    ${subjHtml}
    ${verdict}
    ${(answered || revealed) && !isSubj ? expBoxHtml(q) : ''}
  </article>
  <div class="q-nav">
    <button class="btn btn-ghost" data-act="prev-q" ${s.idx === 0 ? 'disabled' : ''}>← 上一题</button>
    <button class="btn btn-primary" data-act="next-q">${s.idx === total - 1 ? '完成练习' : '下一题 →'}</button>
  </div>
  <div class="kbd-hint"><span class="hint-desktop">电脑：A–H 选择答案 · ← / → 切换题目 · Enter 提交 / 下一题</span><span class="hint-mobile">手机：左滑下一题 · 右滑上一题（未作答也可切换）</span></div>`;
}

function renderStudy(){
  const st = ui.study;
  const chips = [`<button class="chip ${st.type === 'ALL' ? 'on' : ''}" data-act="study-type" data-val="ALL">全部<span class="cnt">${TOTAL}</span></button>`]
    .concat(TYPE_ORDER.map(t => `<button class="chip ${st.type === t ? 'on' : ''}" data-act="study-type" data-val="${t}">${TYPES[t].name}<span class="cnt">${BY_TYPE[t].length}</span></button>`)).join('');
  return `<div class="page-head"><h1>背题模式</h1><p class="muted">题目与答案同屏展示，适合考前快速过题</p></div>
  <div class="filter-bar">
    <div class="chips">${chips}</div>
    <select class="filter-select" id="study-chapter" aria-label="按章节筛选">
      <option value="ALL" ${st.ch === 'ALL' ? 'selected' : ''}>全部章节（${TOTAL} 题）</option>
      ${CHAPTERS.map(c => `<option value="${c.no}" ${String(st.ch) === String(c.no) ? 'selected' : ''}>第${c.no}章 ${esc(c.name)}（${c.count} 题）</option>`).join('')}
    </select>
    <div class="search-box">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="study-search" type="search" placeholder="搜索题干、选项、解析或页码…" value="${esc(st.q)}" autocomplete="off">
    </div>
  </div>
  <div id="study-results">${studyResultsHtml()}</div>`;
}

function subjFiltered(){
  const st = ui.subj;
  const kws = String(st.q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  return SUBJECTIVES.filter(q => {
    if(st.type !== 'ALL' && q.type !== st.type) return false;
    if(st.ch !== 'ALL' && String(q.chapter) !== String(st.ch)) return false;
    const mastered = !!subjStore.mastered[q.id];
    if(st.status === 'mastered' && !mastered) return false;
    if(st.status === 'todo' && mastered) return false;
    if(kws.length){
      const hay = (q.stem + '\n' + q.answerText + '\n' + q.typeName + '\n' + (q.chapterName || '')).toLowerCase();
      if(!kws.every(k => hay.includes(k))) return false;
    }
    return true;
  });
}
function subjResultsHtml(){
  const list = subjFiltered();
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if(ui.subj.page > pages) ui.subj.page = pages;
  if(ui.subj.page < 1) ui.subj.page = 1;
  const start = (ui.subj.page - 1) * PAGE_SIZE;
  const slice = list.slice(start, start + PAGE_SIZE);
  if(!slice.length){
    return `<div class="empty subj-empty"><div class="eicon">卷</div><div class="e-title">没有符合条件的主观题</div><div class="small">换个关键词或清除筛选后再看看</div>
      <div style="margin-top:14px"><button class="btn btn-ghost" data-act="subj-clear-filter">清除筛选</button></div></div>`;
  }
  const cards = slice.map(q => {
    const mastered = !!subjStore.mastered[q.id];
    const open = ui.subj.open.has(q.id);
    return `<article class="study-card subj-card ${mastered ? 'mastered' : ''}">
      <div class="sc-head">
        <span class="badge t-${q.type}">${esc(q.typeName)}</span>
        <span class="sc-no">校库原题 #${q.id}</span>
        <span class="subj-ch">第${q.chapter}章 ${esc(q.chapterName)}</span>
        ${mastered ? '<span class="mastered-pill">✓ 已掌握</span>' : ''}
        <button class="link-btn ml-auto" data-act="toggle-subj-mastered" data-id="${q.id}">${mastered ? '取消已掌握' : '标记已掌握'}</button>
      </div>
      <div class="sc-stem">${esc(q.stem)}</div>
      <div class="subj-actions">
        <button class="btn btn-soft" data-act="toggle-subj-answer" data-id="${q.id}">${open ? '收起参考答案' : '查看参考答案'}</button>
        <span class="muted">学校老题库原题原答案 · 不参与选择题统计</span>
      </div>
      ${open ? `<div class="answer-box"><div class="answer-label">参考答案</div><div class="answer-text">${esc(q.answerText)}</div></div>` : ''}
    </article>`;
  }).join('');
  const pager = pages > 1 ? `<div class="pager">
    <button data-act="subj-page" data-dir="-1" ${ui.subj.page <= 1 ? 'disabled' : ''}>← 上一页</button>
    <span>第 ${ui.subj.page} / ${pages} 页</span>
    <button data-act="subj-page" data-dir="1" ${ui.subj.page >= pages ? 'disabled' : ''}>下一页 →</button>
  </div>` : '';
  return `<div class="subj-toolbar-count">共 ${total} 道 · 第 ${start + 1}–${start + slice.length} 道 · 第 ${ui.subj.page} / ${pages} 页</div>${cards}${pager}`;
}
function refreshSubjResults(){
  const wrap = document.getElementById('subj-results');
  if(wrap) wrap.innerHTML = subjResultsHtml();
}
function renderSubjective(){
  const st = ui.subj;
  const mc = subjMasteredCount();
  const typeChips = [`<button class="chip ${st.type === 'ALL' ? 'on' : ''}" data-act="subj-type" data-val="ALL">全部<span class="cnt">${SUBJ_TOTAL}</span></button>`]
    .concat(SUBJ_TYPE_ORDER.map(t => `<button class="chip ${st.type === t ? 'on' : ''}" data-act="subj-type" data-val="${t}">${SUBJ_TYPES[t].name}<span class="cnt">${SUBJ_BY_TYPE[t].length}</span></button>`)).join('');
  const statusChips = [
    `<button class="chip ${st.status === 'ALL' ? 'on' : ''}" data-act="subj-status" data-val="ALL">全部</button>`,
    `<button class="chip ${st.status === 'todo' ? 'on' : ''}" data-act="subj-status" data-val="todo">未掌握<span class="cnt">${SUBJ_TOTAL - mc}</span></button>`,
    `<button class="chip ${st.status === 'mastered' ? 'on' : ''}" data-act="subj-status" data-val="mastered">已掌握<span class="cnt">${mc}</span></button>`
  ].join('');
  return `<div class="page-head"><h1>校库主观大题</h1><p class="muted">学校老题库原题 · 保留原题原文与参考答案 · 与选择题分开的独立板块</p></div>
  <div class="subj-banner">
    <div class="sb-main">
      <div class="sb-title">独立板块，不与 A1 / A3 / X 选择题混排</div>
      <div class="sb-text">共收录 ${SUBJ_TOTAL} 道学校老题库主观大题（名词解释 ${SUBJ_BY_TYPE.DEF.length}、简答 ${SUBJ_BY_TYPE.SHORT.length}、论述 ${SUBJ_BY_TYPE.ESSAY.length}、病例分析 ${SUBJ_BY_TYPE.CASE.length}）。本板块的掌握记录单独保存，不写入选择题的错题本、收藏、模考或练习统计；选择题的“重置学习进度”也不会清空这里。</div>
    </div>
    <div class="sb-stat"><b>${mc} / ${SUBJ_TOTAL}</b><span>主观题已掌握</span></div>
  </div>
  <div class="filter-bar">
    <div class="subj-row"><span class="row-label">题型</span><div class="chips">${typeChips}</div></div>
    <div class="subj-row"><span class="row-label">掌握</span><div class="chips">${statusChips}</div></div>
    <div class="subj-row">
      <select class="filter-select" id="subj-chapter" aria-label="按章节筛选">
        <option value="ALL" ${st.ch === 'ALL' ? 'selected' : ''}>全部章节（${SUBJ_TOTAL} 题）</option>
        ${SUBJ_CHAPTERS.map(c => `<option value="${c.no}" ${String(st.ch) === String(c.no) ? 'selected' : ''}>第${c.no}章 ${esc(c.name)}（${c.count} 题）</option>`).join('')}
      </select>
      <div class="search-box" style="flex:1;min-width:220px">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="subj-search" type="search" placeholder="搜索题干、参考答案或章节…" value="${esc(st.q)}" autocomplete="off">
      </div>
    </div>
  </div>
  <div id="subj-results">${subjResultsHtml()}</div>
  <footer class="foot-note">
    <span>主观题掌握记录仅保存在当前浏览器中，与选择题进度分开。</span>
    ${mc > 0 ? `<button class="link-btn" data-act="reset-subj-progress">重置主观题掌握记录</button>` : ''}
  </footer>`;
}

function renderWrong(){
  const ids = Object.keys(store.wrong).map(Number).sort((a, b) => (store.wrong[b].ts || 0) - (store.wrong[a].ts || 0));
  if(!ids.length){
    return `<div class="page-head"><h1>错题本</h1><p class="muted">答错的题会自动收录到这里</p></div>
    <div class="empty"><div class="eicon">✓</div><div class="e-title">暂无错题</div><div class="small">去练习或模拟考试中检验一下自己吧</div>
      <div style="margin-top:16px"><button class="btn btn-primary" data-act="start-practice" data-mode="order" data-type="ALL">去刷题</button></div></div>`;
  }
  const cards = ids.map(id => {
    const q = BY_ID[id]; const w = store.wrong[id]; const open = ui.openDetails.has(id);
    return `<article class="study-card">
      <div class="sc-head">
        <span class="badge t-${q.type}">${typeBadgeLabel(q)}</span><span class="sc-no">#${q.id}</span>
        <span class="wrong-pill">答错 ${w.count || 1} 次</span>
        <button class="link-btn ml-auto" data-act="remove-wrong" data-id="${q.id}">移出</button>
      </div>
      ${metaRowHtml(q)}
      ${sharedStemHtml(q)}
      <div class="sc-stem">${esc(q.stem)}</div>
      ${q.stemTable || ''}
      ${open ? answerBlock(q) : ''}
      <div class="card-foot"><button class="link-btn" data-act="toggle-detail" data-id="${q.id}">${open ? '收起答案' : '查看答案'}</button></div>
    </article>`;
  }).join('');
  return `<div class="page-head"><h1>错题本</h1><p class="muted">共 ${ids.length} 道错题 · 在「错题重做」中答对将自动移出</p></div>
  <div class="toolbar">
    <button class="btn btn-primary" data-act="start-wrong">重做错题（${ids.length}）</button>
    <button class="btn btn-ghost" data-act="clear-wrong">清空错题本</button>
  </div>
  ${cards}`;
}

function renderFav(){
  const ids = store.favs.slice().reverse();
  if(!ids.length){
    return `<div class="page-head"><h1>我的收藏</h1><p class="muted">点击题目右上角的星标即可收藏</p></div>
    <div class="empty"><div class="eicon">☆</div><div class="e-title">还没有收藏题目</div><div class="small">刷题时点一点星标，把易错或重点题收进来</div></div>`;
  }
  const cards = ids.map(id => {
    const q = BY_ID[id]; const open = ui.openDetails.has(id);
    return `<article class="study-card">
      <div class="sc-head">
        <span class="badge t-${q.type}">${typeBadgeLabel(q)}</span><span class="sc-no">#${q.id}</span>
        <button class="star-btn on" data-act="toggle-fav" data-id="${q.id}" aria-label="取消收藏">★</button>
      </div>
      ${metaRowHtml(q)}
      ${sharedStemHtml(q)}
      <div class="sc-stem">${esc(q.stem)}</div>
      ${q.stemTable || ''}
      ${open ? answerBlock(q) : ''}
      <div class="card-foot"><button class="link-btn" data-act="toggle-detail" data-id="${q.id}">${open ? '收起答案' : '查看答案'}</button></div>
    </article>`;
  }).join('');
  return `<div class="page-head"><h1>我的收藏</h1><p class="muted">共 ${ids.length} 道收藏题</p></div>
  <div class="toolbar">
    <button class="btn btn-primary" data-act="start-fav">练习收藏题（${ids.length}）</button>
  </div>
  ${cards}`;
}

function renderMock(){
  const cfg = ui.mockCfg;
  const max = TOTAL;
  const count = Math.min(Math.max(5, Number(cfg.count) || 50), max);
  const seg = [20, 50, 100].map(n => `<button class="seg-btn ${count === n ? 'on' : ''}" data-act="set-count" data-val="${n}">${n} 题</button>`).join('');
  const mins = [{v:30,l:'30 分钟'},{v:60,l:'60 分钟'},{v:90,l:'90 分钟'},{v:0,l:'不限时'}]
    .map(m => `<button class="seg-btn ${Number(cfg.minutes) === m.v ? 'on' : ''}" data-act="set-minutes" data-val="${m.v}">${m.l}</button>`).join('');
  const active = ui.paper || store.activePaper;
  let banner = '';
  if(active){
    if(active.submitted){
      banner = `<div class="resume-banner"><span>上次模考：<b>${mockScore(active).score}</b> 分（${active.count} 题）</span><button class="btn btn-soft small" data-act="resume-mock">查看成绩</button></div>`;
    }else{
      banner = `<div class="resume-banner"><span>有一场进行中的模拟考试（${active.count} 题）</span><button class="btn btn-soft small" data-act="resume-mock">继续考试</button></div>`;
    }
  }
  const hist = (store.mockHistory || []).slice(0, 8).map(h => {
    const used = h.timeUsed ? fmtDuration(Math.round(h.timeUsed / 1000)) : '—';
    return `<div class="hist-row">
      <div><b>${h.score} 分</b><span class="hist-meta">综合卷 · ${h.count} 题 · 用时 ${used}</span></div>
      <span class="hist-date">${fmtDate(h.ts)}</span>
    </div>`;
  }).join('');
  return `<div class="page-head"><h1>模拟考试</h1><p class="muted">随机组卷 · 限时作答 · 交卷后自动判分与整卷回顾</p></div>
  ${banner}
  <div class="mock-setup">
    <div class="cfg-row">
      <div class="cfg-label"><span class="num">1</span>选择题量</div>
      <div class="seg">${seg}
        <span class="seg-custom">自定义 <input id="mock-count" type="number" min="5" max="${max}" value="${count}" inputmode="numeric"> 题</span>
      </div>
      <div class="cfg-hint">全题库可抽 5 – ${max} 题</div>
    </div>
    <div class="cfg-row">
      <div class="cfg-label"><span class="num">2</span>试卷结构</div>
      <div class="scope-note"><b>A1型题 + A3型题 + X型题（综合卷）</b>：从全题库随机抽题，A3型题按共用题干整组抽取、在卷中连续排列；X型题多选、少选、错选均不得分。交卷后自动判分，并在整卷回顾中逐题给出解析与教材页码。</div>
    </div>
    <div class="cfg-row">
      <div class="cfg-label"><span class="num">3</span>考试时长</div>
      <div class="seg">${mins}</div>
    </div>
    <button class="btn btn-primary btn-lg btn-block" data-act="start-mock">开始组卷</button>
  </div>
  ${hist ? `<div class="section-head"><h2>历史成绩</h2></div><div class="hist-card">${hist}</div>` : ''}`;
}

function renderMockRoom(){
  const p = ui.paper;
  if(!p || p.submitted) return '';
  const q = BY_ID[p.ids[p.idx]];
  const idx = p.idx, total = p.count;
  const chosen = p.answers[q.id] || [];
  const isSubj = q.kind === 'subjective';
  let optionsHtml = '';
  if(!isSubj){
    optionsHtml = '<div class="opts">' + q.options.map((opt, i) => {
      const L = String.fromCharCode(65 + i);
      const sel = chosen.includes(L);
      return `<button class="opt ${sel ? 'selected' : ''}" data-act="pick-opt" data-opt="${L}"><span class="opt-letter">${L}</span><span class="opt-text">${esc(opt)}</span></button>`;
    }).join('') + '</div>';
    if(q.kind === 'multi') optionsHtml += `<div class="multi-tip-line">多选题 · 可选多项，改选直接点击选项即可</div>`;
  }else{
    optionsHtml = `<div class="subj-note">本题为主观题，请在草稿纸上作答；交卷后对照参考答案自评。</div>
      <textarea class="note-input" data-note="${q.id}" placeholder="（可选）在这里记下你的答题要点…">${esc(p.texts[q.id] || '')}</textarea>`;
  }
  const answered = mockAnsweredCount(p);
  const timerText = p.minutes ? fmtClock(Math.max(0, p.endsAt - Date.now())) : '不限时';
  return `<div class="practice-head">
    <button class="icon-btn" data-act="quit-mock" aria-label="退出考试">←</button>
    <div class="ph-title">模拟考试<span class="ph-sub">综合卷 · 共 ${total} 题</span></div>
    <div class="mock-timer ${p.minutes ? '' : 'inf'}" id="mock-timer">${timerText}</div>
  </div>
  <div class="progress-line"><span style="width:${((idx + 1) / total * 100).toFixed(1)}%"></span></div>
  <div class="mock-status"><span>第 <b>${idx + 1}</b> / ${total} 题</span><span class="dot-sep">·</span><span>已答 <b>${answered}</b> 题</span><button class="link-btn ml-auto" data-act="open-sheet">答题卡</button></div>
  <article class="q-card">
    ${metaRowHtml(q)}
    ${sharedStemHtml(q)}
    <div class="q-stem">${esc(q.stem)}</div>
    ${q.stemTable || ''}
    ${optionsHtml}
  </article>
  <div class="q-nav">
    <button class="btn btn-ghost" data-act="prev-q" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
    <button class="btn btn-ghost" data-act="next-q" ${idx === total - 1 ? 'disabled' : ''}>下一题 →</button>
  </div>
  <div class="mock-submit-bar"><button class="btn btn-danger btn-lg btn-block" data-act="submit-mock">交卷</button></div>`;
}

function renderMockResult(){
  const p = ui.paper;
  if(!p || !p.submitted) return '';
  const sc = mockScore(p);
  const usedSec = Math.round((p.timeUsed || 0) / 1000);
  const evalCount = Object.keys(p.selfEval || {}).length;
  const review = p.ids.map((id, i) => {
    const q = BY_ID[id];
    let tag = '', cls = '', body = '';
    if(q.kind === 'subjective'){
      const se = p.selfEval[id];
      cls = se === true ? 'ok' : (se === false ? 'bad' : 'pend');
      tag = se === true ? '答对' : (se === false ? '答错' : '待自评');
      body = `<div class="answer-box"><div class="answer-label">参考答案</div><div class="answer-text">${esc(q.answerText)}</div></div>
        ${p.texts[id] ? `<div class="my-note"><b>我的答题要点：</b>${esc(p.texts[id])}</div>` : ''}
        <div class="self-eval"><span>对照参考答案自评：</span>
          <button class="btn small btn-ok ${se === true ? 'on' : ''}" data-act="self-eval" data-id="${id}" data-v="1">✓ 我答对了</button>
          <button class="btn small btn-bad ${se === false ? 'on' : ''}" data-act="self-eval" data-id="${id}" data-v="0">✕ 没答对</button>
        </div>`;
    }else{
      const chosen = p.answers[id] || [];
      const ok = p.results[id] === true;
      const unanswered = chosen.length === 0;
      cls = ok ? 'ok' : 'bad';
      tag = ok ? '答对' : (unanswered ? '未作答' : '答错');
      const opts = '<div class="sopts">' + q.options.map((o, k) => {
        const L = String.fromCharCode(65 + k);
        const isAns = q.answer.includes(L), isSel = chosen.includes(L);
        const oc = isAns ? 'correct' : (isSel ? 'wrong' : '');
        const t = isAns ? '<span class="sopt-tag">正确答案</span>' : (isSel ? '<span class="sopt-tag wrong-tag">你的选择</span>' : '');
        return `<div class="sopt ${oc}"><span class="opt-letter">${L}</span><span class="opt-text">${esc(o)}</span>${t}</div>`;
      }).join('') + '</div>';
      body = opts + `<div class="rev-line">你的答案：<b class="${ok ? 'good' : 'bad'}">${chosen.length ? chosen.join('') : '未作答'}</b>　·　正确答案：<b class="good">${q.answer.join('')}</b></div>`;
    }
    return `<article class="review-card ${cls}">
      <div class="sc-head">
        <span class="badge t-${q.type}">${typeBadgeLabel(q)}</span>
        <span class="sc-no">第 ${i + 1} 题 · #${id}</span>
        <span class="res-tag ${cls}">${tag}</span>
      </div>
      ${metaRowHtml(q)}
      ${sharedStemHtml(q)}
      <div class="sc-stem">${esc(q.stem)}</div>
      ${q.stemTable || ''}
      ${body}
      ${expBoxHtml(q)}
    </article>`;
  }).join('');
  const scorePct = Math.max(0, Math.min(100, sc.score));
  const pendingSubj = sc.subjN - evalCount;
  return `<div class="page-head"><h1>成绩报告</h1><p class="muted">${fmtDate(p.submittedAt)} · 综合卷 · ${p.count} 题</p></div>
  <div class="result-card">
    <div class="score-ring" style="--p:${scorePct}"><div class="val">${sc.score}<small>分</small></div></div>
    <div class="result-info">
      <div class="result-grid">
        <div><b>${sc.autoC} / ${sc.autoN}</b><span>答对题数</span></div>
        ${sc.subjN ? `<div><b>${sc.subjRight} / ${sc.subjN}</b><span>主观题自评答对</span></div>` : ''}
        <div><b>${fmtDuration(usedSec)}</b><span>考试用时</span></div>
        <div><b>${p.count}</b><span>试卷总题数</span></div>
      </div>
      <p class="muted result-note">得分 = 答对题数 ÷ 总题数 × 100${sc.subjN ? `；主观题请在下方「整卷回顾」中对照参考答案自评${pendingSubj > 0 ? `（还有 ${pendingSubj} 题未评）` : ''}` : ''}。</p>
    </div>
  </div>
  <div class="result-actions">
    <button class="btn btn-primary" data-nav="mock">再考一次</button>
    <button class="btn btn-ghost" data-nav="home">返回首页</button>
  </div>
  <div class="section-head"><h2>整卷回顾</h2><span class="muted">共 ${p.count} 题</span></div>
  ${review}`;
}

function render(keepScroll){
  const keep = keepScroll ? window.scrollY : 0;
  const r = ui.route;
  document.body.dataset.focus = (r === 'practice' || r === 'mockroom') ? '1' : '0';
  document.querySelectorAll('[data-nav]').forEach(el => {
    const nav = el.dataset.nav;
    if(el.classList.contains('tab-btn') || el.classList.contains('on') || el.closest('.top-nav')){
      const active = nav === r || (nav === 'mock' && (r === 'mockroom' || r === 'mockresult'));
      el.classList.toggle('on', active && (el.classList.contains('tab-btn') || el.closest('.top-nav')));
    }
  });
  let html = '';
  switch(r){
    case 'practice': html = renderPractice(); break;
    case 'study': html = renderStudy(); break;
    case 'subjective': html = renderSubjective(); break;
    case 'wrong': html = renderWrong(); break;
    case 'fav': html = renderFav(); break;
    case 'mock': html = renderMock(); break;
    case 'mockroom': html = renderMockRoom(); break;
    case 'mockresult': html = renderMockResult(); break;
    default: html = renderHome();
  }
  app.innerHTML = html;
  if(r === 'mockroom') startMockTimer();
  if(keepScroll) window.scrollTo(0, keep);
}

/* =========================================================
   路由
   ========================================================= */
function parseRoute(){
  return (location.hash || '').replace(/^#\/?/, '') || 'home';
}
function onRouteChange(){
  stopMockTimer();
  closeModal();
  let r = parseRoute();
  if(!VALID_ROUTES.includes(r)) r = 'home';
  if(r === 'practice' && !ui.practice) r = 'home';
  if(r === 'mockroom' && (!ui.paper || ui.paper.submitted)) r = 'mock';
  if(r === 'mockresult' && (!ui.paper || !ui.paper.submitted)) r = 'mock';
  ui.route = r;
  render(false);
  window.scrollTo(0, 0);
}
function go(route){
  const h = '#/' + route;
  if(location.hash === h){ onRouteChange(); }
  else location.hash = h;
}
window.addEventListener('hashchange', onRouteChange);

/* =========================================================
   交互分发
   ========================================================= */
document.addEventListener('click', async e => {
  const navEl = e.target.closest('[data-nav]');
  if(navEl){
    e.preventDefault();
    if(navEl.dataset.nav === 'practice'){ go('practice'); }
    else go(navEl.dataset.nav);
    return;
  }
  const el = e.target.closest('[data-act]');
  if(!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id ? Number(el.dataset.id) : null;

  switch(act){
    case 'close-modal': closeModal(); break;

    case 'start-practice': {
      const type = el.dataset.type || 'ALL';
      const mode = el.dataset.mode || 'order';
      const chapter = el.dataset.chapter || 'ALL';
      let title = mode === 'random' ? '随机练习' : (type === 'ALL' ? '顺序练习' : TYPES[type].name + ' · 顺序练习');
      if(chapter !== 'ALL'){
        const c = CHAPTERS.find(x => String(x.no) === String(chapter));
        title = (c ? `第${c.no}章 ${c.name}` : '章节练习') + (mode === 'random' ? ' · 随机' : '');
        if(mode !== 'random'){ openChapterSheet(chapter); break; }
      }
      startPractice({ mode, type, chapter, shuffle: mode === 'random', title });
      break;
    }
    case 'exit-practice': go('home'); break;
    case 'restart-practice': restartPractice(); break;
    case 'finish-home': finishPracticeHome(); break;

    case 'pick-opt': {
      const L = el.dataset.opt;
      if(ui.route === 'mockroom') onMockPick(L);
      else onPracticePick(L);
      break;
    }
    case 'submit-multi': submitMultiPractice(); break;
    case 'reveal-answer': {
      const s = ui.practice; const q = BY_ID[s.ids[s.idx]];
      s.revealed[q.id] = true; store.activeSession = s; save(); render(true);
      break;
    }
    case 'toggle-choice-answer': {
      const s = ui.practice; if(!s) break;
      const q = BY_ID[s.ids[s.idx]];
      if(s.revealed[q.id]) delete s.revealed[q.id]; else s.revealed[q.id] = true;
      store.activeSession = s; save(); render(true);
      break;
    }
    case 'judge-subj': {
      const ok = el.dataset.ok === '1';
      const s = ui.practice; const q = BY_ID[s.ids[s.idx]];
      if(!s.answers[q.id]){ answerPractice([], ok); render(true); }
      break;
    }
    case 'next-q':
      if(ui.route === 'mockroom') mockNext(); else practiceNext();
      break;
    case 'prev-q':
      if(ui.route === 'mockroom') mockPrev(); else practicePrev();
      break;
    case 'open-sheet': openSheet(); break;
    case 'chapter-jump': chapterJump(Number(el.dataset.chapter), Number(el.dataset.idx)); break;
    case 'jump-q': jumpQuestion(Number(el.dataset.idx)); break;
    case 'toggle-fav': if(id != null){ toggleFav(id); } break;
    case 'toggle-detail': {
      const n = Number(el.dataset.id);
      if(ui.openDetails.has(n)) ui.openDetails.delete(n); else ui.openDetails.add(n);
      render(true);
      break;
    }
    case 'remove-wrong': {
      delete store.wrong[id]; save(); toast('已移出错题本'); render(true);
      break;
    }
    case 'clear-wrong': clearWrong(); break;
    case 'start-wrong': startWrongPractice(); break;
    case 'start-fav': startFavPractice(); break;

    case 'study-type': ui.study.type = el.dataset.val; ui.study.page = 1; render(true); break;

    case 'subj-type': ui.subj.type = el.dataset.val || 'ALL'; ui.subj.page = 1; render(true); break;
    case 'subj-status': ui.subj.status = el.dataset.val || 'ALL'; ui.subj.page = 1; render(true); break;
    case 'subj-clear-filter': ui.subj = { type:'ALL', ch:'ALL', status:'ALL', q:'', page:1, open:ui.subj.open }; render(true); break;
    case 'subj-page': {
      const dir = Number(el.dataset.dir);
      const list = subjFiltered();
      const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      ui.subj.page = Math.min(pages, Math.max(1, ui.subj.page + dir));
      refreshSubjResults();
      const wrap = document.getElementById('subj-results');
      if(wrap) wrap.scrollIntoView({ behavior:'smooth', block:'start' });
      break;
    }
    case 'toggle-subj-answer': {
      if(id != null){
        if(ui.subj.open.has(id)) ui.subj.open.delete(id); else ui.subj.open.add(id);
      }
      render(true);
      break;
    }
    case 'toggle-subj-mastered': {
      if(id != null && SUBJ_BY_ID[id]){
        if(subjStore.mastered[id]){
          delete subjStore.mastered[id]; toast('已取消“已掌握”标记');
        }else{
          subjStore.mastered[id] = Date.now(); toast('已标记为掌握');
        }
        saveSubj();
        render(true);
      }
      break;
    }
    case 'reset-subj-progress': {
      const ok = await confirmModal({ title:'重置主观题掌握记录？', text:'只清空校库主观大题板块的“已掌握”标记，不会影响选择题的练习记录、错题本、收藏或模考成绩。', okText:'确认重置主观题', danger:true });
      if(!ok) return;
      subjStore = defaultSubjStore(); saveSubj();
      ui.subj.open = new Set();
      toast('主观题掌握记录已重置');
      render(true);
      break;
    }
    case 'study-page': {
      const dir = Number(el.dataset.dir);
      const list = studyFiltered();
      const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      ui.study.page = Math.min(pages, Math.max(1, ui.study.page + dir));
      refreshStudyResults();
      const wrap = document.getElementById('study-results');
      if(wrap) wrap.scrollIntoView({ behavior:'smooth', block:'start' });
      break;
    }

    case 'set-count': ui.mockCfg.count = Number(el.dataset.val); render(true); break;
    case 'set-scope': {
      ui.mockCfg.scope = el.dataset.val;
      const max = ui.mockCfg.scope === 'all' ? TOTAL : BY_TYPE.A1.length + BY_TYPE.X.length;
      if(ui.mockCfg.count > max) ui.mockCfg.count = max;
      render(true);
      break;
    }
    case 'set-minutes': ui.mockCfg.minutes = Number(el.dataset.val); render(true); break;
    case 'start-mock': startMock(); break;
    case 'resume-mock': {
      const p = ui.paper || store.activePaper;
      if(!p) return;
      go(p.submitted ? 'mockresult' : 'mockroom');
      break;
    }
    case 'quit-mock': {
      const ok = await confirmModal({ title:'退出模拟考试？', text:'退出后本场考试的作答不会保存。', okText:'退出考试', cancelText:'继续作答', danger:true });
      if(!ok) return;
      stopMockTimer();
      ui.paper = null; store.activePaper = null; save();
      go('mock');
      break;
    }
    case 'submit-mock': {
      const p = ui.paper; if(!p || p.submitted) return;
      const unans = p.ids.filter(qid => { const q = BY_ID[qid]; return q.kind !== 'subjective' && !(p.answers[qid] || []).length; }).length;
      const text = unans > 0 ? `还有 ${unans} 道选择题未作答，确定交卷吗？` : '交卷后将立即判分，本场考试结束。';
      const ok = await confirmModal({ title:'确认交卷', text, okText:'交卷', cancelText:'继续作答', danger:true });
      if(ok) submitMock();
      break;
    }
    case 'self-eval': handleSelfEval(Number(el.dataset.id), el.dataset.v === '1'); break;

    case 'export-backup': downloadBackup(); break;
    case 'import-backup': {
      const inp = document.getElementById('backup-file');
      if(inp){ inp.value = ''; inp.click(); }
      break;
    }

    case 'reset-progress': {
      const ok = await confirmModal({ title:'重置学习进度', text:'将清空选择题的已练记录、错题本、收藏、模拟考成绩和进行中的练习，且无法恢复；不会影响校库主观题板块及其掌握记录。确定重置吗？', okText:'确认重置', danger:true });
      if(!ok) return;
      stopMockTimer();
      store = defaultStore();
      ui.practice = null; ui.paper = null; ui.openDetails = new Set();
      ui.study = { type:'ALL', ch:'ALL', q:'', page:1 };
      ui.mockCfg = { count:50, scope:'all', minutes:60 };
      closeModal();
      save();
      toast('学习记录已重置');
      go('home');
      if(ui.route === 'home') render(false);
      break;
    }
  }
});

/* 输入事件 */
let studyDebounce = null;
let subjDebounce = null;
document.addEventListener('input', e => {
  const t = e.target;
  if(!t) return;
  if(t.id === 'study-search'){
    ui.study.q = t.value;
    ui.study.page = 1;
    clearTimeout(studyDebounce);
    studyDebounce = setTimeout(() => { refreshStudyResults(); }, 120);
  }else if(t.id === 'subj-search'){
    ui.subj.q = t.value;
    ui.subj.page = 1;
    clearTimeout(subjDebounce);
    subjDebounce = setTimeout(() => { refreshSubjResults(); }, 120);
  }else if(t.classList && t.classList.contains('note-input')){
    const p = ui.paper; if(!p || p.submitted) return;
    const qid = Number(t.dataset.note);
    p.texts = p.texts || {};
    p.texts[qid] = t.value;
    store.activePaper = p;
    save();
  }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if(t && t.id === 'backup-file'){
    const file = t.files && t.files[0];
    if(!file) return;
    let obj = null;
    try{
      obj = JSON.parse(await file.text());
      if(!obj || obj.app !== 'shehui_med_bank' || !obj.store) throw new Error('invalid');
    }catch(err){
      toast('备份文件无法识别，请选择本页面导出的 JSON 备份');
      t.value = '';
      return;
    }
    const ok = await confirmModal({ title:'导入学习进度？', text:'导入将用备份文件覆盖当前选择题与主观题学习进度（含错题本、收藏、模考记录），确定继续吗？', okText:'确认导入', cancelText:'取消', danger:true });
    t.value = '';
    if(!ok) return;
    try{
      applyBackupPayload(obj);
      toast('学习进度已导入');
      go('home');
      if(ui.route === 'home') render(false);
    }catch(err){
      toast('导入失败：备份文件内容不完整');
    }
    return;
  }
  if(t && t.id === 'study-chapter'){
    ui.study.ch = t.value || 'ALL';
    ui.study.page = 1;
    refreshStudyResults();
  }else if(t && t.id === 'subj-chapter'){
    ui.subj.ch = t.value || 'ALL';
    ui.subj.page = 1;
    refreshSubjResults();
  }else if(t && t.id === 'mock-count'){
    const max = TOTAL;
    let v = Math.round(Number(t.value) || 50);
    if(v < 5) v = 5;
    if(v > max) v = max;
    ui.mockCfg.count = v;
    render(true);
  }
});

/* 手机端左右滑动切题：左滑下一题 / 右滑上一题，不要求当前题已作答 */
let swipeStartX = null, swipeStartY = 0, swipeStartAt = 0, swipeSuppressClickUntil = 0;
document.addEventListener('touchstart', e => {
  if(e.touches.length !== 1){ swipeStartX = null; return; }
  const t = e.target;
  if(t && t.closest && t.closest('input,textarea,select,[contenteditable="true"],.topbar,.tabbar,.modal-mask')){
    swipeStartX = null; return;
  }
  swipeStartX = e.touches[0].clientX;
  swipeStartY = e.touches[0].clientY;
  swipeStartAt = Date.now();
}, { passive:true });
document.addEventListener('touchcancel', () => { swipeStartX = null; }, { passive:true });
document.addEventListener('touchend', e => {
  if(swipeStartX == null) return;
  const dx = e.changedTouches[0].clientX - swipeStartX;
  const dy = e.changedTouches[0].clientY - swipeStartY;
  const dt = Date.now() - swipeStartAt;
  swipeStartX = null;
  if(dt > 900 || Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
  if(modalRoot.children.length) return;
  if(ui.route === 'practice'){
    swipeSuppressClickUntil = Date.now() + 350;
    if(dx < 0) practiceNext(); else practicePrev();
  }else if(ui.route === 'mockroom'){
    swipeSuppressClickUntil = Date.now() + 350;
    if(dx < 0) mockNext(); else mockPrev();
  }
}, { passive:true });
/* 滑动切题后短时间内屏蔽可能误触发的点击 */
document.addEventListener('click', e => {
  if(Date.now() < swipeSuppressClickUntil){ e.preventDefault(); e.stopPropagation(); }
}, true);

/* 键盘快捷键 */
document.addEventListener('keydown', e => {
  if(modalRoot.children.length){ if(e.key === 'Escape') closeModal(); return; }
  if(ui.route !== 'practice' && ui.route !== 'mockroom') return;
  const tag = (e.target && e.target.tagName || '').toLowerCase();
  if(tag === 'input' || tag === 'textarea') return;
  const interactive = e.target && e.target.closest && e.target.closest('button, a, select, [contenteditable="true"]');
  if(interactive && (e.key === 'Enter' || e.key === ' ')) return; // 放行聚焦按钮的原生点击
  const raw = e.key;
  const key = raw.length === 1 ? raw.toUpperCase() : raw;
  const map = {'1':'A','2':'B','3':'C','4':'D','5':'E','6':'F','7':'G','8':'H'};
  const L = /^[A-H]$/.test(key) ? key : map[key];
  const enoughOpts = q => q.options && q.options.length > (L.charCodeAt(0) - 65);
  if(ui.route === 'practice'){
    const s = ui.practice; if(!s || s.finished || s.idx >= s.ids.length) return;
    const q = BY_ID[s.ids[s.idx]]; const a = s.answers[q.id];
    if(L && q.kind !== 'subjective' && !a && enoughOpts(q)){ e.preventDefault(); onPracticePick(L); return; }
    if(key === 'Enter'){
      e.preventDefault();
      if(a) practiceNext();
      else if(q.kind === 'multi' && (s.pending || []).length) submitMultiPractice();
      else if(q.kind === 'subjective' && !s.revealed[q.id]){ s.revealed[q.id] = true; store.activeSession = s; save(); render(true); }
      return;
    }
    if(key === 'ArrowRight' || raw === ' '){ e.preventDefault(); practiceNext(); return; }
    if(key === 'ArrowLeft'){ e.preventDefault(); practicePrev(); return; }
  }else{
    const p = ui.paper; if(!p || p.submitted) return;
    const q = BY_ID[p.ids[p.idx]];
    if(L && q.kind !== 'subjective' && enoughOpts(q)){ e.preventDefault(); onMockPick(L); return; }
    if(key === 'ArrowRight'){ e.preventDefault(); mockNext(); return; }
    if(key === 'ArrowLeft'){ e.preventDefault(); mockPrev(); return; }
  }
});


/* =========================================================
   PWA：安装入口、微信内指引与 Service Worker
   ========================================================= */
let deferredInstallPrompt = null;
function pwaStandalone(){
  try{
    if(window.navigator.standalone === true) return true;
    return !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  }catch(err){ return false; }
}
function pwaUA(){ return String(navigator.userAgent || ''); }
function pwaIsWeChat(){ return /MicroMessenger/i.test(pwaUA()); }
function pwaIsIOS(){ return /iPhone|iPad|iPod/i.test(pwaUA()) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function pwaIsMobile(){ return /Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(pwaUA()); }
function pwaUpdateInstallBtn(){
  const btn = document.getElementById('pwa-install-btn');
  if(!btn) return;
  if(pwaStandalone()){ btn.classList.remove('show'); return; }
  const show = !!deferredInstallPrompt || pwaIsWeChat() || pwaIsIOS() || pwaIsMobile();
  btn.classList.toggle('show', show);
}
function pwaInstallGuide(){
  let title = '安装到桌面', body = '';
  if(pwaIsWeChat()){
    title = '在浏览器中打开并安装';
    body = '<p class="confirm-text">微信内置浏览器暂不支持直接安装 PWA。请点击右上角 <b>···</b>，选择“在浏览器打开”，再点击页面顶部的“安装到桌面”。</p>';
  }else if(pwaIsIOS()){
    title = '添加到主屏幕';
    body = '<p class="confirm-text">在 Safari 中点击底部 <b>分享</b> 按钮，选择“添加到主屏幕”，即可像 App 一样全屏使用。</p>';
  }else{
    body = '<p class="confirm-text">请在浏览器菜单中选择“添加到主屏幕”或“安装应用”。安装后可离线打开，学习进度仍保存在本机浏览器。</p>';
  }
  openModal(`<div class="modal-head"><h3>${title}</h3><button class="icon-btn" data-act="close-modal" aria-label="关闭">✕</button></div>
    <div class="modal-body">${body}<p class="muted small">安装后可离线打开，学习进度仍保存在本机浏览器。</p></div>
    <div class="modal-foot"><button class="btn btn-primary" data-act="close-modal">知道了</button></div>`);
}
function pwaOnInstallClick(){
  if(deferredInstallPrompt){
    const promptEvt = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try{ promptEvt.prompt(); }catch(err){ pwaInstallGuide(); return; }
    if(promptEvt.userChoice && promptEvt.userChoice.then){
      promptEvt.userChoice.then(() => pwaUpdateInstallBtn()).catch(() => pwaUpdateInstallBtn());
    }else{ pwaUpdateInstallBtn(); }
    return;
  }
  pwaInstallGuide();
}
function pwaSetupInstall(){
  const btn = document.getElementById('pwa-install-btn');
  if(btn) btn.addEventListener('click', pwaOnInstallClick);
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    pwaUpdateInstallBtn();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    pwaUpdateInstallBtn();
    try{ toast('已安装到桌面'); }catch(err){}
  });
  pwaUpdateInstallBtn();
}
function pwaRegisterSW(){
  if(!('serviceWorker' in navigator)) return;
  const okProto = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if(!okProto) return;
  const reg = () => {
    navigator.serviceWorker.register('./sw.js', { scope:'./', updateViaCache:'none' }).then(reg => {
      try{ reg.update(); }catch(err){}
    }).catch(err => {
      console.warn('Service Worker 注册失败', err);
    });
  };
  if(document.readyState === 'complete') reg();
  else window.addEventListener('load', reg);
}

/* =========================================================
   启动
   ========================================================= */
(function init(){
  try{
    if(!Array.isArray(QUESTIONS) || !QUESTIONS.length) throw new Error('题库数据未加载');
    if(!location.hash) { location.replace('#/home'); }
    ui.route = 'home';
    onRouteChange();
    window.__appReady = true;
    if(window.__clearBootTimer) window.__clearBootTimer();
    pwaSetupInstall();
    pwaRegisterSW();
  }catch(err){
    if(window.__showBootError) window.__showBootError(err && err.message ? err.message : String(err));
    else throw err;
  }
})();