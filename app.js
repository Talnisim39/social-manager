/* אפליקציית ווב לאייפון שמפרסמת ומתזמנת דרך Zernio API v2.
   הקוד משותף לכל המותגים; כל מותג מגדיר window.BRAND בקובץ index.html שלו. */
'use strict';

const API = 'https://api.zernio.com/v2';
const BRAND = Object.assign({ id: 'nfx', name: 'NISTALFX', demoName: 'NistalFX' }, window.BRAND || {});
// Each brand keeps its own key and profile on the device
const KEY_STORE = `${BRAND.id}_api_key`;
const DEMO_STORE = `${BRAND.id}_demo`;
const PROFILE_STORE = `${BRAND.id}_profile`;

/* ---------- Platforms ---------- */
const P = {
  instagram: { name: 'אינסטגרם', color: '#d62976', svg: '<svg viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.3 5.4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z"/></svg>' },
  tiktok: { name: 'טיקטוק', color: '#25f4ee', svg: '<svg viewBox="0 0 24 24"><path d="M16.5 2c.3 2.3 1.7 3.9 4 4.1v3.2c-1.5.1-2.8-.4-4-1.2v6.6c0 3.9-3 6.3-6.2 6.3A6.2 6.2 0 0 1 4 14.8c0-3.8 3.2-6.6 7.1-6.1v3.4c-1.8-.4-3.6.7-3.6 2.6 0 1.6 1.3 2.8 2.8 2.8 1.6 0 2.8-1.1 2.8-3.1V2h3.4z"/></svg>' },
  youtube: { name: 'יוטיוב', color: '#ff0000', svg: '<svg viewBox="0 0 24 24"><path d="M22 7.2a3 3 0 0 0-2.1-2.1C18 4.6 12 4.6 12 4.6s-6 0-7.9.5A3 3 0 0 0 2 7.2 31 31 0 0 0 1.6 12c0 1.6.1 3.2.4 4.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.3-1.6.4-3.2.4-4.8s-.1-3.2-.4-4.8zM10 15.1V8.9l5.2 3.1L10 15.1z"/></svg>' },
  facebook: { name: 'פייסבוק', color: '#1877f2', svg: '<svg viewBox="0 0 24 24"><path d="M14 8.5V6.8c0-.8.5-1 .9-1h2.5V2.1L14 2c-3.7 0-4.5 2.7-4.5 4.5v2H7.3v3.9h2.2V22H14v-9.6h3l.4-3.9H14z"/></svg>' },
  linkedin: { name: 'לינקדאין', color: '#0a66c2', svg: '<svg viewBox="0 0 24 24"><path d="M3.5 8.5h3.8V21H3.5V8.5zM5.4 2.5a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4zM9.6 8.5h3.6v1.7h.1c.5-.9 1.8-2 3.6-2 3.9 0 4.6 2.5 4.6 5.8V21h-3.8v-6.2c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V21H9.6V8.5z"/></svg>' },
  twitter: { name: 'X', color: '#d9d9d9', svg: '<svg viewBox="0 0 24 24"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.3 4.7H5.5l11.2 14.5z"/></svg>' },
  threads: { name: 'Threads', color: '#d9d9d9', svg: '<svg viewBox="0 0 24 24"><text x="12" y="17.5" text-anchor="middle" font-size="17" font-weight="700" font-family="Arial">@</text></svg>' },
  pinterest: { name: 'פינטרסט', color: '#e60023', svg: '<svg viewBox="0 0 24 24"><text x="12" y="18" text-anchor="middle" font-size="18" font-weight="900" font-family="Arial">P</text></svg>' },
  bluesky: { name: 'Bluesky', color: '#1185fe', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"/></svg>' },
};
const VIDEO_PLATFORMS = ['instagram', 'tiktok', 'youtube', 'facebook', 'linkedin'];
const pinfo = (p) => P[p] || { name: p, color: '#888', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/></svg>' };
const badge = (p, sm) => `<span class="pbadge${sm ? ' sm' : ''}" style="--pc:${pinfo(p).color}" title="${pinfo(p).name}">${pinfo(p).svg}</span>`;

/* ---------- Helpers ---------- */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isoZ = (d) => d.toISOString().replace(/\.\d{3}Z$/, 'Z');
const nf = new Intl.NumberFormat('he-IL', { notation: 'compact', maximumFractionDigits: 1 });
const fmtNum = (n) => (n == null ? '–' : nf.format(n));
const fmtTime = (iso) => new Date(iso).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
const fmtDay = (iso) => new Date(iso).toLocaleDateString('he-IL', { weekday: 'short', day: 'numeric', month: 'short' });
const postWhen = (p) => p.scheduledFor || p.platforms?.find((x) => x.publishedAt)?.publishedAt || p.createdAt;

function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), ms);
}

const STATUS = {
  draft: ['טיוטה', ''], pending_approval: ['ממתין לאישור', 'warn'], scheduled: ['מתוזמן', 'info'],
  publishing: ['מתפרסם', 'warn'], published: ['פורסם', 'good'], partial: ['חלקי', 'warn'],
  failed: ['נכשל', 'bad'], cancelled: ['בוטל', ''],
};
const ICON = {
  film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg>',
  text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h9"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-9.3-9.2C1.5 7.6 3.6 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.5 3.1 4.3 6.3C19.5 15.4 12 20 12 20z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
};

const statusPill = (s) => { const [l, c] = STATUS[s] || [s, '']; return `<span class="pill ${c}">${esc(l)}</span>`; };

/* ---------- State ---------- */
const state = {
  key: localStorage.getItem(KEY_STORE) || '',
  demo: localStorage.getItem(DEMO_STORE) === '1',
  profileId: localStorage.getItem(PROFILE_STORE) || '',
  accounts: [],
  file: null,
  fileUrl: null,
  selected: new Set(),
  when: 'now',
  tiktokPrivacy: {},
  calMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  calSelected: ymd(new Date()),
  calPosts: [],
  statsDays: 30,
  cover: { mode: 'frame', ms: 0, touched: false, file: null, url: null },
};
const FB_SHARE_STORE = `${BRAND.id}_ig_fb_share`;

/* ---------- API ---------- */
class ApiError extends Error {
  constructor(status, body) {
    const e = body?.error || {};
    super(e.message || `שגיאה ${status}`);
    this.status = status; this.code = e.code; this.body = body;
  }
}

async function api(path, { method = 'GET', body, idem = false, query } = {}) {
  if (state.demo) return demoApi(path, { method, body, query });
  const url = new URL(API + path);
  if (query) Object.entries(query).forEach(([k, v]) => v != null && v !== '' && url.searchParams.set(k, v));
  const headers = { Authorization: `Bearer ${state.key}` };
  if (body) headers['Content-Type'] = 'application/json';
  if (idem) headers['Idempotency-Key'] = typeof idem === 'string' ? idem : uuid();
  let res;
  try {
    res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' }); // never a copy Safari kept
  } catch (e) {
    throw new ApiError(0, { error: { message: 'אין חיבור ל-Zernio. בדקו את האינטרנט ונסו שוב.' } });
  }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

// Narrow a query to this app's Zernio profile, when one is chosen
const scoped = (q = {}) => (state.profileId ? { ...q, profileId: state.profileId } : q);

async function listAll(path, query, maxPages = 5) {
  let out = [], cursor, meta;
  for (let i = 0; i < maxPages; i++) {
    const r = await api(path, { query: { ...query, cursor } });
    if (i === 0) meta = r.meta;
    out = out.concat(r.data || []);
    if (!r.pagination?.hasMore || !r.pagination?.nextCursor || r.pagination.nextCursor === cursor) break;
    cursor = r.pagination.nextCursor;
  }
  out.meta = meta;
  return out;
}

function friendlyError(e) {
  if (e.status === 401) return 'המפתח לא תקין או שבוטל. כדאי להחליף אותו בהגדרות.';
  if (e.code === 'duplicate_content') return 'Zernio חסמה את הפוסט כי אותו תוכן כבר עלה לאותו חשבון ב-24 השעות האחרונות.';
  if (e.code === 'rate_limited' || e.status === 429) return 'יותר מדי בקשות. נסו שוב בעוד דקה.';
  return e.message || 'משהו השתבש';
}

/* ---------- Upload ---------- */
function guessType(file) {
  if (file.type) return file.type;
  const ext = file.name.split('.').pop().toLowerCase();
  return { mov: 'video/quicktime', mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', heic: 'image/heic', webp: 'image/webp', gif: 'image/gif' }[ext] || 'application/octet-stream';
}

function putWithProgress(url, file, contentType, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', contentType);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error('ההעלאה לאחסון נכשלה (' + xhr.status + ')')));
    xhr.onerror = () => reject(new Error('ההעלאה נקטעה. בדקו את החיבור ונסו שוב.'));
    xhr.send(file);
  });
}

async function uploadMedia(file, onProgress) {
  const contentType = guessType(file);
  if (state.demo) {
    for (let i = 1; i <= 20; i++) { await sleep(70); onProgress(i / 20); }
    return { url: file === state.file ? state.fileUrl : URL.createObjectURL(file), type: contentType.startsWith('video') ? 'video' : 'image' };
  }
  const name = file.name || (contentType.startsWith('video') ? 'video.mov' : 'image.jpg');
  const up = await api('/media/uploads', { method: 'POST', idem: true, body: { filename: name, contentType } });
  await putWithProgress(up.uploadUrl, file, contentType, onProgress);
  let done;
  for (let i = 0; i < 6; i++) {
    try { done = await api(`/media/uploads/${up.id}/complete`, { method: 'POST' }); break; }
    catch (e) { if (e.status === 404 && i < 5) { await sleep(1500); continue; } throw e; }
  }
  return { url: done?.url || up.url, type: contentType.startsWith('video') ? 'video' : 'image' };
}

/* ---------- Navigation ---------- */
const SCREENS = ['home', 'compose', 'calendar', 'stats', 'settings'];
function go(name) {
  if (!SCREENS.includes(name)) name = 'home';
  SCREENS.forEach((s) => ($(`#screen-${s}`).hidden = s !== name));
  $$('.tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.go === name));
  if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  window.scrollTo(0, 0);
  ({ home: renderHome, compose: renderCompose, calendar: renderCalendar, stats: renderStats, settings: renderSettings })[name]();
}

function showApp(on) {
  $('#screen-onboarding').hidden = on;
  ['#topbar', '#main', '#tabbar'].forEach((s) => ($(s).hidden = !on));
  $('#demo-badge').hidden = !state.demo;
}

/* ---------- Accounts ---------- */
async function loadAccounts() {
  state.accounts = (await listAll('/accounts', scoped({ limit: 100 }), 3)).filter((a) => a.status !== 'disconnected');
  return state.accounts;
}
const accById = (id) => state.accounts.find((a) => a.id === id);
const avatar = (a) => a.profilePicture
  ? `<img class="avatar" src="${esc(a.profilePicture)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'avatar'}))">`
  : '<span class="avatar"></span>';

/* ---------- Home ---------- */
async function renderHome() {
  const accEl = $('#home-accounts'), upEl = $('#home-upcoming');
  upEl.innerHTML = '<div class="skeleton"></div>';
  const h = new Date().getHours();
  $('#hello').innerHTML = h < 5 ? 'לילה <b>טוב</b>' : h < 12 ? 'בוקר <b>טוב</b>' : h < 17 ? 'צהריים <b>טובים</b>' : h < 21 ? 'ערב <b>טוב</b>' : 'לילה <b>טוב</b>';
  $('#hello-sub').textContent = new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
  try {
    if (!state.accounts.length) await loadAccounts();
    accEl.innerHTML = state.accounts.length
      ? state.accounts.map((a) => `<div class="acc-chip">${badge(a.platform)}<span>${esc(a.displayName || a.username)}</span></div>`).join('')
      : '<div class="empty" style="width:100%">עוד אין חשבונות מחוברים. מחברים אותם במסך ההגדרות</div>';

    const from = new Date(Date.now() - 30 * 864e5);
    const [sched, pub, failed, partial] = await Promise.all([
      api('/posts', { query: scoped({ status: 'scheduled', sort: 'scheduled-asc', limit: 50, include: 'total' }) }),
      api('/posts', { query: scoped({ status: 'published', fromDate: isoZ(from), toDate: isoZ(new Date()), limit: 1, include: 'total' }) }),
      api('/posts', { query: scoped({ status: 'failed', limit: 1, include: 'total' }) }),
      api('/posts', { query: scoped({ status: 'partial', limit: 1, include: 'total' }) }),
    ]);
    // Zernio answers include=total as { count, precision }; the demo answers a plain number
    const total = (r) => { const t = r.pagination?.total; return typeof t === 'number' ? t : t?.count ?? r.data?.length ?? 0; };
    $('#t-scheduled').textContent = total(sched);
    $('#t-published').textContent = total(pub);
    $('#t-failed').textContent = total(failed) + total(partial);
    const upcoming = (sched.data || []).slice(0, 5);
    upEl.innerHTML = upcoming.length ? upcoming.map(postCard).join('') : '<div class="empty">אין פוסטים מתוזמנים. זה זמן טוב להעלות משהו חדש</div>';
    bindPostActions(upEl, renderHome);
  } catch (e) {
    upEl.innerHTML = `<div class="empty">${esc(friendlyError(e))}</div>`;
  }
}

/* ---------- Post card ---------- */
function postCard(p) {
  const m = p.mediaItems?.[0];
  const thumbUrl = m?.thumbnail || m?.thumbnailUrl || (m?.type === 'image' ? m.url : null);
  const thumb = thumbUrl
    ? `<div class="thumb" style="background-image:url('${esc(thumbUrl)}')"></div>`
    : m?.type === 'video' && m.url
      ? `<div class="thumb"><video src="${esc(m.url)}#t=0.5" muted playsinline preload="metadata"></video></div>`
      : `<div class="thumb">${m?.type === 'video' ? ICON.film : ICON.text}</div>`;
  const when = postWhen(p);
  const plats = (p.platforms || []).map((x) => {
    const [label] = STATUS[x.status] || [x.status];
    const link = x.platformPostUrl ? ` · <a href="${esc(x.platformPostUrl)}" target="_blank" rel="noopener">צפייה</a>` : '';
    const err = x.error ? ` title="${esc(typeof x.error === 'string' ? x.error : x.error.message || '')}"` : '';
    return `<span class="plat-status"${err}>${badge(x.platform, true)}${esc(label || '')}${link}</span>`;
  }).join('');
  const canDelete = p.status !== 'published';
  const canRetry = p.status === 'failed' || p.status === 'partial';
  return `<div class="post" data-id="${esc(p.id)}">
    ${thumb}
    <div class="post-body">
      <div class="post-top"><span class="post-time">${when ? esc(fmtDay(when) + ' · ' + fmtTime(when)) : ''}</span>${statusPill(p.status)}</div>
      <div class="post-text">${esc(p.content || p.title || '(בלי כיתוב)')}</div>
      <div class="post-plats">${plats}</div>
      ${canDelete || canRetry ? `<div class="post-actions">
        ${canRetry ? '<button class="btn ghost sm" data-act="retry">ניסיון חוזר</button>' : ''}
        ${canDelete ? '<button class="btn danger sm" data-act="delete">מחיקה</button>' : ''}
      </div>` : ''}
    </div>
  </div>`;
}

function bindPostActions(root, refresh) {
  root.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.closest('.post').dataset.id;
    try {
      if (b.dataset.act === 'delete') {
        if (!confirm('למחוק את הפוסט? הוא לא יתפרסם.')) return;
        await api(`/posts/${id}`, { method: 'DELETE' });
        toast('הפוסט נמחק');
      } else {
        await api(`/posts/${id}/retries`, { method: 'POST', idem: true });
        toast('שלחתי ניסיון חוזר');
      }
      refresh();
    } catch (e) { toast(friendlyError(e), 4000); }
  }));
}

/* ---------- Compose ---------- */
async function renderCompose() {
  const el = $('#compose-accounts');
  if (!state.accounts.length) {
    el.innerHTML = '<div class="skeleton" style="height:64px"></div>';
    try { await loadAccounts(); } catch (e) { el.innerHTML = `<div class="empty">${esc(friendlyError(e))}</div>`; return; }
  }
  if (!state.accounts.length) {
    el.innerHTML = '<div class="empty">עוד אין חשבונות מחוברים. <button class="link" data-go="settings">לחיבור חשבון</button></div>';
    el.querySelector('[data-go]').onclick = () => go('settings');
    return;
  }
  const sorted = [...state.accounts].sort((a, b) => VIDEO_PLATFORMS.indexOf(a.platform) - VIDEO_PLATFORMS.indexOf(b.platform));
  el.innerHTML = sorted.map((a) => `
    <button class="acc-opt${state.selected.has(a.id) ? ' on' : ''}" data-id="${esc(a.id)}">
      ${badge(a.platform)}
      <span class="meta"><b>${esc(pinfo(a.platform).name)}</b><small dir="ltr">@${esc(a.username || a.displayName || '')}</small></span>
      <span class="check">${ICON.check}</span>
    </button>`).join('');
  el.querySelectorAll('.acc-opt').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.id;
    const on = !state.selected.has(id);
    setSelected(id, on);
    // Like the Instagram app: once "share to Facebook" is on, picking Instagram brings Facebook along
    const fb = fbAccount();
    if (on && accById(id)?.platform === 'instagram' && fb && localStorage.getItem(FB_SHARE_STORE) === '1') setSelected(fb.id, true);
    renderPlatformOptions();
  }));
  renderPlatformOptions();
}

const fbAccount = () => state.accounts.find((a) => a.platform === 'facebook');
function setSelected(id, on) {
  on ? state.selected.add(id) : state.selected.delete(id);
  const b = document.querySelector(`#compose-accounts .acc-opt[data-id="${CSS.escape(id)}"]`);
  if (b) b.classList.toggle('on', on);
}

const sw = (id, checked) => `<label class="switch"><input type="checkbox" id="${id}"${checked ? ' checked' : ''}><i></i></label>`;

async function renderPlatformOptions() {
  const box = $('#platform-options');
  const prev = collectOptionValues();
  const chosen = [...state.selected].map(accById).filter(Boolean);
  box.innerHTML = chosen.map((a) => {
    const id = a.id, p = a.platform;
    let body = '';
    if (p === 'instagram') body = `
      ${fbAccount()
        ? `<div class="row"><span>לשתף גם לפייסבוק</span>${sw(`o-${id}-fbshare`)}</div>
           <p class="fb-share-hint">עולה גם לעמוד הפייסבוק שלך כ-Reel, באותו זמן ועם אותו כיתוב</p>`
        : `<div class="row"><span>לשתף גם לפייסבוק</span><button class="link small" data-connect-fb>לחיבור פייסבוק</button></div>`}
      <div class="row"><span>Trial Reel <small class="muted">(מוצג קודם ללא-עוקבים)</small></span>${sw(`o-${id}-trial`)}</div>
      <label class="field" data-show="o-${id}-trial" hidden><span>מתי להעביר לעוקבים?</span>
        <select id="o-${id}-grad"><option value="SS_PERFORMANCE">אוטומטית, אם הביצועים טובים</option><option value="MANUAL">ידנית, אני אחליט</option></select></label>
      <label class="field"><span>תגובה ראשונה (לא חובה)</span><input id="o-${id}-fc" placeholder="למשל: הלינק בביו"></label>`;
    if (p === 'tiktok') body = `
      <label class="field"><span>מי יכול לצפות?</span><select id="o-${id}-privacy">${tiktokPrivacyOptions(id)}</select></label>
      <div class="row"><span>לאפשר תגובות</span>${sw(`o-${id}-comment`, true)}</div>
      <div class="row"><span>לאפשר דואט וסטיץ'</span>${sw(`o-${id}-duet`, true)}</div>
      <div class="row"><span>תוכן שנוצר ב-AI</span>${sw(`o-${id}-ai`)}</div>
      <div class="row"><span class="small">אני מאשר/ת שהתוכן מתאים להנחיות הקהילה של TikTok ולתנאי השימוש במוזיקה</span>${sw(`o-${id}-consent`)}</div>`;
    if (p === 'youtube') body = `
      <label class="field"><span>כותרת ליוטיוב</span><input id="o-${id}-title" maxlength="100" placeholder="אם ריק, נלקחת השורה הראשונה של הכיתוב"></label>
      <label class="field"><span>חשיפה</span><select id="o-${id}-vis"><option value="public">ציבורי</option><option value="unlisted">לא רשום</option><option value="private">פרטי</option></select></label>`;
    if (p === 'facebook') body = `
      <div class="row"><span>להעלות כ-Reel</span>${sw(`o-${id}-reel`, true)}</div>`;
    return `<div class="popt" data-acc="${esc(id)}">
      <div class="popt-head">${badge(p)}<span>${esc(pinfo(p).name)}</span></div>
      ${body}
      <div class="row"><span>כיתוב שונה לרשת הזו</span>${sw(`o-${id}-custom`)}</div>
      <label class="field" data-show="o-${id}-custom" hidden><textarea id="o-${id}-cc" rows="3"></textarea></label>
    </div>`;
  }).join('');
  restoreOptionValues(prev);
  // The share switch always mirrors whether Facebook is picked
  const fb = fbAccount();
  box.querySelectorAll('[id$="-fbshare"]').forEach((t) => {
    t.checked = !!fb && state.selected.has(fb.id);
    t.addEventListener('change', () => {
      localStorage.setItem(FB_SHARE_STORE, t.checked ? '1' : '0');
      setSelected(fb.id, t.checked);
      renderPlatformOptions();
    });
  });
  box.querySelectorAll('[data-connect-fb]').forEach((b) => b.addEventListener('click', () => go('settings')));
  box.querySelectorAll('[data-show]').forEach((f) => {
    const t = document.getElementById(f.dataset.show);
    const upd = () => (f.hidden = !t.checked);
    t.addEventListener('change', upd); upd();
  });
  // Load TikTok privacy levels for newly selected TikTok accounts
  for (const a of chosen.filter((x) => x.platform === 'tiktok' && !state.tiktokPrivacy[x.id])) {
    try {
      const r = await api(`/accounts/${a.id}/publishing-limits`);
      if (r?.privacyLevels?.length) {
        state.tiktokPrivacy[a.id] = r.privacyLevels;
        const sel = document.getElementById(`o-${a.id}-privacy`);
        if (sel) { const v = sel.value; sel.innerHTML = tiktokPrivacyOptions(a.id); if ([...sel.options].some((o) => o.value === v)) sel.value = v; }
      }
    } catch { /* keep defaults */ }
  }
}

const TT_LABELS = { PUBLIC_TO_EVERYONE: 'כולם', MUTUAL_FOLLOW_FRIENDS: 'חברים', FOLLOWER_OF_CREATOR: 'עוקבים', SELF_ONLY: 'רק אני' };
function tiktokPrivacyOptions(id) {
  const levels = state.tiktokPrivacy[id] || Object.keys(TT_LABELS).map((v) => ({ value: v }));
  return levels.map((l) => `<option value="${esc(l.value)}">${esc(TT_LABELS[l.value] || l.label || l.value)}</option>`).join('');
}

function collectOptionValues() {
  const vals = {};
  $$('#platform-options input, #platform-options select, #platform-options textarea').forEach((i) => (vals[i.id] = i.type === 'checkbox' ? i.checked : i.value));
  return vals;
}
function restoreOptionValues(vals) {
  Object.entries(vals).forEach(([id, v]) => {
    const i = document.getElementById(id);
    if (!i) return;
    if (i.type === 'checkbox') i.checked = v; else i.value = v;
  });
}
const optVal = (id) => { const i = document.getElementById(id); return i ? (i.type === 'checkbox' ? i.checked : i.value.trim()) : undefined; };

function setMedia(file) {
  if (state.fileUrl && !state.demo) URL.revokeObjectURL(state.fileUrl); // demo posts keep pointing at the local file
  state.file = file;
  state.fileUrl = file ? URL.createObjectURL(file) : null;
  const isVideo = file && guessType(file).startsWith('video');
  $('#media-empty').hidden = !!file;
  $('#media-video').hidden = !isVideo;
  $('#media-img').hidden = !file || isVideo;
  $('#media-clear').hidden = !file;
  if (isVideo) $('#media-video').src = state.fileUrl; else $('#media-video').removeAttribute('src');
  if (file && !isVideo) $('#media-img').src = state.fileUrl;
  resetCover(isVideo);
}

/* Cover: a frame of the video, or a picture from the gallery */
function resetCover(isVideo) {
  if (state.cover.url) URL.revokeObjectURL(state.cover.url);
  state.cover = { mode: 'frame', ms: 0, touched: false, file: null, url: null };
  $('#cover-box').hidden = !isVideo;
  $('#cover-input').value = '';
  $('#cover-pick-label').textContent = 'בחירת תמונה';
  showCoverMode('frame');
  const v = $('#cover-video');
  if (!isVideo) { v.removeAttribute('src'); return; }
  v.src = state.fileUrl;
  v.onloadedmetadata = () => {
    $('#cover-range').max = Math.max(1, Math.floor(v.duration * 1000) - 50);
    $('#cover-range').value = 0;
    // iOS shows no frame until the video has been started once
    v.play().then(() => { v.pause(); seekCover(0); }).catch(() => seekCover(0));
  };
}
function seekCover(ms) {
  const v = $('#cover-video');
  v.currentTime = Math.max(0.05, ms / 1000);
  const sec = Math.floor(ms / 1000);
  $('#cover-time').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}
function showCoverMode(mode) {
  state.cover.mode = mode;
  $$('#cover-seg button').forEach((b) => b.classList.toggle('on', b.dataset.cover === mode));
  $('#cover-frame').hidden = mode !== 'frame';
  $('#cover-image').hidden = mode !== 'image';
  const useImg = mode === 'image' && state.cover.url;
  $('#cover-video').hidden = !!useImg;
  $('#cover-img').hidden = !useImg;
  if (useImg) $('#cover-img').src = state.cover.url;
}
// What the post should say about the cover, once the picture (if any) is uploaded
function coverChoice(coverUrl) {
  if (state.cover.mode === 'image' && coverUrl) return { url: coverUrl };
  if (state.cover.mode === 'frame' && state.cover.touched) return { ms: Math.round(state.cover.ms) };
  return null;
}

function buildPost(media, coverUrl) {
  const cover = media?.type === 'video' ? coverChoice(coverUrl) : null;
  const content = $('#caption').value.trim();
  const platforms = [...state.selected].map(accById).filter(Boolean).map((a) => {
    const id = a.id, o = {};
    const dest = { platform: a.platform, accountId: id };
    if (a.platform === 'instagram') {
      if (optVal(`o-${id}-trial`)) o.trialParams = { graduationStrategy: optVal(`o-${id}-grad`) || 'SS_PERFORMANCE' };
      if (optVal(`o-${id}-fc`)) o.firstComment = optVal(`o-${id}-fc`);
      if (cover?.url) o.thumbnailUrl = cover.url;
      else if (cover) o.thumbOffset = cover.ms;
    }
    if (a.platform === 'tiktok') {
      o.privacyLevel = optVal(`o-${id}-privacy`) || 'PUBLIC_TO_EVERYONE';
      o.allowComment = !!optVal(`o-${id}-comment`);
      o.allowDuet = !!optVal(`o-${id}-duet`);
      o.allowStitch = !!optVal(`o-${id}-duet`);
      o.videoMadeWithAi = !!optVal(`o-${id}-ai`);
      o.contentPreviewConfirmed = true;
      o.expressConsentGiven = true;
      o.commercialContentType = 'none';
      if (cover?.url) o.thumbnailUrl = cover.url;
      else if (cover) o.videoCoverTimestampMs = cover.ms;
    }
    if (a.platform === 'youtube') {
      const t = optVal(`o-${id}-title`) || (content.split('\n')[0] || 'סרטון חדש').slice(0, 100);
      o.title = t; o.visibility = optVal(`o-${id}-vis`) || 'public';
    }
    if (a.platform === 'facebook' && media?.type === 'video' && optVal(`o-${id}-reel`)) o.contentType = 'reel';
    if (Object.keys(o).length) dest.platformOptions = o;
    if (optVal(`o-${id}-custom`) && optVal(`o-${id}-cc`)) dest.customContent = optVal(`o-${id}-cc`);
    return dest;
  });
  const body = { content, platforms, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone };
  if (media) body.mediaItems = [{ type: media.type, url: media.url }];
  if (state.when === 'now') body.publishNow = true;
  else if (state.when === 'schedule') body.scheduledFor = isoZ(new Date($('#when-input').value));
  else body.isDraft = true;
  return body;
}

function validateCompose() {
  const chosen = [...state.selected].map(accById).filter(Boolean);
  if (!chosen.length) return 'בחרו לפחות רשת אחת.';
  const caption = $('#caption').value.trim();
  if (!state.file && !caption) return 'צריך סרטון, תמונה או כיתוב.';
  const needsMedia = chosen.filter((a) => ['instagram', 'tiktok', 'youtube'].includes(a.platform));
  if (!state.file && needsMedia.length) return `${needsMedia.map((a) => pinfo(a.platform).name).join(', ')} דורשים סרטון או תמונה.`;
  if (state.file && !guessType(state.file).startsWith('video') && chosen.some((a) => a.platform === 'youtube')) return 'ליוטיוב אפשר להעלות רק סרטון.';
  const tt = chosen.find((a) => a.platform === 'tiktok');
  if (tt && !optVal(`o-${tt.id}-consent`)) return 'בטיקטוק צריך לסמן את האישור על הנחיות הקהילה.';
  if (state.when === 'schedule') {
    const v = $('#when-input').value;
    if (!v) return 'בחרו תאריך ושעה לתזמון.';
    if (new Date(v) < new Date(Date.now() + 60e3)) return 'זמן התזמון צריך להיות בעתיד.';
  }
  return null;
}

/* Progress sheet */
function sheetOpen(title, steps) {
  $('#sheet-title').textContent = title;
  $('#steps').innerHTML = steps.map((s, i) => `<li data-i="${i}">${esc(s)}</li>`).join('');
  $('#bar-fill').style.width = '0%';
  $('.sheet .bar').hidden = false; // the connect and detail sheets hide it
  $('#sheet-result').innerHTML = '';
  $('#sheet-close').hidden = true;
  $('#sheet').hidden = false;
}
function sheetStep(i, cls) {
  $$('#steps li').forEach((li) => {
    const n = +li.dataset.i;
    if (n < i) li.className = 'done';
    else if (n === i) li.className = cls || 'doing';
  });
}
const sheetBar = (f) => ($('#bar-fill').style.width = Math.round(f * 100) + '%');

async function submitPost() {
  const err = validateCompose();
  $('#compose-error').hidden = !err;
  if (err) { $('#compose-error').textContent = err; return; }
  $('#submit').disabled = true;

  const steps = [];
  if (state.file) steps.push('מעלה את הקובץ', 'מאשר את הקובץ');
  steps.push(state.when === 'now' ? 'שולח לרשתות' : state.when === 'schedule' ? 'מתזמן' : 'שומר טיוטה');
  if (state.when === 'now') steps.push('מחכה שהרשתות יאשרו');
  sheetOpen(state.when === 'now' ? 'מפרסם...' : 'שומר...', steps);

  let s = 0;
  try {
    let media = null;
    if (state.file) {
      sheetStep(s);
      media = await uploadMedia(state.file, (f) => { sheetBar(f * 0.85); $('#steps li[data-i="0"]').textContent = `מעלה את הקובץ ${Math.round(f * 100)}%`; if (f >= 1) sheetStep(1); });
      s = 2;
    }
    let coverUrl = null;
    if (media?.type === 'video' && state.cover.mode === 'image' && state.cover.file) {
      $('#steps li[data-i="1"]').textContent = 'מעלה את הקאבר';
      coverUrl = (await uploadMedia(state.cover.file, () => {})).url;
    }
    sheetStep(s); sheetBar(0.9);
    const post = await api('/posts', { method: 'POST', idem: true, body: buildPost(media, coverUrl) });
    s++;
    let final = post;
    if (state.when === 'now') {
      sheetStep(s);
      final = await waitForPublish(post);
    }
    sheetStep(steps.length); sheetBar(1);
    showResult(final);
    resetCompose();
  } catch (e) {
    sheetStep(s, 'fail');
    $('#sheet-title').textContent = 'הפרסום לא הצליח';
    $('#sheet-result').innerHTML = `<p class="error">${esc(friendlyError(e))}</p>`;
    $('#sheet-close').hidden = false;
  } finally {
    $('#submit').disabled = false;
  }
}

async function waitForPublish(post) {
  const deadline = Date.now() + 4 * 60e3;
  while (Date.now() < deadline) {
    await sleep(3000);
    try {
      const job = await api(`/jobs/job_post_${post.id}`);
      if (job?.progress?.total) sheetBar(0.9 + 0.1 * (job.progress.done / job.progress.total));
      if (job.status === 'succeeded' || job.status === 'failed') break;
    } catch {
      const p = await api(`/posts/${post.id}`);
      if (!['publishing', 'scheduled'].includes(p.status)) return p;
    }
  }
  return api(`/posts/${post.id}`);
}

function showResult(p) {
  const okCount = (p.platforms || []).filter((x) => ['published', 'scheduled'].includes(x.status)).length;
  const titles = { published: 'עלה לכל הרשתות', scheduled: 'מתוזמן', draft: 'נשמר כטיוטה', partial: 'עלה חלקית', failed: 'הפרסום נכשל', publishing: 'עדיין מתפרסם...' };
  $('#sheet-title').textContent = titles[p.status] || 'בוצע';
  $('#sheet-result').innerHTML = (p.platforms || []).map((x) => `
    <div class="result-row">${badge(x.platform)}<span>${esc(pinfo(x.platform).name)}</span>${statusPill(x.status)}
      ${x.platformPostUrl ? `<a href="${esc(x.platformPostUrl)}" target="_blank" rel="noopener">לפוסט ↗</a>` : ''}</div>
    ${x.error ? `<p class="error">${esc(typeof x.error === 'string' ? x.error : x.error.message || '')}</p>` : ''}`).join('')
    + (p.status === 'publishing' ? '<p class="muted small">הרשתות עוד מעבדות את הסרטון. אפשר לסגור, והסטטוס יתעדכן ביומן.</p>' : '')
    + (p.status === 'scheduled' && p.scheduledFor ? `<p class="muted">יתפרסם ב-${esc(fmtDay(p.scheduledFor))} בשעה ${esc(fmtTime(p.scheduledFor))}</p>` : '');
  $('#sheet-close').hidden = false;
  if (okCount) state.accountsDirty = true;
}

function resetCompose() {
  setMedia(null);
  $('#media-input').value = '';
  $('#caption').value = ''; $('#cap-count').textContent = '0';
  state.selected.clear();
  $('#platform-options').innerHTML = '';
  $$('#compose-accounts .acc-opt').forEach((b) => b.classList.remove('on'));
}

/* ---------- Calendar ---------- */
const HEB_MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];

async function renderCalendar() {
  const m = state.calMonth;
  $('#cal-title').textContent = `${HEB_MONTHS[m.getMonth()]} ${m.getFullYear()}`;
  drawGrid();
  $('#cal-day-list').innerHTML = '<div class="skeleton"></div>';
  try {
    const from = new Date(m.getFullYear(), m.getMonth(), 1);
    const to = new Date(m.getFullYear(), m.getMonth() + 1, 1);
    state.calPosts = await listAll('/posts', scoped({ fromDate: isoZ(from), toDate: isoZ(to), limit: 100, sort: 'scheduled-asc' }), 5);
  } catch (e) {
    state.calPosts = [];
    $('#cal-day-list').innerHTML = `<div class="empty">${esc(friendlyError(e))}</div>`;
    return;
  }
  drawGrid();
  drawDay();
}

function postsByDay() {
  const map = {};
  state.calPosts.forEach((p) => { const w = postWhen(p); if (!w) return; const k = ymd(new Date(w)); (map[k] = map[k] || []).push(p); });
  return map;
}

function drawGrid() {
  const m = state.calMonth, map = postsByDay();
  const start = new Date(m.getFullYear(), m.getMonth(), 1 - m.getDay());
  const today = ymd(new Date());
  let html = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    if (i >= 35 && d.getMonth() !== m.getMonth()) break;
    const k = ymd(d);
    const plats = [...new Set((map[k] || []).flatMap((p) => (p.platforms || []).map((x) => x.platform)))].slice(0, 6);
    html += `<button class="day${d.getMonth() !== m.getMonth() ? ' out' : ''}${k === today ? ' today' : ''}${k === state.calSelected ? ' sel' : ''}" data-k="${k}">
      ${d.getDate()}<span class="dots">${plats.map((p) => `<i style="background:${pinfo(p).color};color:${pinfo(p).color}"></i>`).join('')}</span></button>`;
  }
  $('#cal-grid').innerHTML = html;
  $$('#cal-grid .day').forEach((b) => b.addEventListener('click', () => { state.calSelected = b.dataset.k; drawGrid(); drawDay(); }));
}

function drawDay() {
  const k = state.calSelected;
  const [y, mo, d] = k.split('-').map(Number);
  $('#cal-day-title').textContent = new Date(y, mo - 1, d).toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
  const list = (postsByDay()[k] || []).sort((a, b) => new Date(postWhen(a)) - new Date(postWhen(b)));
  const el = $('#cal-day-list');
  el.innerHTML = list.length ? list.map(postCard).join('') : '<div class="empty">אין פוסטים ביום הזה</div>';
  bindPostActions(el, renderCalendar);
}

/* ---------- Stats ---------- */
// One publication can come back twice: as the post sent through Zernio and as the copy Zernio
// synced from the platform. Count it once, keeping the row with the most data.
function dedupeMetricRows(rows) {
  const best = new Map();
  const score = (r) => Object.values(r.metrics || {}).reduce((s, v) => s + (v || 0), 0) + (r.postId ? 0.5 : 0) + (r.post ? 0.25 : 0);
  rows.forEach((r, i) => {
    const id = r.platformPostId || r.platformPostUrl || r.externalPostId || r.postId || `row${i}`;
    const key = `${r.platform}|${r.accountId}|${id}`;
    const prev = best.get(key);
    if (!prev) best.set(key, r);
    else if (score(r) > score(prev)) best.set(key, { ...r, post: r.post || prev.post });
    else if (!prev.post && r.post) prev.post = r.post;
  });
  return [...best.values()];
}

// How long ago, in words: "לפני 3 שעות"
function ago(iso) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
  if (m < 1) return 'עכשיו';
  if (m < 60) return m === 1 ? 'לפני דקה' : `לפני ${m} דקות`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? 'לפני שעה' : h === 2 ? 'לפני שעתיים' : `לפני ${h} שעות`;
  const d = Math.round(h / 24);
  return d === 1 ? 'אתמול' : d === 2 ? 'לפני יומיים' : `לפני ${d} ימים`;
}

// Zernio keeps a copy of each post's numbers and refreshes it from the platform every so often.
// A list read asks for a fresh copy of accounts whose numbers are over 90 minutes old
// (meta.syncRequestedAccountIds); the new numbers arrive within minutes, so the screen reads again by itself.
async function renderStats(opts = {}) {
  const body = $('#stats-body');
  clearTimeout(state.statsTimer);
  if (!opts.quiet) { state.statsTries = 0; body.innerHTML = '<div class="skeleton" style="margin-top:16px"></div><div class="skeleton" style="margin-top:10px"></div>'; }
  const to = new Date(), from = new Date(Date.now() - (state.statsDays - 1) * 864e5);
  let rows;
  try {
    rows = await listAll('/metrics/posts', scoped({
      fromDate: ymd(from), toDate: ymd(to), include: 'post', limit: 100, sort: 'views-desc',
    }), 3);
  } catch (e) {
    body.innerHTML = e.status === 403 || e.code === 'feature_not_available'
      ? '<div class="note">Zernio לא מחזירה כרגע נתונים לחשבון הזה. בדקו בלוח הבקרה של Zernio שהחשבונות מחוברים ופעילים.</div>'
      : `<div class="empty" style="margin-top:16px">${esc(friendlyError(e))}</div>`;
    return;
  }
  const meta = rows.meta || {};
  rows = dedupeMetricRows(rows);
  // meta.stale: Zernio answered from a saved copy because its analytics store was busy
  const syncing = ((meta.syncRequestedAccountIds || []).length > 0 || meta.stale) && state.statsTries < 4;
  if (syncing) {
    state.statsTries++;
    state.statsTimer = setTimeout(() => { if (!$('#screen-stats').hidden) renderStats({ quiet: true }); }, 60000);
  }
  const synced = rows.map((r) => r.lastSyncedAt).filter(Boolean).sort().pop();
  const fresh = `<div class="stats-fresh">
      <span>${syncing ? '<i class="dot-pulse"></i>Zernio מושכת עכשיו מספרים חדשים. המסך יתעדכן לבד תוך כמה דקות.'
        : synced ? `המספרים עודכנו ${ago(synced)}` : ''}</span>
      <button id="stats-refresh" class="link small">רענון</button>
    </div>`;
  const sum = (k) => rows.reduce((s, r) => s + (r.metrics?.[k] || 0), 0);
  const views = sum('views') || sum('impressions');
  const byPlat = {};
  rows.forEach((r) => (byPlat[r.platform] = (byPlat[r.platform] || 0) + (r.metrics?.views || r.metrics?.impressions || 0)));
  const platRows = Object.entries(byPlat).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...platRows.map((x) => x[1]));
  const top = rows.filter((r) => r.metrics?.views || r.metrics?.impressions).slice(0, 5);

  body.innerHTML = `${fresh}
    <div class="stat-tiles">
      <div class="tile"><div class="tile-num">${fmtNum(views)}</div><div class="tile-label">צפיות</div></div>
      <div class="tile"><div class="tile-num">${fmtNum(sum('likes'))}</div><div class="tile-label">לייקים</div></div>
      <div class="tile"><div class="tile-num">${fmtNum(sum('comments'))}</div><div class="tile-label">תגובות</div></div>
      <div class="tile"><div class="tile-num">${fmtNum(sum('shares') + sum('saves'))}</div><div class="tile-label">שיתופים</div></div>
    </div>
    <h3 class="section-title">צפיות לפי רשת</h3>
    ${platRows.length ? `<div class="bars" role="table" aria-label="צפיות לפי רשת">
      ${platRows.map(([p, v]) => `<div class="bar-row" role="row">
        <span class="bar-label" role="cell">${badge(p, true)}${esc(pinfo(p).name)}</span>
        <span class="bar-track" role="cell" title="${esc(pinfo(p).name)}: ${v.toLocaleString('he-IL')} צפיות">
          <span class="bar-fillx" style="display:block;width:${Math.max(2, (v / max) * 78)}%"></span>
          <span class="bar-val" style="inset-inline-start:${Math.max(2, (v / max) * 78)}%">${fmtNum(v)}</span>
        </span></div>`).join('')}
    </div>` : '<div class="empty">אין עדיין נתונים לתקופה הזו</div>'}
    <h3 class="section-title">הסרטונים החזקים</h3>
    <div class="post-list">${top.length ? top.map((r, ti) => {
      const t = r.post?.thumbnailUrl || r.post?.mediaItems?.[0]?.thumbnail;
      return `<div class="post top-post">
        <div class="thumb" ${t ? `style="background-image:url('${esc(t)}')"` : ''}>${t ? '' : ICON.film}</div>
        <div class="post-body">
          <div class="post-top"><span class="plat-status">${badge(r.platform, true)}${esc(pinfo(r.platform).name)}</span>
            ${r.platformPostUrl ? `<a class="link small" href="${esc(r.platformPostUrl)}" target="_blank" rel="noopener">צפייה ↗</a>` : ''}</div>
          <div class="post-text">${esc(r.post?.content || '')}</div>
          <div class="metric-line"><span>${ICON.eye}<span class="num">${fmtNum(r.metrics.views ?? r.metrics.impressions)}</span></span><span>${ICON.heart}<span class="num">${fmtNum(r.metrics.likes)}</span></span><span>${ICON.chat}<span class="num">${fmtNum(r.metrics.comments)}</span></span></div>
          <div class="synced-at">${r.syncError ? `<span class="error">העדכון מהרשת נכשל</span> · ` : r.lastSyncedAt ? `עודכן ${ago(r.lastSyncedAt)} · ` : ''}<button class="link small" data-detail="${ti}">פרטים</button></div>
        </div></div>`;
    }).join('') : '<div class="empty">אין עדיין נתונים</div>'}</div>`;
  $('#stats-refresh').addEventListener('click', () => renderStats());
  $$('[data-detail]').forEach((b) => b.addEventListener('click', () => showMetricDetail(top[+b.dataset.detail])));
}

// Everything Zernio holds for one publication: each number, when it was read, and the readings over time.
// It shows whether Zernio's copy is behind the platform, and by how much.
const METRIC_NAMES = {
  views: 'צפיות', replays: 'צפיות חוזרות', reach: 'חשבונות שנחשפו', impressions: 'חשיפות', likes: 'לייקים',
  comments: 'תגובות', shares: 'שיתופים', saves: 'שמירות', sends: 'שליחות', follows: 'עוקבים חדשים',
  profileViews: 'כניסות לפרופיל', averageWatchTime: 'זמן צפייה ממוצע (שנ׳)', totalWatchTime: 'זמן צפייה כולל (שנ׳)',
  completionRate: 'צפייה עד הסוף', skipRate: 'דילוגים', engagement: 'מעורבות', engagementRate: 'אחוז מעורבות',
  viewsIncludingPaid: 'צפיות כולל ממומן', clicks: 'קליקים', reposts: 'פרסומים מחדש', websiteClicks: 'קליקים לאתר',
};
const PCT_METRICS = ['engagementRate', 'completionRate', 'skipRate'];
const fmtFull = (iso) => new Date(iso).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
const fmtMetric = (k, v) => (PCT_METRICS.includes(k) ? Math.round(v <= 1 ? v * 100 : v) + '%' : (+v).toLocaleString('he-IL'));

async function showMetricDetail(r) {
  if (!r) return;
  const m = r.metrics || {};
  const statusText = { synced: 'מסונכרן', pending: 'ממתין לסנכרון ראשון', unavailable: 'לא זמין' }[r.syncStatus] || r.syncStatus || '–';
  const cells = Object.entries(m).filter(([, v]) => v != null)
    .map(([k, v]) => `<div><span>${esc(METRIC_NAMES[k] || k)}</span><b class="num">${fmtMetric(k, v)}</b></div>`).join('');
  $('#sheet-title').textContent = 'מה Zernio יודעת על הסרטון';
  $('#steps').innerHTML = '';
  $('.sheet .bar').hidden = true;
  $('#sheet-result').innerHTML = `
    <div class="detail-grid">${cells || '<div><span>אין עדיין מספרים</span></div>'}</div>
    <div class="detail-meta">
      <div>מצב: <b>${esc(statusText)}</b></div>
      <div>עודכן לאחרונה: <b>${r.lastSyncedAt ? `${fmtFull(r.lastSyncedAt)} (${ago(r.lastSyncedAt)})` : 'אף פעם'}</b></div>
      ${r.publishedAt ? `<div>פורסם: <b>${fmtFull(r.publishedAt)}</b></div>` : ''}
      ${r.syncError ? `<div class="error">שגיאה מהרשת: ${esc(r.syncError.message || r.syncError.code || '')}</div>` : ''}
    </div>
    <h4 class="detail-h">הקריאות האחרונות של Zernio</h4>
    <div id="detail-samples" class="muted small">טוען...</div>`;
  $('#sheet-close').textContent = 'סגירה';
  $('#sheet-close').hidden = false;
  $('#sheet').hidden = false;
  const id = r.postId || r.externalPostId;
  const box = $('#detail-samples');
  if (!id || state.demo) { box.textContent = 'אין היסטוריה להצגה'; return; }
  try {
    const res = await api('/metrics/posts', { query: { postId: id, include: 'samples' } });
    const row = (res.data || []).find((x) => x.platform === r.platform) || (res.data || [])[0];
    const samples = (row?.samples || []).slice(-6).reverse();
    box.innerHTML = samples.length
      ? `<div class="samples">${samples.map((x) => `<div><span>${fmtFull(x.syncedAt)}</span><span>${ICON.eye}<b class="num">${(x.views ?? 0).toLocaleString('he-IL')}</b></span><span>${ICON.heart}<b class="num">${(x.likes ?? 0).toLocaleString('he-IL')}</b></span></div>`).join('')}</div>`
      : 'Zernio עוד לא שמרה קריאות לסרטון הזה';
  } catch (e) { box.textContent = friendlyError(e); }
}

/* ---------- Settings ---------- */
const CONNECTABLE = ['instagram', 'tiktok', 'youtube', 'facebook', 'linkedin', 'twitter', 'threads', 'pinterest', 'bluesky'];

async function renderSettings() {
  $('#key-status').textContent = state.demo ? 'מצב הדגמה' : 'מחובר ✓';
  const el = $('#settings-accounts');
  el.innerHTML = '<div class="list-item muted">טוען...</div>';
  try {
    await loadAccounts();
    el.innerHTML = state.accounts.length ? state.accounts.map((a) => `
      <div class="list-item">${avatar(a)}${badge(a.platform, true)}
        <span><b>${esc(a.displayName || a.username)}</b><br><small class="muted" dir="ltr">@${esc(a.username || '')}</small></span>
        <span class="acc-actions">
          ${a.platformStatus && a.platformStatus !== 'active' ? '<span class="pill bad">דורש חיבור מחדש</span>' : '<span class="pill good">פעיל</span>'}
          <button class="btn danger sm" data-disconnect="${esc(a.id)}">ניתוק</button>
        </span>
      </div>`).join('') : '<div class="list-item muted">אין חשבונות מחוברים עדיין</div>';
    el.querySelectorAll('[data-disconnect]').forEach((b) => b.addEventListener('click', () => disconnectAccount(b.dataset.disconnect)));
  } catch (e) { el.innerHTML = `<div class="list-item error">${esc(friendlyError(e))}</div>`; }

  renderProfiles();
  $('#connect-grid').innerHTML = CONNECTABLE.map((p) => `<button data-p="${p}">${badge(p)}<span>${esc(pinfo(p).name)}</span></button>`).join('');
  $$('#connect-grid button').forEach((b) => b.addEventListener('click', () => connectPlatform(b.dataset.p)));
}

// Zernio groups accounts into profiles. When there are several (one per brand, say),
// each app can be tied to one, so it shows and posts only to that brand's accounts.
async function renderProfiles() {
  const sec = $('#profile-section'), list = $('#profile-list');
  if (state.demo) { sec.hidden = true; return; }
  let profiles = [];
  try { profiles = await listAll('/profiles', { limit: 50 }, 2); } catch { sec.hidden = true; return; }
  sec.hidden = profiles.length < 2 && !state.profileId;
  const opts = [{ id: '', name: 'כל הפרופילים' }, ...profiles];
  list.innerHTML = opts.map((p) => `<button class="list-item prof${p.id === state.profileId ? ' on' : ''}" data-id="${esc(p.id)}">
      <span>${esc(p.name)}</span><span class="radio"></span></button>`).join('');
  list.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    state.profileId = b.dataset.id;
    state.profileId ? localStorage.setItem(PROFILE_STORE, state.profileId) : localStorage.removeItem(PROFILE_STORE);
    state.accounts = []; state.selected.clear();
    toast(state.profileId ? 'האפליקציה מחוברת עכשיו לפרופיל הזה' : 'מוצגים כל הפרופילים');
    renderSettings();
  }));
}

// Disconnecting stops Zernio's charge for the account. Zernio keeps it for about an hour,
// so reconnecting within that window restores it with its scheduled posts.
async function disconnectAccount(id) {
  const a = accById(id);
  const label = a ? `${pinfo(a.platform).name} (${a.displayName || a.username})` : 'החשבון';
  if (!confirm(`לנתק את ${label}?\n\nהחיוב עליו ב-Zernio ייפסק, ופוסטים מתוזמנים אליו לא יתפרסמו. אפשר לחבר אותו שוב בכל זמן.`)) return;
  try {
    await api(`/accounts/${id}`, { method: 'DELETE', idem: true });
    state.selected.delete(id);
    state.accounts = [];
    toast('החשבון נותק', 3200);
    renderSettings();
  } catch (e) { toast(friendlyError(e), 4500); }
}

// Connecting runs in three steps: Zernio's login page, then, for Facebook Pages and the like,
// a choice of which page to connect, made here, then the account appears in /accounts.
// The connection id is kept on the device so the app can finish the job when the login sends it back.
const CONN_STORE = `${BRAND.id}_pending_conn`;

async function connectPlatform(platform) {
  if (state.demo) { toast('במצב הדגמה אי אפשר לחבר חשבון'); return; }
  try {
    toast('פותח את החיבור...');
    let profile = state.profileId ? { id: state.profileId } : null;
    if (!profile) {
      const profiles = (await api('/profiles', { query: { limit: 50 } })).data || [];
      profile = profiles.find((p) => p.isDefault) || profiles[0];
    }
    if (!profile) profile = await api('/profiles', { method: 'POST', idem: true, body: { name: BRAND.name } });
    // Back to this page with no hash: Zernio adds its own query to the address
    const redirectUrl = location.origin + location.pathname;
    const c = await api('/connections', { method: 'POST', body: { platform, profileId: profile.id, redirectUrl } });
    if (c.id) localStorage.setItem(CONN_STORE, JSON.stringify({ id: c.id, platform, at: Date.now() }));
    if (c.authUrl) { location.href = c.authUrl; return; }
    await finishConnection(true);
  } catch (e) { toast(friendlyError(e), 4500); }
}

let connChecking = false;
async function finishConnection(force = false) {
  if (state.demo || !state.key || connChecking) return;
  let pending;
  try { pending = JSON.parse(localStorage.getItem(CONN_STORE) || 'null'); } catch { pending = null; }
  if (!pending?.id) return;
  if (Date.now() - pending.at > 45 * 60e3) { localStorage.removeItem(CONN_STORE); return; }
  connChecking = true;
  try {
    let c = await api(`/connections/${pending.id}`);
    // The login may still be finishing when the page comes back
    for (let i = 0; i < 4 && c.status === 'awaiting_authorization' && force; i++) { await sleep(1500); c = await api(`/connections/${pending.id}`); }
    const name = pinfo(c.platform || pending.platform).name;
    if (c.status === 'awaiting_selection') { showConnectPicker(c); return; }
    if (c.status === 'awaiting_authorization') { if (force) toast(`החיבור ל${name} עוד לא הושלם. אשרו את ההרשאות ונסו שוב.`, 4500); return; }
    localStorage.removeItem(CONN_STORE);
    if (c.status === 'connected') { toast(`${name} חובר ✓`, 3200); state.accounts = []; if (!$('#screen-settings').hidden) renderSettings(); }
    else if (c.status === 'failed') toast(c.error?.message ? `החיבור נכשל: ${c.error.message}` : 'החיבור נכשל. נסו שוב.', 5000);
    else if (c.status === 'expired') toast('עבר יותר מדי זמן מאז שהתחלתם את החיבור. נסו שוב.', 4500);
  } catch (e) {
    if (e.status === 404) localStorage.removeItem(CONN_STORE);
    else if (force) toast(friendlyError(e), 4500);
  } finally { connChecking = false; }
}

function showConnectPicker(c) {
  const name = pinfo(c.platform).name;
  const opts = c.options || [];
  const chosen = new Set(opts.length === 1 ? [opts[0].id] : []);
  const kind = { page: 'עמוד', organization: 'ארגון', board: 'לוח', location: 'מיקום', channel: 'ערוץ', profile: 'פרופיל' };
  $('#sheet-title').textContent = c.platform === 'facebook' ? 'איזה עמוד פייסבוק לחבר?' : `מה לחבר ב${name}?`;
  $('#steps').innerHTML = '';
  $('.sheet .bar').hidden = true;
  $('#sheet-result').innerHTML = `
    <p class="muted conn-hint">${c.platform === 'facebook' ? 'הפרסום הולך לעמוד, לא לפרופיל האישי. בחרו את העמוד של המותג.' : 'בחרו למה לפרסם.'}</p>
    <div class="list conn-list">${opts.length ? opts.map((o) => `
      <button class="list-item prof${chosen.has(o.id) ? ' on' : ''}" data-id="${esc(o.id)}">
        ${badge(c.platform, true)}<span><b>${esc(o.name)}</b>${o.kind && kind[o.kind] ? `<br><small class="muted">${kind[o.kind]}</small>` : ''}</span><span class="radio"></span></button>`).join('')
      : '<div class="list-item muted">לא נמצאו עמודים. ודאו שאתם מנהלים עמוד פייסבוק ושנתתם לו הרשאה בחלון של פייסבוק.</div>'}</div>
    <button id="conn-go" class="btn primary block"${chosen.size ? '' : ' disabled'}>חיבור</button>`;
  $('#sheet-close').textContent = 'ביטול';
  $('#sheet-close').classList.replace('primary', 'ghost');
  $('#sheet-close').hidden = false;
  $('#sheet').hidden = false;
  const go2 = $('#conn-go');
  $$('.conn-list [data-id]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.id;
    chosen.has(id) ? chosen.delete(id) : chosen.add(id);
    b.classList.toggle('on', chosen.has(id));
    go2.disabled = !chosen.size;
  }));
  go2.addEventListener('click', async () => {
    go2.disabled = true; go2.textContent = 'מחבר...';
    try {
      const r = await api(`/connections/${c.id}/complete`, { method: 'POST', idem: true, body: { optionIds: [...chosen] } });
      if (r.status && r.status !== 'connected') throw new Error(r.error?.message || 'החיבור לא הושלם');
      localStorage.removeItem(CONN_STORE);
      closeConnectSheet();
      toast(`${name} חובר ✓`, 3200);
      state.accounts = [];
      go('settings');
    } catch (e) {
      go2.disabled = false; go2.textContent = 'חיבור';
      if (e.status === 404 || /expired/i.test(e.code || '')) { localStorage.removeItem(CONN_STORE); toast('החיבור פג תוקף. התחילו שוב מההגדרות.', 4500); closeConnectSheet(); }
      else toast(friendlyError(e), 4500);
    }
  });
}

function closeConnectSheet() {
  $('#sheet').hidden = true;
  $('.sheet .bar').hidden = false;
  $('#sheet-close').textContent = 'סגירה';
  $('#sheet-close').classList.replace('ghost', 'primary');
}

// Zernio sends the login back with ?connected=… or ?error=…; read it, then clean the address
function readConnectReturn() {
  const q = new URLSearchParams(location.search);
  if (!q.has('connected') && !q.has('error') && !q.has('accountId')) return false;
  const err = q.get('error_message') || q.get('error');
  history.replaceState(null, '', location.pathname + '#settings');
  if (err) { localStorage.removeItem(CONN_STORE); toast(`החיבור לא הושלם: ${err}`, 5000); }
  return true;
}

/* ---------- Auth ---------- */
async function saveKey() {
  const k = $('#key-input').value.trim();
  const err = $('#key-error');
  err.hidden = true;
  if (!/^sk_\S{20,}$/.test(k)) { err.textContent = 'המפתח צריך להתחיל ב-sk_'; err.hidden = false; return; }
  $('#key-save').disabled = true; $('#key-save').textContent = 'בודק...';
  state.key = k; state.demo = false;
  try {
    await api('/auth/verify');
    localStorage.setItem(KEY_STORE, k); localStorage.removeItem(DEMO_STORE);
    start();
  } catch (e) {
    state.key = '';
    err.textContent = e.status === 401 ? 'המפתח לא התקבל. בדקו שהעתקתם אותו במלואו.' : friendlyError(e);
    err.hidden = false;
  } finally {
    $('#key-save').disabled = false; $('#key-save').textContent = 'התחברות';
  }
}

function logout() {
  if (!confirm(state.demo ? 'לצאת ממצב ההדגמה?' : 'להתנתק? המפתח יימחק מהמכשיר.')) return;
  localStorage.removeItem(KEY_STORE); localStorage.removeItem(DEMO_STORE); localStorage.removeItem(PROFILE_STORE); localStorage.removeItem(CONN_STORE);
  Object.assign(state, { key: '', demo: false, profileId: '', accounts: [], tiktokPrivacy: {} });
  state.selected.clear();
  showApp(false);
}

function start() {
  showApp(true);
  state.accounts = [];
  const back = readConnectReturn();
  go(back || localStorage.getItem(CONN_STORE) ? 'settings' : location.hash.slice(1) || 'home');
  finishConnection(true);
}

/* ---------- Demo data ---------- */
let demoDb = null;
function demoSeed() {
  const accounts = [
    { id: 'a_ig', platform: 'instagram', username: 'my.brand', displayName: BRAND.demoName, status: 'connected', platformStatus: 'active' },
    { id: 'a_tt', platform: 'tiktok', username: 'my.brand', displayName: BRAND.demoName, status: 'connected', platformStatus: 'active' },
    { id: 'a_yt', platform: 'youtube', username: 'MyBrandTV', displayName: BRAND.demoName + ' TV', status: 'connected', platformStatus: 'active' },
    { id: 'a_fb', platform: 'facebook', username: 'mybrand', displayName: BRAND.demoName, status: 'connected', platformStatus: 'active' },
    { id: 'a_li', platform: 'linkedin', username: 'mybrand', displayName: BRAND.demoName, status: 'connected', platformStatus: 'active' },
  ];
  const captions = ['3 טיפים לעריכה מהירה בטלפון ✂️', 'מאחורי הקלעים של הצילום היום 🎥', 'הטעות שכולם עושים ברילס', 'שאלות ותשובות: איך מתחילים?', 'הכלי שחוסך לי שעה ביום', 'לפני ואחרי 🔥', 'איך לכתוב הוק שעוצר גלילה'];
  const posts = [];
  const now = new Date();
  for (let i = -12; i <= 12; i += 2) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 18 + (i % 3), 0);
    const plats = accounts.filter((_, j) => (i + j) % 3 !== 0 || j < 2);
    const past = d < now;
    const status = past ? (i === -4 ? 'partial' : 'published') : 'scheduled';
    posts.push({
      id: 'p' + i, content: captions[(i + 12) % captions.length], status, scheduledFor: d.toISOString(), createdAt: d.toISOString(),
      mediaItems: [{ type: 'video', url: '' }],
      platforms: plats.map((a, j) => ({
        platform: a.platform, accountId: a.id,
        status: status === 'partial' && j === 1 ? 'failed' : past ? 'published' : 'scheduled',
        publishedAt: past ? d.toISOString() : null,
        error: status === 'partial' && j === 1 ? { message: 'הסרטון ארוך מדי לרשת הזו' } : null,
      })),
    });
  }
  demoDb = { accounts, posts };
}

async function demoApi(path, { method, body, query = {} }) {
  if (!demoDb) demoSeed();
  await sleep(250);
  const page = (data, total) => ({ data, pagination: { hasMore: false, nextCursor: null, total: total ?? data.length } });
  if (path === '/profiles') return page([]);
  if (path === '/auth/verify') return { key: { permission: 'read-write' } };
  if (path === '/accounts') return page(demoDb.accounts);
  if (path.startsWith('/accounts/') && method === 'DELETE') { demoDb.accounts = demoDb.accounts.filter((a) => '/accounts/' + a.id !== path); return { status: 'queued' }; }
  if (path.endsWith('/publishing-limits')) return { platform: 'tiktok', privacyLevels: Object.keys(TT_LABELS).map((value) => ({ value })) };
  if (path === '/posts' && method === 'GET') {
    let l = demoDb.posts;
    if (query.status) l = l.filter((p) => p.status === query.status);
    if (query.fromDate) l = l.filter((p) => new Date(postWhen(p)) >= new Date(query.fromDate));
    if (query.toDate) l = l.filter((p) => new Date(postWhen(p)) < new Date(query.toDate));
    l = [...l].sort((a, b) => new Date(postWhen(a)) - new Date(postWhen(b)));
    const total = l.length;
    return page(query.limit ? l.slice(0, query.limit) : l, total);
  }
  if (path === '/posts' && method === 'POST') {
    const status = body.publishNow ? 'published' : body.scheduledFor ? 'scheduled' : 'draft';
    const p = {
      id: 'p' + Date.now(), content: body.content, status, scheduledFor: body.scheduledFor || new Date().toISOString(), createdAt: new Date().toISOString(),
      mediaItems: body.mediaItems || [],
      platforms: body.platforms.map((d) => ({ platform: d.platform, accountId: d.accountId, status, publishedAt: status === 'published' ? new Date().toISOString() : null, platformPostUrl: status === 'published' ? '#' : null })),
    };
    demoDb.posts.push(p);
    return p;
  }
  if (path.startsWith('/jobs/')) { await sleep(800); return { status: 'succeeded', progress: { done: 1, total: 1 } }; }
  const m = path.match(/^\/posts\/([^/]+)(\/retries)?$/);
  if (m) {
    const p = demoDb.posts.find((x) => x.id === m[1]);
    if (method === 'DELETE') { demoDb.posts = demoDb.posts.filter((x) => x.id !== m[1]); return null; }
    if (m[2]) { p.status = 'published'; p.platforms.forEach((x) => { x.status = 'published'; x.error = null; }); return p; }
    return p;
  }
  if (path === '/metrics/posts') {
    const pub = demoDb.posts.filter((p) => p.status !== 'scheduled');
    const seed = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
    const rows = pub.flatMap((p) => p.platforms.filter((x) => x.status === 'published').map((x) => {
      const h = seed(p.id + x.platform), base = { tiktok: 9000, instagram: 6000, youtube: 3500, facebook: 1800, linkedin: 900 }[x.platform] || 500;
      const views = Math.round(base * (0.4 + (h % 100) / 60));
      return { platform: x.platform, platformPostUrl: null, metrics: { views, likes: Math.round(views * 0.07), comments: Math.round(views * 0.006), shares: Math.round(views * 0.01), saves: Math.round(views * 0.008) }, post: { content: p.content } };
    }));
    return page(rows.sort((a, b) => b.metrics.views - a.metrics.views));
  }
  return {};
}

/* ---------- Wire up ---------- */
document.addEventListener('DOMContentLoaded', () => {
  $('#key-save').addEventListener('click', saveKey);
  $('#key-input').addEventListener('keydown', (e) => e.key === 'Enter' && saveKey());
  $('#demo-btn').addEventListener('click', () => { state.demo = true; localStorage.setItem(DEMO_STORE, '1'); start(); });
  $('#logout').addEventListener('click', logout);
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));

  $('#media-input').addEventListener('change', (e) => setMedia(e.target.files[0] || null));
  $('#media-clear').addEventListener('click', (e) => { e.preventDefault(); $('#media-input').click(); });
  $('#caption').addEventListener('input', (e) => ($('#cap-count').textContent = e.target.value.length));
  $$('#when-seg button').forEach((b) => b.addEventListener('click', () => {
    state.when = b.dataset.when;
    $$('#when-seg button').forEach((x) => x.classList.toggle('on', x === b));
    $('#when-field').hidden = state.when !== 'schedule';
    $('#submit').textContent = { now: 'פרסום', schedule: 'תזמון', draft: 'שמירת טיוטה' }[state.when];
    if (state.when === 'schedule' && !$('#when-input').value) {
      const d = new Date(Date.now() + 3600e3); d.setMinutes(0, 0, 0);
      $('#when-input').value = `${ymd(d)}T${String(d.getHours()).padStart(2, '0')}:00`;
    }
  }));
  $('#submit').addEventListener('click', submitPost);
  $('#cover-range').addEventListener('input', (e) => { state.cover.ms = +e.target.value; state.cover.touched = true; seekCover(state.cover.ms); });
  $$('#cover-seg button').forEach((b) => b.addEventListener('click', () => showCoverMode(b.dataset.cover)));
  $('#cover-input').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (state.cover.url) URL.revokeObjectURL(state.cover.url);
    state.cover.file = f; state.cover.url = URL.createObjectURL(f);
    $('#cover-pick-label').textContent = 'החלפת תמונה';
    showCoverMode('image');
  });
  $('#sheet-close').addEventListener('click', () => {
    if ($('#conn-go')) { localStorage.removeItem(CONN_STORE); closeConnectSheet(); $('#sheet-result').innerHTML = ''; return; }
    $('#sheet').hidden = true; if (!$('#screen-compose').hidden && !state.file) go('calendar'); });

  $('#cal-prev').addEventListener('click', () => { state.calMonth = new Date(state.calMonth.getFullYear(), state.calMonth.getMonth() - 1, 1); renderCalendar(); });
  $('#cal-next').addEventListener('click', () => { state.calMonth = new Date(state.calMonth.getFullYear(), state.calMonth.getMonth() + 1, 1); renderCalendar(); });
  $$('#range-seg button').forEach((b) => b.addEventListener('click', () => {
    state.statsDays = +b.dataset.days;
    $$('#range-seg button').forEach((x) => x.classList.toggle('on', x === b));
    renderStats();
  }));

  if (state.key || state.demo) start(); else showApp(false);
  // The login can come back in another window; check again when the app is in front
  document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#sheet').hidden) finishConnection(false); });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
});
