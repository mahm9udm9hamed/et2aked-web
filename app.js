/* Et2aked — اتأكد | client app (static, no backend required to open) */
'use strict';

/* ---------- tiny helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (p = 'id') => p + '-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const nowISO = () => new Date().toISOString();
const fmtDate = (iso) => { try { return new Date(iso).toLocaleDateString(STATE.lang === 'en' ? 'en-GB' : 'ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return iso; } };
const fmtDateTime = (iso) => { try { return new Date(iso).toLocaleString(STATE.lang === 'en' ? 'en-GB' : 'ar-EG', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return iso; } };
const L = (ar, en) => (STATE.lang === 'en' ? en : ar);

/* ---------- persistent state ---------- */
const KEY = 'et2aked.v1';
const DEFAULT_STATE = {
  lang: 'ar', theme: 'light', demoMode: true, previewAdmin: false,
  reports: [], audit: [], session: null, objections: []
};
let STATE = load();
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch (e) { return { ...DEFAULT_STATE }; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(STATE)); } catch (e) { console.warn('storage unavailable', e); } }

/* backend config: connecting Supabase is one URL + one anon key in data.js */
const BACKEND = (window.ETQ_CONFIG && window.ETQ_CONFIG.supabaseUrl && window.ETQ_CONFIG.supabaseAnonKey) ? {
  connected: true, url: window.ETQ_CONFIG.supabaseUrl, key: window.ETQ_CONFIG.supabaseAnonKey
} : { connected: false };

const AI_CONFIGURED = !!(window.ETQ_CONFIG && window.ETQ_CONFIG.aiEndpoint);
const INTAKE_CLOSED = !(window.ETQ_CONFIG && window.ETQ_CONFIG.intakeClosed === false);

/* ---------- audit trail ---------- */
function audit(action, target, detail) {
  STATE.audit.unshift({
    id: uid('aud'), at: nowISO(), actor: STATE.session ? STATE.session.handle : (STATE.previewAdmin ? 'preview-admin' : 'guest'),
    role: STATE.session ? 'user' : (STATE.previewAdmin ? 'admin-preview' : 'anonymous'),
    action, target: target || '', detail: detail || ''
  });
  save();
}

/* ---------- icons ---------- */
const ICON = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-3z"/><path d="M9 12.2l2.2 2.2 4-4.3"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c1.2-3.7 4-5.5 7.5-5.5s6.3 1.8 7.5 5.5"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="9" r="3.2"/><path d="M2.8 19c.9-3 3.1-4.6 6.2-4.6s5.3 1.6 6.2 4.6"/><path d="M16.5 6.4a3 3 0 010 5.6M18 19c-.3-1.6-.9-2.9-1.8-3.9 2.6.2 4.3 1.7 5 4"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V4"/><path d="M6 5h11l-2.2 3.6L17 12H6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s6.5-6.2 6.5-10.5A6.5 6.5 0 005.5 10.5C5.5 14.8 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.2"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4M12 17v.2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7"/><path d="M6.5 9.6V20h11V9.6"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 016.5 3H19v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M19 18v3H6.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-2.9 1.2 2 2 0 11-4 0 1.7 1.7 0 00-2.9-1.2l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.7 1.7 0 003.6 15a2 2 0 110-4 1.7 1.7 0 001.2-2.9l-.1-.1a2 2 0 112.8-2.8l.1.1A1.7 1.7 0 0010.5 4a2 2 0 114 0 1.7 1.7 0 002.9 1.2l.1-.1a2 2 0 112.8 2.8l-.1.1A1.7 1.7 0 0021.4 11a2 2 0 110 4z"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 16h10v5H7z"/></svg>'
};

/* ---------- normalisation ---------- */
function normalizeQuery(raw) {
  const q = String(raw || '').trim();
  if (!q) return { type: 'empty', value: '' };
  // Arabic-Indic digits -> Latin
  const latin = q.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
  const digits = latin.replace(/[^\d+]/g, '').replace(/^\+/, '');
  if (/^(0020|20|0)?1[0125]\d{8}$/.test(digits)) {
    let d = digits;
    if (d.startsWith('0020')) d = d.slice(4);
    else if (d.startsWith('20') && d.length > 10) d = d.slice(2);
    if (d.startsWith('0')) d = d.slice(1);
    if (/^1[0125]\d{8}$/.test(d)) return { type: 'phone', value: '0' + d, raw: q };
  }
  const urlLike = /^(https?:\/\/)?(www\.)?(facebook\.com|fb\.com|m\.facebook\.com|instagram\.com|tiktok\.com|wa\.me|api\.whatsapp\.com)\//i.exec(latin);
  if (urlLike) {
    const handle = extractHandle(latin);
    const platform = /facebook|fb\./i.test(latin) ? 'facebook' : /instagram/i.test(latin) ? 'instagram' : /tiktok/i.test(latin) ? 'tiktok' : 'whatsapp';
    return { type: platform, value: handle, raw: q };
  }
  const domainLike = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.exec(latin);
  if (domainLike) {
    const host = latin.replace(/^https?:\/\//i, '').split('/')[0].toLowerCase().replace(/^www\./, '');
    return { type: 'website', value: host, raw: q };
  }
  return { type: 'name', value: latin.replace(/\s+/g, ' ').trim(), raw: q };
}
function extractHandle(u) {
  let s = String(u).trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '');
  s = s.split(/[?#]/)[0].replace(/\/+$/, '');
  const parts = s.split('/').filter(Boolean);
  if (parts.length <= 1) return '';
  let h = parts[parts.length - 1];
  if (parts[0].includes('wa.me') || parts[0].includes('api.whatsapp')) h = parts[parts.length - 1];
  return h.replace(/^@/, '').toLowerCase();
}
function typeLabel(type) {
  return ({
    phone: L('رقم هاتف', 'Phone number'), facebook: L('صفحة فيسبوك', 'Facebook page'),
    instagram: L('حساب إنستجرام', 'Instagram account'), tiktok: L('حساب تيك توك', 'TikTok account'),
    website: L('موقع إلكتروني', 'Website'), name: L('اسم نشاط', 'Business name'), empty: L('فاضي', 'Empty')
  })[type] || type;
}

/* ---------- router ---------- */
const ROUTES = [
  { path: '/', view: viewHome, nav: true, label: () => L('الرئيسية', 'Home'), icon: 'home' },
  { path: '/search', view: viewSearch, nav: true, label: () => L('بحث', 'Search'), icon: 'search' },
  { path: '/report/new', view: viewReportNew, nav: true, label: () => L('بلاغ', 'Report'), icon: 'flag' },
  { path: '/dashboard', view: viewDashboard, nav: true, label: () => L('حسابي', 'Account'), icon: 'user' }
];
function parseHash() {
  const raw = (location.hash || '#/').replace(/^#/, '');
  const [path, qs] = raw.split('?');
  const params = new URLSearchParams(qs || '');
  return { path: path || '/', params };
}
function matchRoute(path) {
  const seg = path.split('/').filter(Boolean);
  if (seg.length === 0) return { name: '/', args: [] };
  const two = '/' + seg.slice(0, 2).join('/');
  if (['/report/new', '/report/track', '/business', '/risk', '/authorities', '/auth', '/admin', '/faq', '/privacy', '/terms', '/analyze', '/results'].includes(two)) return { name: two, args: seg.slice(2) };
  if (['/results'].includes('/' + seg[0])) return { name: '/' + seg[0], args: seg.slice(1) };
  const one = '/' + seg[0];
  if (['/search', '/results', '/business', '/risk', '/authorities', '/auth', '/dashboard', '/admin', '/faq', '/privacy', '/terms', '/analyze', '/report', '/incident'].includes(one)) return { name: one, args: seg.slice(1) };
  return { name: '/404', args: [] };
}
function render() {
  const { path, params } = parseHash();
  const r = matchRoute(path);
  const main = $('#main');
  let html = '';
  try {
    switch (r.name) {
      case '/': html = viewHome(params); break;
      case '/search': html = viewSearch(params); break;
      case '/results': html = viewResults(params); break;
      case '/business': html = viewBusiness(r.args[0], params); break;
      case '/risk': html = viewRisk(r.args[0], params); break;
      case '/report':
      case '/report/new': html = viewReportNew(params); break;
      case '/report/track': html = viewTrack(params); break;
      case '/authorities': html = viewAuthorities(params); break;
      case '/incident': html = viewIncidentForm(params); break;
      case '/analyze': html = viewAnalyze(params); break;
      case '/auth': html = viewAuth(params); break;
      case '/dashboard': html = viewDashboard(params); break;
      case '/admin': html = viewAdmin(params); break;
      case '/faq': html = viewFaq(params); break;
      case '/privacy': html = viewPrivacy(params); break;
      case '/terms': html = viewTerms(params); break;
      default: html = view404(params);
    }
  } catch (e) {
    console.error(e);
    html = `<div class="card"><h1>${L('حصل خطأ في العرض', 'Something went wrong rendering this page')}</h1><p class="muted">${esc(e.message)}</p></div>`;
  }
  main.innerHTML = html;
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  bindView(r);
  markNav(path);
  if (window.SB && SB.connected) hydrateServerViews(r, params);
}
function go(hash) { location.hash = hash; }

/* ---------- shell ---------- */
function applyPrefs() {
  document.documentElement.setAttribute('data-theme', STATE.theme);
  const html = document.documentElement;
  html.lang = STATE.lang;
  html.dir = STATE.lang === 'en' ? 'ltr' : 'rtl';
  document.body.dir = html.dir;
  $('#lang-btn').textContent = STATE.lang === 'en' ? 'ع' : 'EN';
  $('#brand-name').textContent = L('اتأكد', 'Et2aked');
  const banner = $('#demo-banner');
  if (!BACKEND.connected) {
    banner.hidden = false;
    banner.textContent = L(
      'نسخة تجريبية: لا خادم متصل — البلاغات تبقى على جهازك، والحسابات غير مفعّلة.',
      'Preview build: no backend — reports stay on this device, accounts inactive.');
  } else { banner.hidden = true; }
  $('#footer-note').textContent = L(
    `اتأكد — منصة فحص مؤشرات قبل الدفع. لا تصدر المنصة أحكامًا على أي شخص؛ كل بلاغ يُعرض باسم من قدّمه. آخر تحقق من بيانات الجهات الرسمية: ${ETQ_DATA.meta.verifiedOnAr}.`,
    `Et2aked — a pre-payment indicator check. The platform never rules on any person; every report is shown under the name of the person who filed it. Official contact data last verified: ${ETQ_DATA.meta.verifiedOnEn}.`);
  $('#footer-links').innerHTML = [
    ['#/faq', L('الأسئلة الشائعة', 'FAQ')], ['#/authorities', L('الجهات الرسمية', 'Official authorities')],
    ['#/report/track', L('متابعة بلاغ', 'Track a report')], ['#/privacy', L('الخصوصية', 'Privacy')],
    ['#/terms', L('الشروط', 'Terms')], ['#/admin', L('الإدارة', 'Admin')]
  ].map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('');
  $('#desktop-nav').innerHTML = ROUTES.concat([
    { path: '/authorities', label: () => L('الجهات الرسمية', 'Authorities') },
    { path: '/faq', label: () => L('الأسئلة', 'FAQ') }
  ]).map((r) => `<a href="#${r.path}">${esc(r.label())}</a>`).join('');
  $('#tabbar').innerHTML = ROUTES.map((r) => `<a href="#${r.path}" data-path="${r.path}">${ICON[r.icon]}<span>${esc(r.label())}</span></a>`).join('');
}
function markNav(path) {
  const base = '/' + (path.split('/').filter(Boolean)[0] || '');
  $$('#tabbar a').forEach((a) => {
    const p = a.getAttribute('data-path');
    const active = p === '/' ? path === '/' : (base === p || (p === '/report/new' && base === '/report'));
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

/* ---------- data access ---------- */
function allBusinesses() {
  const list = [];
  if (STATE.demoMode) list.push(...ETQ_DATA.demo.businesses.map((b) => ({ ...b, demo: true })));
  // local reports create/extend records so the interface reflects what this device holds
  STATE.reports.forEach((r) => {
    const existing = list.find((b) => (b.identifiers || []).some((i) => i.type === r.targetType && i.value === r.targetValue));
    const rep = {
      id: r.id, code: r.code, demo: false, local: true, reporterAr: r.reporter || L('مستخدم', 'User'), reporterEn: r.reporter || 'User',
      submittedAt: r.submittedAt.slice(0, 10), categoryAr: r.categoryAr, categoryEn: r.categoryEn,
      status: r.status === 'local_draft' ? 'local_draft' : r.status, summaryAr: r.description.slice(0, 160), summaryEn: r.description.slice(0, 160), evidenceCount: (r.evidence || []).length
    };
    if (existing) existing.reports = (existing.reports || []).concat([rep]);
    else list.push({
      id: 'local-' + r.id, demo: false, local: true, nameAr: r.targetName || r.targetValue, nameEn: r.targetName || r.targetValue,
      categoryAr: L('غير محدد', 'Not specified'), categoryEn: 'Not specified', locationAr: '', locationEn: '',
      identifiers: [{ type: r.targetType, value: r.targetValue, sourceAr: L('أُدخل مع بلاغ محلي', 'Entered with a local report'), sourceEn: 'Entered with a local report', sourceUrl: '', verified: false, checkedAt: r.submittedAt.slice(0, 10) }],
      reports: [rep], limitsAr: [L('بيانات محلية غير موثّقة ولم تُراجع.', 'Local, unverified and unreviewed.')], limitsEn: ['Local, unverified and unreviewed.']
    });
  });
  return list;
}
function getBusiness(id) { return allBusinesses().find((b) => b.id === id); }
function searchIndex(q) {
  const list = allBusinesses();
  const exact = [], possible = [];
  list.forEach((b) => {
    const ids = b.identifiers || [];
    const hit = ids.find((i) => i.type === q.type && String(i.value).toLowerCase() === String(q.value).toLowerCase());
    if (hit) { exact.push({ b, hit }); return; }
    if (q.type === 'name') {
      const n = (b.nameAr + ' ' + b.nameEn).toLowerCase();
      if (n.includes(q.value.toLowerCase())) possible.push({ b, hit: ids[0] });
    } else if (q.type === 'phone' && ids.some((i) => i.type === 'phone' && String(i.value).slice(-6) === q.value.slice(-6))) {
      possible.push({ b, hit: ids.find((i) => i.type === 'phone') });
    }
  });
  return { exact, possible };
}

/* ---------- risk engine (transparent rules, no invented score) ---------- */
const LEVELS = {
  ok: { ar: 'مؤشرات مطمئنة', en: 'Reassuring indicators', cls: 'ok' },
  caution: { ar: 'مؤشرات تستدعي الحذر', en: 'Caution indicators', cls: 'caution' },
  warn: { ar: 'مؤشرات خطر', en: 'Warning indicators', cls: 'warn' },
  unknown: { ar: 'معلومات غير كافية', en: 'Insufficient information', cls: 'unknown' }
};
function levelLabel(l) { return L(LEVELS[l].ar, LEVELS[l].en); }
function computeRisk(b) {
  const ids = b.identifiers || [];
  const verified = ids.filter((i) => i.verified);
  const reports = (b.reports || []).filter((r) => !/اعتراض|objection/i.test(r.categoryAr + r.categoryEn));
  const published = reports.filter((r) => r.status === 'published');
  const review = reports.filter((r) => r.status === 'under_review' || r.status === 'local_draft');
  const objections = (b.reports || []).filter((r) => /اعتراض|objection/i.test(r.categoryAr + r.categoryEn));
  const facts = [], analysis = [], limits = [];

  ids.forEach((i) => facts.push({
    ar: `${typeLabel(i.type)} <bdi>${i.value}</bdi> — ${i.sourceAr}`, en: `${typeLabel(i.type)} <bdi>${i.value}</bdi> — ${i.sourceEn}`,
    status: i.verified ? 'verified' : 'unverified', sourceUrl: i.sourceUrl, checkedAt: i.checkedAt
  }));
  published.forEach((r) => facts.push({
    ar: `بلاغ من مستخدم بتاريخ ${r.submittedAt}: ${r.categoryAr}`, en: `A user report dated ${r.submittedAt}: ${r.categoryEn}`,
    status: 'report', report: r
  }));
  objections.forEach((r) => facts.push({
    ar: `اعتراض مسجّل بتاريخ ${r.submittedAt}: ${r.summaryAr}`, en: `Objection recorded ${r.submittedAt}: ${r.summaryEn}`,
    status: 'objection'
  }));

  let level = 'unknown';
  if (ids.length === 0) {
    level = 'unknown';
    analysis.push({ ar: 'مفيش أي مُعرِّف منشور لهذا النشاط عندنا، فمفيش أساس نبني عليه أي مؤشر.', en: 'No published identifier exists for this business in our data, so there is nothing to base an indicator on.' });
  } else if (verified.length === 0) {
    level = 'unknown';
    analysis.push({ ar: 'البيانات الموجودة غير موثّقة: مفيش مصدر معلن يربط الرقم أو الحساب بنشاط حقيقي.', en: 'What exists is unverified: no published source ties the number or account to a real business.' });
  } else if (published.length > 0 && published.some((r) => /تسليم|دفع|deliver|paid|payment/i.test(r.categoryAr + r.categoryEn))) {
    level = 'warn';
    analysis.push({ ar: 'فيه بلاغ منشور من مستخدم عن الدفع وعدم التسليم، ومنسوب لصاحبه ومعه أدلته.', en: 'There is a published user report about payment and non-delivery, attributed to its author with evidence.' });
  } else if (published.length > 0) {
    level = 'caution';
    analysis.push({ ar: 'فيه بلاغ منشور من مستخدم، لكنه مش عن عدم تسليم بعد الدفع.', en: 'A user report is published, but it is not about non-delivery after payment.' });
  } else if (verified.length >= 2) {
    level = 'ok';
    analysis.push({ ar: 'أكثر من مُعرِّف متحقق منه بيربط نفس النشاط، ومفيش بلاغ منشور ضده.', en: 'More than one verified identifier ties to the same business, and no published report exists against it.' });
  } else {
    level = 'caution';
    analysis.push({ ar: 'مفيش غير مُعرِّف واحد متحقق منه، وده مش كفاية لصورة كاملة.', en: 'Only one verified identifier exists, which is not enough for a full picture.' });
  }
  if (published.length === 0) {
    analysis.push({ ar: 'غياب البلاغات مش شهادة سلامة: معناه إن محدش قدّم بلاغ عندنا، مش إن النشاط مضمون.', en: 'No reports is not a clean bill: it means nobody filed one with us, not that the business is guaranteed.' });
  }
  if (review.length > 0) limits.push({ ar: `فيه ${review.length} بلاغ قيد المراجعة ولم يُنشر — مش داخل التقييم.`, en: `${review.length} report(s) are under review and not published — not counted here.` });
  if (objections.length > 0) limits.push({ ar: 'فيه اعتراض من صاحب النشاط مسجّل جانب البلاغ، ويُقرأ معه.', en: 'The owner has a recorded objection next to the report and should be read with it.' });
  (b.limitsAr || []).forEach((t, i) => limits.push({ ar: t, en: (b.limitsEn || [])[i] || t }));

  return { level, facts, analysis, limits, counts: { ids: ids.length, verified: verified.length, published: published.length, review: review.length } };
}

/* ---------- small view pieces ---------- */
function demoBadge(b) { return b.demo ? `<span class="badge caution">${L('بيانات تجريبية', 'Sample data')}</span>` : ''; }
function statusBadge(s) {
  const map = {
    published: ['ok', L('منشور بعد مراجعة', 'Published after moderation')],
    under_review: ['caution', L('قيد المراجعة', 'Under review')],
    local_draft: ['caution', L('مسودة محلية — لم تُرسل', 'Local draft — not submitted')],
    needs_info: ['unknown', L('محتاج معلومات', 'Needs information')],
    rejected: ['warn', L('مرفوض', 'Rejected')]
  };
  const v = map[s] || ['', s];
  return `<span class="badge ${v[0]}">${esc(v[1])}</span>`;
}
function riskPill(level) { return `<span class="badge ${LEVELS[level].cls}">${esc(levelLabel(level))}</span>`; }
function sourceLine(i) {
  return `<div class="meta">${i.sourceUrl ? `<a href="${esc(i.sourceUrl)}" target="_blank" rel="noopener">${L('المصدر', 'Source')}</a>` : `<span>${L('بدون رابط مصدر', 'No source link')}</span>`}
    <span>·</span><span>${L('آخر تحقق', 'Last checked')}: ${esc(i.checkedAt || '—')}</span>
    <span>·</span>${i.verified ? `<span class="badge ok">${L('متحقق منه', 'Verified')}</span>` : `<span class="badge unknown">${L('غير متحقق', 'Unverified')}</span>`}</div>`;
}

/* ---------- home ---------- */
function viewHome() {
  return `
  <section class="hero">
    <span class="tagline">${ICON.shield} ${L('قبل ما تدفع — افحص قبل ما تحوّل فلوسك', 'Before you pay, check before you transfer')}</span>
    <h1>${L('اشتري وأنت مطمئن', 'Buy with your eyes open')}</h1>
    <p>${L('اكتب رقم الموبايل أو رابط الصفحة أو اسم النشاط، وشوف اللي اتأكدنا منه واللي اتقال من مستخدمين واللي لسه مش عارفينه — قبل أي تحويل.', 'Enter a phone number, a page link or a business name and see what we verified, what users reported, and what is still unknown — before you send money.')}</p>
  </section>

  <section class="card" style="margin-top:6px">
    <form id="home-search" class="searchbar" role="search">
      <div>
        <label for="q" class="small">${L('ابحث برقم الهاتف أو رابط الحساب أو الموقع', 'Search by phone, account link or website')}</label>
        <input id="q" name="q" type="search" inputmode="search" autocomplete="off" placeholder="01012345678" aria-describedby="q-hint">
        <div id="q-hint" class="hint" style="margin-top:6px">${L('أرقام عربية أو إنجليزية، والرابط بأي شكل. بنطبّع الرقم الأول قبل البحث.', 'Arabic or Latin digits, links in any form. We normalise the number before searching.')}</div>
      </div>
      <button class="btn btn-primary" type="submit" style="align-self:end">${L('افحص الآن', 'Check now')}</button>
    </form>
  </section>

  <div class="grid2 section">
    ${[
      ['/search', ICON.user, L('فحص البائع', 'Check the seller'), L('المعلومات المعلنة عن النشاط ومصادرها', 'Published business data and its sources')],
      ['/search', ICON.users, L('الحسابات', 'Accounts'), L('روابط الحسابات المرتبطة بأدلة', 'Linked accounts, with evidence')],
      ['/search', ICON.flag, L('بلاغات من مستخدمين', 'User reports'), L('بلاغات منسوبة لأصحابها ومراجَعة', 'Attributed, moderated reports')],
      ['/search', ICON.pin, L('موقع النشاط', 'Business location'), L('العنوان المعلن وبيانات الاتصال', 'Published address and contact details')]
    ].map(([h, ic, t, d]) => `<a class="feature" href="#${h}"><span class="ico">${ic}</span><b>${esc(t)}</b><span>${esc(d)}</span></a>`).join('')}
  </div>

  <section class="section card soft">
    <h2 style="font-size:1.1rem">${L('قاعدة المنصة', 'How this platform works')}</h2>
    <div class="stack" style="margin-top:8px">
      <div class="row" style="gap:10px;align-items:flex-start"><span class="badge ok">${L('١', '1')}</span><div><b>${L('كل بلاغ باسم صاحبه', 'Every report carries its author')}</b><div class="small muted">${L('البلاغ بيظهر كـ «بلاغ من مستخدم» بتاريخه وأدلته. المنصة بتنقله، ما بتتبنّاهوش.', 'A report shows as “a report from a user”, with its date and evidence. The platform relays it; it does not adopt it.')}</div></div></div>
      <div class="row" style="gap:10px;align-items:flex-start"><span class="badge ok">${L('٢', '2')}</span><div><b>${L('المنصة ما بتتهمش حد', 'The platform accuses nobody')}</b><div class="small muted">${L('صوت المنصة محدود في: ده اللي اتقال، ده المصدر، وده تاريخ آخر تحقق. مفيش حكم نهائي على أي نشاط.', "The platform never says more than: this is what was reported, this is the source, and this is when it was last checked. There is no verdict on any business.")}</div></div></div>
      <div class="row" style="gap:10px;align-items:flex-start"><span class="badge ok">${L('٣', '3')}</span><div><b>${L('مفيش نشر قبل المراجعة', 'Nothing is public before moderation')}</b><div class="small muted">${L('البلاغ غير المراجع بيظهر كـ «قيد المراجعة» من غير أسماء، وصاحب النشاط عنده مسار اعتراض مسجّل.', 'An unreviewed report shows only as “under review” with no names, and the owner has a recorded route to object.')}</div></div></div>
    </div>
  </section>

  <section class="section">
    <div class="section-head"><h2>${L('محتاج تبعت شكوى رسمية؟', 'Need to file an official complaint?')}</h2></div>
    <div class="card">
      <p class="small muted" style="margin-top:0">${L(`دليل الجهات الرسمية المصرية بأرقامها ومواقعها، متحقق منها في ${ETQ_DATA.meta.verifiedOnAr}.`, `A directory of Egyptian official bodies with their numbers and sites, verified on ${ETQ_DATA.meta.verifiedOnEn}.`)}</p>
      <a class="btn btn-ghost" href="#/authorities">${L('افتح دليل الجهات', 'Open the directory')}</a>
    </div>
  </section>`;
}

/* ---------- search ---------- */
function viewSearch() {
  return `
  <h1>${L('ابحث قبل ما تحوّل', 'Search before you transfer')}</h1>
  <p class="lead">${L('اكتب المُعرِّف اللي معاك. لو عندك أكتر من واحد، ابحث بكل واحد لوحده.', 'Enter the identifier you have. If you have more than one, search each separately.')}</p>
  <form id="search-form" class="card searchbar" role="search" style="margin-top:14px">
    <div>
      <label for="sq">${L('رقم هاتف / رابط صفحة / موقع / اسم نشاط', 'Phone / page link / website / business name')}</label>
      <input id="sq" name="q" type="search" autocomplete="off" placeholder="01012345678">
      <div id="detect" class="hint" style="margin-top:8px">${L('هنكتشف نوع المُعرِّف تلقائيًا.', 'We detect the identifier type automatically.')}</div>
    </div>
    <button class="btn btn-primary" type="submit" style="align-self:end">${L('افحص', 'Check')}</button>
  </form>
  <div class="card soft section">
    <b>${L('اللي بنفحصه', 'What we check')}</b>
    <ul class="small muted" style="margin:8px 0 0;padding-inline-start:18px">
      <li>${L('رقم الهاتف بعد تنسيقه (٠١٠… / +٢٠… / ٠٠٢٠… كلهم واحد)', 'The phone number after normalisation (010…, +20…, 0020… are the same)')}</li>
      <li>${L('حسابات فيسبوك وإنستجرام وتيك توك وواتساب للأعمال', 'Facebook, Instagram, TikTok and WhatsApp Business accounts')}</li>
      <li>${L('الموقع الإلكتروني وبيانات الاتصال المعلنة', 'The website and published contact details')}</li>
      <li>${L('البلاغات المنشورة بعد المراجعة، منسوبة لأصحابها', 'Published reports after moderation, attributed to their authors')}</li>
    </ul>
  </div>
  <div class="notice info section">${ICON.info}<div>${L('مصادر مش متصلة في النسخة دي (سجل تجاري، تحقق بنكي) بتظهر في التقرير كـ «لم يمكن التحقق منها»، وما بنخترعش نتيجة بدالها.', 'Sources that are not connected in this build (commercial registry, bank checks) appear in the report as “could not be verified” — we never invent a result in their place.')}</div></div>`;
}

/* ---------- results ---------- */
function viewResults(params) {
  const raw = params.get('q') || '';
  const q = normalizeQuery(raw);
  if (!q.value) return `<h1>${L('نتائج البحث', 'Search results')}</h1><div class="empty"><p>${L('اكتب حاجة الأول.', 'Enter something first.')}</p><a class="btn btn-primary" href="#/search">${L('ابحث', 'Search')}</a></div>`;
  const { exact, possible } = searchIndex(q);
  const card = ({ b, hit }) => {
    const risk = computeRisk(b);
    return `<a class="item" href="#/business/${encodeURIComponent(b.id)}" style="display:block;color:inherit;text-decoration:none">
      <div class="row between"><h3 style="margin:0">${esc(L(b.nameAr, b.nameEn))}</h3>${riskPill(risk.level)}</div>
      <div class="meta" style="margin-top:4px">${demoBadge(b)}<span>${esc(typeLabel(hit.type))}: ${esc(hit.value)}</span>${hit.verified ? `<span class="badge ok">${L('متحقق', 'Verified')}</span>` : `<span class="badge unknown">${L('غير متحقق', 'Unverified')}</span>`}<span>${L('آخر تحقق', 'Last checked')}: ${esc(hit.checkedAt || '—')}</span></div>
      <div class="small muted" style="margin-top:6px">${esc(hit.sourceAr ? L(hit.sourceAr, hit.sourceEn) : '')}</div>
    </a>`;
  };
  return `
  <h1>${L('نتائج الفحص', 'Check results')}</h1>
  <div class="card soft" style="margin-bottom:14px">
    <div class="meta"><span>${L('بحثت بـ', 'You searched')}: <b>${esc(q.raw || raw)}</b></span><span class="badge">${esc(typeLabel(q.type))}</span><span class="badge">${L('بعد التنسيق', 'Normalised')}: ${esc(q.value)}</span></div>
  </div>
  ${exact.length ? `<section class="section"><div class="section-head"><h2>${L('تطابقات مؤكدة', 'Exact matches')}</h2><span class="small muted">${exact.length}</span></div><div class="list">${exact.map(card).join('')}</div></section>` : ''}
  ${possible.length ? `<section class="section"><div class="section-head"><h2>${L('تطابقات محتملة', 'Possible matches')}</h2><span class="small muted">${L('مش مؤكدة — راجعها بنفسك', 'Not confirmed — check them yourself')}</span></div><div class="list">${possible.map(card).join('')}</div></section>` : ''}
  ${(!exact.length && !possible.length) ? `
  <div class="empty section">
    ${ICON.search}
    <h2 style="font-size:1.15rem">${L('مفيش بلاغات مسجّلة عن المُعرِّف ده', 'No reports on record for this identifier')}</h2>
    <p class="small muted">${L('ده مش شهادة إن النشاط سليم. معناه إن محدش بلّغ عندنا عن الرقم أو الحساب ده، وإننا ما لقيناش بيانات موثّقة تربطه بنشاط. نتيحة فاضية مش تصريح أمان.', 'This is not a clean bill of health. It means nobody has reported this number or account to us, and we found no verified data tying it to a business. A blank result is not clearance.')}</p>
    <div class="row" style="justify-content:center">${INTAKE_CLOSED
      ? `<a class="btn btn-primary" href="#/authorities">${L('الجهات الرسمية', 'Official bodies')}</a>`
      : `<a class="btn btn-primary" href="#/report/new?target=${encodeURIComponent(q.value)}&type=${encodeURIComponent(q.type)}">${L('قدّم بلاغ عن تجربة حصلتلك', 'Report what happened to you')}</a><a class="btn btn-ghost" href="#/authorities">${L('الجهات الرسمية', 'Official bodies')}</a>`}</div>
    ${INTAKE_CLOSED ? `<p class="small muted" style="margin-top:10px">${L('تقديم البلاغات متوقف مؤقتًا لحد ما نفعّل المراجعة.', 'Report intake is paused until moderation is active.')}</p>` : ''}
  </div>` : ''}
  <div class="notice info section">${ICON.info}<div>${L('مصادر غير متصلة: سجل تجاري، تحقق بنكي، بيانات شركات الشحن. غيابها معناه «لم يمكن التحقق»، وليس «سليم».', 'Sources not connected: commercial registry, bank verification, courier records. Their absence means “could not be verified”, not “clean”.')}</div></div>`;
}

/* ---------- business profile ---------- */
function viewBusiness(id) {
  const b = getBusiness(id);
  if (!b) return `<div class="empty"><h2>${L('النشاط غير موجود', 'Business not found')}</h2><a class="btn btn-ghost" href="#/search">${L('ابحث تاني', 'Search again')}</a></div>`;
  const risk = computeRisk(b);
  const published = (b.reports || []).filter((r) => r.status === 'published');
  const review = (b.reports || []).filter((r) => r.status !== 'published');
  return `
  <div class="row between" style="margin-bottom:6px"><a class="small" href="#/search">${L('رجوع للبحث', 'Back to search')}</a>${demoBadge(b)}</div>
  <h1 style="margin-bottom:4px">${esc(L(b.nameAr, b.nameEn))}</h1>
  <div class="meta" style="margin-bottom:14px"><span>${esc(L(b.categoryAr, b.categoryEn))}</span>${b.locationAr ? `<span>·</span><span>${esc(L(b.locationAr, b.locationEn))}</span>` : ''}</div>

  <div class="risk" data-level="${risk.level}">
    <span class="lvl">${risk.level === 'ok' ? ICON.check : ICON.alert} ${esc(levelLabel(risk.level))}</span>
    <div class="bar"><i></i><i></i><i></i></div>
    <div class="small muted">${L('تقييم مؤشرات متاحة، مش حكم على النشاط ولا اتهام لأي شخص.', 'An assessment of available indicators — not a verdict on the business and not an accusation against anyone.')}</div>
    <a class="btn btn-ghost btn-sm" style="margin-top:10px" href="#/risk/${encodeURIComponent(b.id)}">${L('التقرير الكامل وأسبابه', 'Full report and its reasons')}</a>
  </div>

  <section class="section">
    <div class="section-head"><h2>${L('البيانات والمصادر', 'Data and sources')}</h2></div>
    <div class="card flat">
      ${(b.identifiers || []).map((i) => `<div style="padding:10px 0;border-bottom:1px dashed var(--line)">
        <div class="row between"><b>${esc(typeLabel(i.type))}</b><span class="badge">${esc(i.value)}</span></div>
        <div class="small muted" style="margin:4px 0">${esc(L(i.sourceAr, i.sourceEn))}</div>${sourceLine(i)}</div>`).join('') || `<p class="muted">${L('مفيش بيانات معلنة.', 'No published data.')}</p>`}
    </div>
  </section>

  <section class="section">
    <div class="section-head"><h2>${L('بلاغات من مستخدمين', 'User reports')}</h2><span class="small muted">${published.length}</span></div>
    ${published.length ? published.map((r) => `<div class="item" style="margin-bottom:10px">
      <div class="row between"><span class="badge">${L('بلاغ من مستخدم', 'Report from a user')}</span>${statusBadge(r.status)}</div>
      <p class="small" style="margin:8px 0 6px">${esc(L(r.summaryAr, r.summaryEn))}</p>
      <div class="meta"><span>${L('مقدّم البلاغ', 'Filed by')}: ${esc(L(r.reporterAr, r.reporterEn))}</span><span>·</span><span>${esc(r.submittedAt)}</span><span>·</span><span>${L('أدلة مرفقة', 'Evidence files')}: ${r.evidenceCount}</span><span>·</span><span>${esc(L(r.categoryAr, r.categoryEn))}</span></div>
      <div class="small muted" style="margin-top:6px">${L('المنصة بتنقل هذا البلاغ كما قدّمه صاحبه، ولا تعتمده كحقيقة نهائية.', 'The platform relays this report as its author filed it and does not adopt it as a final fact.')}</div>
    </div>`).join('') : `<div class="empty"><p class="small muted">${L('مفيش بلاغات منشورة عن النشاط ده — وده مش معناه إنه سليم، معناه إن محدش بلّغ عندنا.', 'No published reports about this business — that is not a clean bill, it means nobody has reported it to us.')}</p></div>`}
    ${review.length ? `<div class="notice caution">${ICON.info}<div>${L(`فيه ${review.length} بلاغ قيد المراجعة، غير منشور وغير ظاهر بأسماء.`, `${review.length} report(s) are under review: not published, not shown with names.`)}</div></div>` : ''}
  </section>

  <section class="section card soft">
    <h2 style="font-size:1.05rem">${L('صاحب النشاط؟', 'Is this your business?')}</h2>
    <p class="small muted">${L('تقدر تعترض على أي بلاغ وتصحّح البيانات، والاعتراض بيتسجّل باسمك جانب البلاغ ويتراجع بنفس المسار.', 'You can object to any report and correct the data. The objection is recorded under your name next to the report and reviewed the same way.')}</p>
    <a class="btn btn-ghost" href="#/report/new?mode=objection&biz=${encodeURIComponent(b.id)}">${L('اعترض على بلاغ / صحّح بياناتي', 'Object to a report / correct my data')}</a>
  </section>`;
}

/* ---------- risk report ---------- */
function viewRisk(id) {
  const b = getBusiness(id);
  if (!b) return `<div class="empty"><h2>${L('النشاط غير موجود', 'Business not found')}</h2><a class="btn btn-ghost" href="#/search">${L('ابحث تاني', 'Search again')}</a></div>`;
  const risk = computeRisk(b);
  return `
  <div class="row between" style="margin-bottom:6px"><a class="small" href="#/business/${encodeURIComponent(b.id)}">${L('رجوع لملف النشاط', 'Back to the profile')}</a>${demoBadge(b)}</div>
  <h1>${L('تقرير المؤشرات', 'Indicator report')}</h1>
  <div class="meta" style="margin-bottom:14px"><span>${esc(L(b.nameAr, b.nameEn))}</span><span>·</span><span>${L('آخر تحقق من البيانات', 'Data last checked')}: ${esc(ETQ_DATA.meta.verifiedOnAr ? (STATE.lang === 'en' ? ETQ_DATA.meta.verifiedOnEn : ETQ_DATA.meta.verifiedOnAr) : '')}</span></div>

  <div class="risk" data-level="${risk.level}">
    <span class="lvl">${esc(levelLabel(risk.level))}</span>
    <div class="bar"><i></i><i></i><i></i></div>
    <div class="row small muted" style="margin-top:8px"><span>${L('مُعرِّفات', 'Identifiers')}: ${risk.counts.ids}</span><span>·</span><span>${L('متحقق منها', 'verified')}: ${risk.counts.verified}</span><span>·</span><span>${L('بلاغات منشورة', 'published reports')}: ${risk.counts.published}</span><span>·</span><span>${L('قيد المراجعة', 'under review')}: ${risk.counts.review}</span></div>
  </div>

  <section class="section">
    <div class="section-head"><h2>${L('حقائق ومصادر', 'Facts and sources')}</h2><span class="badge ok">${L('ما تم التحقق منه', 'What was verified')}</span></div>
    <div class="list">${risk.facts.length ? risk.facts.map((f) => `<div class="item">
      <div class="row between"><span class="small">${L(f.ar, f.en)}</span>${f.status === 'verified' ? `<span class="badge ok">${L('مصدر معلن', 'Published source')}</span>` : f.status === 'report' ? `<span class="badge caution">${L('بلاغ مستخدم', 'User report')}</span>` : f.status === 'objection' ? `<span class="badge">${L('اعتراض', 'Objection')}</span>` : `<span class="badge unknown">${L('غير متحقق', 'Unverified')}</span>`}</div>
      ${f.sourceUrl ? `<div class="meta" style="margin-top:4px"><a href="${esc(f.sourceUrl)}" target="_blank" rel="noopener">${L('المصدر', 'Source')}</a>${f.checkedAt ? `<span>·</span><span>${L('آخر تحقق', 'Checked')}: ${esc(f.checkedAt)}</span>` : ''}</div>` : ''}
    </div>`).join('') : `<div class="empty"><p class="small muted">${L('مفيش حقائق موثّقة.', 'No verified facts.')}</p></div>`}</div>
  </section>

  <section class="section">
    <div class="section-head"><h2>${L('تحليلنا — وليس حكمًا', 'Our analysis — not a verdict')}</h2><span class="badge">${L('تحليل', 'Analysis')}</span></div>
    <div class="list">${risk.analysis.map((a) => `<div class="item small">${esc(L(a.ar, a.en))}</div>`).join('')}</div>
  </section>

  <section class="section">
    <div class="section-head"><h2>${L('ما لا نعرفه', 'What we do not know')}</h2><span class="badge unknown">${L('حدود التقييم', 'Limits')}</span></div>
    <div class="list">${risk.limits.length ? risk.limits.map((a) => `<div class="item small muted">${esc(L(a.ar, a.en))}</div>`).join('') : `<div class="item small muted">${L('مفيش حدود مسجّلة، وده نادر — عادة فيه.', 'No recorded limits, which is unusual — there usually are.')}</div>`}</div>
  </section>

  <section class="section card soft">
    <h2 style="font-size:1.05rem">${L('خطوات مقترحة قبل الدفع', 'Suggested steps before paying')}</h2>
    <ol class="small" style="margin:0;padding-inline-start:18px">
      <li>${L('اتكلم مع البائع من رقم معلن، واطلب اسم المحل وعنوانه.', 'Talk to the seller from a published number and ask for the shop name and address.')}</li>
      <li>${L('ادفع عند الاستلام لو ممكن، أو بمبلغ صغير الأول.', 'Pay on delivery where possible, or start with a small amount.')}</li>
      <li>${L('متخليش حد يطلب منك كود تحويل أو OTP أو صورة الكارت.', 'Never share a transfer code, an OTP or a photo of your card.')}</li>
      <li>${L('احتفظ بلقطات المحادثة وإيصال التحويل — هتحتاجها لو حصلت مشكلة.', 'Keep chat screenshots and the transfer receipt — you will need them if something goes wrong.')}</li>
    </ol>
    <div class="row" style="margin-top:12px"><a class="btn btn-ghost btn-sm" href="#/authorities">${L('الجهات الرسمية', 'Official bodies')}</a><a class="btn btn-ghost btn-sm" href="#/report/new?target=${encodeURIComponent((b.identifiers[0] || {}).value || '')}&type=${encodeURIComponent((b.identifiers[0] || {}).type || 'name')}">${L('قدّم بلاغ', 'File a report')}</a></div>
  </section>

  <div class="notice warn section">${ICON.alert}<div>${L('التقرير ده مش اتهام ولا إدانة لأي شخص، ومش بديل عن بلاغ رسمي. لو حصل نصب فعلي، اتصل بـ ١٠٨ أو حرّر محضر في قسم الشرطة.', 'This report is not an accusation or a conviction, and it is not a substitute for an official complaint. If you were actually defrauded, call 108 or file a police report.')}</div></div>`;
}

/* ---------- submit report ---------- */
const CATEGORIES = [
  { ar: 'عدم تسليم بعد الدفع', en: 'Paid, nothing delivered' },
  { ar: 'منتج مختلف عن الوصف', en: 'Item not as described' },
  { ar: 'بيانات دفع مختلفة', en: 'Different payment details' },
  { ar: 'صفحة أو حساب منتحل', en: 'Impersonating page or account' },
  { ar: 'تهديد أو ابتزاز', en: 'Threat or blackmail' },
  { ar: 'أخرى', en: 'Other' }
];
function viewReportNew(params) {
  if (INTAKE_CLOSED) return viewIntakeClosed();
  const mode = params.get('mode') === 'objection' ? 'objection' : 'report';
  const t = params.get('target') || '';
  const ty = params.get('type') || 'phone';
  const biz = params.get('biz') ? getBusiness(params.get('biz')) : null;
  const isObj = mode === 'objection';
  return `
  <h1>${isObj ? L('اعتراض على بلاغ أو تصحيح بيانات', 'Object to a report or correct data') : L('قدّم بلاغ', 'File a report')}</h1>
  <p class="lead">${isObj
      ? L('الاعتراض بيتسجّل باسمك جانب البلاغ، ويتراجع بنفس مسار المراجعة.', 'Your objection is recorded under your name next to the report and reviewed the same way.')
      : L('اكتب اللي حصل بالتفصيل. البلاغ مش بينشر قبل المراجعة، وبيتعرض باسمك أو باسمك المستعار — مش باسم المنصة.', 'Describe what happened. Nothing is published before moderation, and the report shows under your name or your public handle — never as the platform own finding.')}</p>

  ${(window.SB && SB.connected)
    ? `<div class="notice ok">${ICON.check}<div>${(window.SB && SB.user())
        ? L('البلاغ هيتحفظ في قاعدة البيانات ويروح لقائمة المراجعة، والأدلة بتترفع للتخزين. مش بينشر قبل المراجعة.', 'The report is saved to the database and goes to the moderation queue, and evidence uploads to storage. Nothing is public before moderation.')
        : L('سجّل الدخول الأول عشان البلاغ يتحفظ في قاعدة البيانات ويوصل للمراجعة. من غير حساب بيتحفظ على جهازك بس.', 'Sign in first so the report is stored in the database and reaches moderation. Without an account it stays on your device only.')}</div></div>`
    : `<div class="notice caution">${ICON.alert}<div>${L('البلاغ بيُحفظ على جهازك فقط في النسخة دي (مفيش خادم متصل)، وما بيوصلش لأي مراجع.', 'In this build the report is saved on your device only and reaches no reviewer.')}</div></div>`}

  <form id="report-form" class="card" style="margin-top:14px" novalidate>
    ${biz ? `<input type="hidden" name="bizId" value="${esc(biz.id)}">` : ''}
    <input type="hidden" name="mode" value="${mode}">
    <div class="field">
      <label for="targetType">${L('نوع المُعرِّف', 'Identifier type')}</label>
      <select id="targetType" name="targetType">
        ${[['phone', L('رقم هاتف', 'Phone number')], ['facebook', L('صفحة فيسبوك', 'Facebook page')], ['instagram', L('حساب إنستجرام', 'Instagram')], ['tiktok', L('حساب تيك توك', 'TikTok')], ['website', L('موقع إلكتروني', 'Website')], ['name', L('اسم النشاط', 'Business name')]]
      .map(([v, lab]) => `<option value="${v}" ${v === ty ? 'selected' : ''}>${esc(lab)}</option>`).join('')}
      </select>
    </div>
    <div class="field">
      <label for="targetValue">${L('المُعرِّف (الرقم / الرابط / الاسم)', 'Identifier (number / link / name)')}</label>
      <input id="targetValue" name="targetValue" type="text" required value="${esc(t || (biz && biz.identifiers[0] ? biz.identifiers[0].value : ''))}" placeholder="01012345678">
    </div>
    <div class="field">
      <label for="targetName">${L('اسم النشاط كما ظهر لك (اختياري)', 'Business name as you saw it (optional)')}</label>
      <input id="targetName" name="targetName" type="text" value="${esc(biz ? L(biz.nameAr, biz.nameEn) : '')}">
    </div>
    <div class="field">
      <label for="category">${L('نوع المشكلة', 'What kind of problem')}</label>
      <select id="category" name="category">
        ${CATEGORIES.map((c, i) => `<option value="${i}">${esc(L(c.ar, c.en))}</option>`).join('')}
        ${isObj ? `<option value="obj" selected>${L('اعتراض على بلاغ', 'Objection to a report')}</option>` : ''}
      </select>
    </div>
    <div class="field">
      <label for="description">${L('اللي حصل بالتفصيل', 'What happened, in detail')}</label>
      <textarea id="description" name="description" required placeholder="${L('التاريخ، المبلغ، طريقة الدفع، وما قاله البائع…', 'Date, amount, payment method, what the seller said…')}"></textarea>
      <div class="hint">${L('اكتب وقائع تقدر تثبتها. الادعاءات بدون دليل بتتأخر في المراجعة.', 'Write facts you can support. Claims without evidence slow moderation down.')}</div>
    </div>
    <div class="field">
      <label for="evidence">${L('أدلة (لقطات شاشة، إيصال، تسجيل)', 'Evidence (screenshots, receipt, recording)')}</label>
      <input id="evidence" name="evidence" type="file" multiple accept="image/*,application/pdf,audio/*,video/*">
      <div id="evidence-list" class="hint">${L('الملفات مش بتترفع لأي مكان في النسخة دي — بيتسجّل اسم كل ملف وحجمه بس.', 'Files are not uploaded anywhere in this build — only each file name and size is recorded.')}</div>
    </div>
    <div class="field">
      <label for="handle">${L('اسم للعرض مع البلاغ', 'Public display handle')}</label>
      <input id="handle" name="handle" type="text" placeholder="${L('مثال: محمود م. — أو اسم مستعار', 'e.g. Mahmoud M. or a pseudonym')}">
      <div class="hint">${L('ده اللي هيظهر للناس مع البلاغ. رقمك وبريدك مش بيظهروا.', 'This is what people see next to the report. Your phone and email are not shown.')}</div>
    </div>
    <label class="switch" style="margin:12px 0"><input type="checkbox" name="consent" required> <span>${L('أتعهد إن اللي كتبته صحيح وبيخصني، وأوافق إن البلاغ يُعرض باسمي المستعار مع تاريخه وأدلته.', 'I confirm this is true and concerns me, and I agree the report is shown under my handle with its date and evidence.')}</span></label>
    <button class="btn btn-primary btn-block" type="submit">${L('أرسل للمراجعة', 'Submit for moderation')}</button>
    <div id="report-msg" style="margin-top:10px"></div>
  </form>`;
}

function viewIntakeClosed() {
  return `
  <h1>${L('تقديم البلاغات متوقف مؤقتًا', 'Report intake is paused')}</h1>
  <div class="notice caution">${ICON.alert}<div><b>${L('البلاغات متوقفة مؤقتًا لحد ما نفعّل المراجعة.', 'Report intake is paused until moderation is active.')}</b></div></div>
  <div class="card section">
    <p class="small">${L('مش بنستقبل بلاغات جديدة دلوقتي، وبنرفض أي رفع أدلة، لأن مفيش مراجع مستلم البلاغات في الوقت الحالي. بلاغ بيوصل ومحدش بيراجعه أسوأ من عدم التقديم — بيخلّي صاحبه فاكر إنه عمل حاجة وهو ما عملش.', 'We are not accepting new reports and evidence uploads right now, because no reviewer is receiving them. A report that arrives unseen is worse than no report: the person who filed it believes they did something when nothing happened.')}</p>
    <p class="small muted">${L('اللي شغال عادي: البحث، دليل الجهات الرسمية بأرقامه المتحقق منها، الأسئلة الشائعة، الخصوصية، والشروط.', 'Still working: search, the official authorities directory with its verified numbers, the FAQ, privacy and terms.')}</p>
    <div class="row"><a class="btn btn-primary" href="#/authorities">${L('الجهات الرسمية', 'Official authorities')}</a><a class="btn btn-ghost" href="#/search">${L('ابحث عن نشاط', 'Search a seller')}</a></div>
  </div>
  <div class="notice info section">${ICON.info}<div>${L('لو حصلتلك واقعة نصب دلوقتي، الطريق العملي هو دليل الجهات: مكافحة جرائم تقنية المعلومات ١٠٨، أو محضر في قسم الشرطة، ومعاهم جهاز حماية المستهلك لو الموضوع تجاري.', 'If you were defrauded now, use the authorities directory: cybercrime on 108, a police report, and the consumer agency for a commercial dispute.')}</div></div>`;
}

function viewTrack(params) {
  const code = params.get('code') || '';
  const rep = STATE.reports.find((r) => r.code === code);
  return `
  <h1>${L('متابعة بلاغ', 'Track a report')}</h1>
  <p class="lead">${L('اكتب كود البلاغ اللي ظهر لك بعد التقديم.', 'Enter the report code you got after submitting.')}</p>
  <form id="track-form" class="card searchbar">
    <div><label for="code">${L('كود البلاغ', 'Report code')}</label><input id="code" name="code" type="text" value="${esc(code)}" placeholder="ETQ-XXXX-XXXX"></div>
    <button class="btn btn-primary" type="submit" style="align-self:end">${L('اعرض', 'Show')}</button>
  </form>
  ${code ? (rep ? `
  <section class="card section">
    <div class="row between"><h2 style="margin:0;font-size:1.1rem">${esc(rep.code)}</h2>${statusBadge(rep.status)}</div>
    <div class="meta" style="margin:6px 0 12px"><span>${L('مقدّم البلاغ', 'Filed by')}: ${esc(rep.reporter)}</span><span>·</span><span>${fmtDateTime(rep.submittedAt)}</span><span>·</span><span>${esc(L(rep.categoryAr, rep.categoryEn))}</span></div>
    <p class="small">${esc(rep.description)}</p>
    <hr class="divider">
    <h3 style="font-size:.95rem">${L('مسار البلاغ', 'Report trail')}</h3>
    <ul class="tl">${(rep.trail || []).map((t) => `<li><b>${esc(L(t.ar, t.en))}</b><span>${fmtDateTime(t.at)} · ${esc(t.by)}</span></li>`).join('')}</ul>
    ${rep.modNote ? `<div class="notice info">${ICON.info}<div>${esc(rep.modNote)}</div></div>` : ''}
    <div class="notice caution" style="margin-top:12px">${ICON.info}<div>${L('ده بلاغ محفوظ على جهازك، ولم يصل لأي مراجع بعد. الحالة الحقيقية بتبدأ لما الخادم يتوصل.', 'This report is stored on your device and has not reached a reviewer. Real status starts once the server is connected.')}</div></div>
  </section>` : `<div class="empty section"><p>${L('مفيش بلاغ بالكود ده على الجهاز.', 'No report with that code on this device.')}</p><a class="btn btn-ghost" href="#/report/new">${L('قدّم بلاغ جديد', 'File a new report')}</a></div>`) : ''}`;
}

/* ---------- authorities ---------- */
function viewAuthorities(params) {
  const cat = params.get('cat') || 'all';
  const cats = [['all', L('الكل', 'All')], ['police', L('شرطة وقانون', 'Police and legal')], ['consumer', L('حماية المستهلك', 'Consumer')], ['bank', L('بنوك ودفع', 'Banks and payments')], ['telecom', L('اتصالات', 'Telecom')]];
  const list = ETQ_DATA.authorities.filter((a) => cat === 'all' || a.cat === cat);
  return `
  <h1>${L('ساعدني أقدّم بلاغ', 'Help me file a complaint')}</h1>
  <p class="lead">${L(`جهات رسمية مصرية، بأرقامها ومواقعها وطريقة التقديم. كل رقم هنا متحقق من مصدر رسمي في ${ETQ_DATA.meta.verifiedOnAr}، ومعه رابط المصدر.`, `Egyptian official bodies with their numbers, sites and how to file. Every number here was verified on an official source on ${ETQ_DATA.meta.verifiedOnEn}, with the source link.`)}</p>
  <div class="chips section" style="margin-top:10px">${cats.map(([k, lab]) => `<a class="chip ${cat === k ? 'ok' : ''}" href="#/authorities?cat=${k}">${esc(lab)}</a>`).join('')}</div>
  <div class="list section">
    ${list.map((a) => `<div class="item">
      <div class="row between"><h3 style="margin:0">${esc(L(a.nameAr, a.nameEn))}</h3>${a.urgent ? `<span class="badge warn">${L('للطوارئ', 'Emergency')}</span>` : ''}</div>
      <p class="small" style="margin:8px 0">${esc(L(a.handlesAr, a.handlesEn))}</p>
      <div class="row" style="margin-bottom:8px">
        ${a.phones.map((p) => `<a class="btn btn-ghost btn-sm" href="tel:${esc(p.number)}" dir="ltr">${esc(p.number)} — ${esc(L(p.labelAr, p.labelEn))}</a>`).join('')}
      </div>
      <div class="meta"><a href="${esc(a.website)}" target="_blank" rel="noopener">${esc(L(a.websiteLabelAr, a.websiteLabelEn))}</a>${a.email ? `<span>·</span><a href="mailto:${esc(a.email)}" dir="ltr">${esc(a.email)}</a>` : ''}</div>
      <details style="margin-top:10px;border:0;background:transparent;padding:0"><summary style="padding:0;font-size:.9rem">${L('إزاي تقدّم البلاغ', 'How to file')}</summary><div class="body" style="padding:8px 0 0"><ol class="small muted" style="margin:0;padding-inline-start:18px">${(STATE.lang === 'en' ? a.stepsEn : a.stepsAr).map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div></details>
      ${a.noteAr ? `<div class="notice caution" style="margin-top:10px">${ICON.info}<div class="small">${esc(L(a.noteAr, a.noteEn))}</div></div>` : ''}
      <div class="meta" style="margin-top:10px"><span class="badge ok">${L('متحقق', 'Verified')}</span><span>${L('آخر تحقق', 'Last checked')}: ${esc(a.verifiedOn)}</span><span>·</span><a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener">${L('المصدر', 'Source')}</a></div>
    </div>`).join('')}
  </div>
  <section class="section card soft">
    <h2 style="font-size:1.05rem">${L('ملخص أدلة جاهز للطبع', 'A printable evidence summary')}</h2>
    <p class="small muted">${L('املأ تفاصيل الواقعة، ونجهّز لك ملخصًا مرتبًا تطبعه أو تحفظه PDF وترفقه مع البلاغ الرسمي. ده ملخص منك، وليس محضرًا شرطيًا ولا بلاغًا رسميًا.', 'Fill in the incident details and we lay out a tidy summary you can print or save as PDF to attach to your official complaint. It is your summary, not a police report and not an official filing.')}</p>
    <a class="btn btn-primary" href="#/incident">${L('جهّز الملخص', 'Prepare the summary')}</a>
  </section>`;
}

function viewIncidentForm() {
  return `
  <h1>${L('ملخص أدلة الواقعة', 'Incident evidence summary')}</h1>
  <div class="notice info">${ICON.info}<div>${L('ده نموذج بيكتب ملخصًا من كلامك، بعلامة واضحة إنه «ملخص أدلة من إعداد المستخدم» — مش محضر شرطة ولا بلاغ رسمي.', 'This form writes a summary from your own account, clearly labelled as a user-prepared evidence summary — not a police report and not an official filing.')}</div></div>
  <form id="incident-form" class="card" style="margin-top:14px">
    <div class="field"><label for="iName">${L('اسمك', 'Your name')}</label><input id="iName" name="name" type="text"></div>
    <div class="field"><label for="iPhone">${L('رقم للتواصل (اختياري)', 'Contact number (optional)')}</label><input id="iPhone" name="phone" type="tel" dir="ltr"></div>
    <div class="field"><label for="iDate">${L('تاريخ الواقعة', 'Date of the incident')}</label><input id="iDate" name="date" type="date"></div>
    <div class="field"><label for="iSeller">${L('بيانات البائع (رقم/صفحة/اسم)', 'Seller details (number/page/name)')}</label><input id="iSeller" name="seller" type="text"></div>
    <div class="field"><label for="iAmount">${L('المبلغ (جنيه)', 'Amount (EGP)')}</label><input id="iAmount" name="amount" type="text" inputmode="decimal"></div>
    <div class="field"><label for="iPay">${L('طريقة الدفع', 'Payment method')}</label>
      <select id="iPay" name="pay"><option>${L('فودافون كاش', 'Vodafone Cash')}</option><option>${L('إنستاباي', 'InstaPay')}</option><option>${L('تحويل بنكي', 'Bank transfer')}</option><option>${L('فوري', 'Fawry')}</option><option>${L('عند الاستلام', 'Cash on delivery')}</option><option>${L('أخرى', 'Other')}</option></select></div>
    <div class="field"><label for="iStory">${L('اللي حصل', 'What happened')}</label><textarea id="iStory" name="story"></textarea></div>
    <div class="field"><label for="iEvidence">${L('الأدلة اللي معاك (اكتبها)', 'Evidence you hold (list it)')}</label><textarea id="iEvidence" name="evidence" placeholder="${L('لقطات محادثة، إيصال تحويل، رقم المحضر…', 'Chat screenshots, transfer receipt, police report number…')}"></textarea></div>
    <button class="btn btn-primary btn-block" type="submit">${L('اعرض الملخص', 'Show the summary')}</button>
  </form>
  <div id="incident-out" class="section"></div>`;
}

/* ---------- AI analysis (interface only until a credential exists) ---------- */
function viewAnalyze() {
  return `
  <h1>${L('تحليل إعلان أو محادثة', 'Analyse an ad or a conversation')}</h1>
  <p class="lead">${L('الصق نص الإعلان أو المحادثة، أو ارفع لقطة شاشة. التحليل بيرجّع مؤشرات وأسبابها وحدوده — مش حكم.', 'Paste the ad or chat text, or attach a screenshot. The analysis returns indicators, their reasons and its limits — not a verdict.')}</p>
  ${AI_CONFIGURED ? '' : `<div class="notice caution">${ICON.alert}<div><b>${L('التحليل بالذكاء الاصطناعي غير متصل.', 'AI analysis is not connected.')}</b> ${L('مفيش مفتاح خدمة تحليل مضبوط في النسخة دي، فالنموذج ظاهر بدون نتائج. لما يتربط مفتاح على الخادم، النتيجة هتظهر بالشكل الموضّح تحت.', 'No analysis service key is configured in this build, so the form shows no results. Once a key is wired server-side, results appear in the shape shown below.')}</div></div>`}
  <form id="analyze-form" class="card" style="margin-top:14px">
    <div class="field"><label for="aText">${L('نص الإعلان أو المحادثة', 'Ad or chat text')}</label><textarea id="aText" name="text" placeholder="${L('الصق النص هنا…', 'Paste the text here…')}"></textarea></div>
    <div class="field"><label for="aImg">${L('لقطة شاشة (اختياري)', 'Screenshot (optional)')}</label><input id="aImg" name="img" type="file" accept="image/*"></div>
    <button class="btn btn-primary" type="submit">${L('حلّل', 'Analyse')}</button>
  </form>
  <div id="analyze-out" class="section"></div>
  <section class="section card soft">
    <h3 style="font-size:1rem">${L('شكل النتيجة لما يتم الربط', 'The shape of the result once connected')}</h3>
    <ul class="small muted" style="margin:0;padding-inline-start:18px">
      <li>${L('مؤشرات مرصودة، كل واحد بسببه', 'Observed indicators, each with its reason')}</li>
      <li>${L('شرح مبسط ليه المؤشر مهم', 'A plain explanation of why it matters')}</li>
      <li>${L('مستوى الخطر ودرجة الثقة', 'Risk level and confidence')}</li>
      <li>${L('حدود التحليل وما لا يمكن استنتاجه', 'Limits and what cannot be concluded')}</li>
      <li>${L('خطوات مقترحة قبل الدفع', 'Suggested next steps before paying')}</li>
    </ul>
  </section>`;
}

/* ---------- auth ---------- */
function viewAuth(params) {
  const tab = params.get('tab') === 'register' ? 'register' : 'login';
  return `
  <h1>${L('الحساب', 'Account')}</h1>
  <div class="chips" style="margin-bottom:12px"><a class="chip ${tab === 'login' ? 'ok' : ''}" href="#/auth?tab=login">${L('دخول', 'Sign in')}</a><a class="chip ${tab === 'register' ? 'ok' : ''}" href="#/auth?tab=register">${L('حساب جديد', 'Create account')}</a></div>
  ${(window.SB && SB.connected)
    ? `<div class="notice ok">${ICON.check}<div><b>${L('الحسابات مفعّلة.', 'Accounts are live.')}</b> ${L('الحساب بيتحفظ في قاعدة البيانات، واسم العرض بتاعك هو اللي يظهر مع بلاغاتك.', 'Your account is stored in the database, and your display handle is what appears next to your reports.')}</div></div>`
    : `<div class="notice caution">${ICON.alert}<div><b>${L('الحسابات غير مفعّلة في النسخة دي.', 'Accounts are not active in this build.')}</b> ${L('تسجيل الدخول محتاج خادم (Supabase) لسه ما اتربطش.', 'Sign-in needs a server (Supabase) that is not connected yet.')}</div></div>`}
  <form id="auth-form" class="card" style="margin-top:14px">
    <div class="field"><label for="auEmail">${L('البريد الإلكتروني', 'Email')}</label><input id="auEmail" name="email" type="email" dir="ltr" autocomplete="email"></div>
    ${tab === 'register' ? `<div class="field"><label for="auHandle">${L('اسم العرض (يظهر مع بلاغاتك)', 'Display handle (shown with your reports)')}</label><input id="auHandle" name="handle" type="text"></div>` : ''}
    <div class="field"><label for="auPass">${L('كلمة السر', 'Password')}</label><input id="auPass" name="password" type="password" autocomplete="current-password"></div>
    <button class="btn btn-primary btn-block" type="submit">${tab === 'register' ? L('أنشئ حساب', 'Create account') : L('دخول', 'Sign in')}</button>
    <div id="auth-msg" style="margin-top:10px"></div>
  </form>
  <p class="small muted section">${L('مش محتاج حساب عشان تفحص رقم أو تقدّم بلاغ — الحساب بيفيدك في متابعة بلاغاتك واعتراضاتك.', 'You do not need an account to check a number or file a report — an account helps you follow your reports and objections.')}</p>`;
}

/* ---------- dashboard ---------- */
function viewDashboard() {
  const mine = STATE.reports;
  const published = mine.filter((r) => r.status === 'published').length;
  const review = mine.filter((r) => r.status === 'under_review').length;
  return `
  <h1>${L('حسابي', 'My account')}</h1>
  <div class="notice info">${ICON.info}<div>${L('مفيش حساب مسجّل ولا خادم متصل. اللي تحت هو بلاغاتك المحفوظة على الجهاز ده.', 'No account is signed in and no server is connected. What follows are your reports stored on this device.')}</div></div>
  <div class="grid3 section">
    <div class="card pad-sm"><div class="small muted">${L('بلاغاتك', 'Your reports')}</div><div style="font-size:1.6rem;font-weight:900">${mine.length}</div></div>
    <div class="card pad-sm"><div class="small muted">${L('منشورة', 'Published')}</div><div style="font-size:1.6rem;font-weight:900">${published}</div></div>
    <div class="card pad-sm"><div class="small muted">${L('قيد المراجعة', 'Under review')}</div><div style="font-size:1.6rem;font-weight:900">${review}</div></div>
  </div>
  <section class="section">
    <div class="section-head"><h2>${L('بلاغاتي', 'My reports')}</h2><a class="small" href="#/report/new">${L('بلاغ جديد', 'New report')}</a></div>
    ${mine.length ? `<div class="list">${mine.map((r) => `<a class="item" style="display:block;color:inherit;text-decoration:none" href="#/report/track?code=${encodeURIComponent(r.code)}">
      <div class="row between"><b>${esc(r.code)}</b>${statusBadge(r.status)}</div>
      <div class="meta" style="margin-top:4px"><span>${esc(L(r.categoryAr, r.categoryEn))}</span><span>·</span><span>${fmtDate(r.submittedAt)}</span><span>·</span><span>${esc(r.targetValue)}</span></div>
    </a>`).join('')}</div>` : `<div class="empty"><p class="small muted">${L('مفيش بلاغات لسه.', 'No reports yet.')}</p><a class="btn btn-primary" href="#/report/new">${L('قدّم أول بلاغ', 'File your first report')}</a></div>`}
  </section>
  <section class="section card soft">
    <div class="row between"><div><h2 style="font-size:1.05rem;margin:0">${L('الخطة المجانية', 'Free plan')}</h2><div class="small muted">${L('فحص غير محدود، بلاغات، ومتابعة. الخطة المميزة (تنبيهات ومراقبة أرقام) غير متاحة بعد.', 'Unlimited checks, reports and tracking. The premium plan (alerts and number monitoring) is not available yet.')}</div></div><span class="badge">${L('حالية', 'Current')}</span></div>
  </section>
  <section class="section">
    <div class="section-head"><h2>${L('اعتراضاتي وتصحيحاتي', 'My objections and corrections')}</h2></div>
    ${STATE.objections.length ? `<div class="list">${STATE.objections.map((o) => `<div class="item"><b>${esc(o.code)}</b><div class="meta">${fmtDate(o.at)} · ${esc(o.targetValue)}</div></div>`).join('')}</div>` : `<div class="empty"><p class="small muted">${L('مفيش اعتراضات مسجّلة.', 'No objections recorded.')}</p></div>`}
  </section>
  <section class="section card soft">
    <h2 style="font-size:1.05rem">${L('حسابك', 'Your account')}</h2>
    <p class="small muted">${L('الحساب بيخلّي بلاغاتك مربوطة بيك وبيخليك تقدر تتابعها من أي جهاز. محتاج خادم لسه ما اتربطش.', 'An account ties your reports to you and lets you follow them from any device. It needs the server that is not connected yet.')}</p>
    <a class="btn btn-ghost" href="#/auth">${L('تسجيل الدخول', 'Sign in')}</a>
  </section>`;
}

/* ---------- admin ---------- */
function viewAdmin() {
  const queue = STATE.reports.map((r) => ({ ...r, local: true })).concat(
    STATE.demoMode ? ETQ_DATA.demo.businesses.flatMap((b) => (b.reports || []).map((r) => ({ ...r, local: false, targetValue: (b.identifiers[0] || {}).value || '', targetType: (b.identifiers[0] || {}).type || 'name', description: r.summaryAr, bizName: L(b.nameAr, b.nameEn) }))) : []
  );
  const log = STATE.audit.slice(0, 20);
  return `
  <h1>${L('لوحة الإدارة', 'Admin dashboard')}</h1>
  <div class="notice caution">${ICON.alert}<div><b>${L('معاينة فقط.', 'Preview only.')}</b> ${L('الصلاحية الإدارية بتتفرض على الخادم (دور admin + سياسات RLS)، ولسه مفيش خادم. الأزرار هنا بتسجّل إجراء معاينة في سجل التدقيق على الجهاز، وما بتنشرش أي حاجة لأي حد.', 'Admin rights are enforced server-side (admin role plus RLS policies) and no server exists yet. The buttons here record a preview action in the on-device audit log; they publish nothing to anyone.')}</div></div>
  <section class="section">
    <div class="section-head"><h2>${L('قائمة المراجعة', 'Moderation queue')}</h2><span class="small muted">${queue.length}</span></div>
    <div class="list">
      ${queue.length ? queue.map((r) => `<div class="item">
        <div class="row between"><b>${esc(r.code)}</b>${statusBadge(r.status)}</div>
        <div class="meta" style="margin-top:4px"><span>${esc(r.bizName || r.targetName || r.targetValue)}</span><span>·</span><span>${esc(L(r.categoryAr, r.categoryEn))}</span><span>·</span><span>${esc(r.submittedAt)}</span></div>
        <p class="small" style="margin:8px 0">${esc(r.description || '')}</p>
        <div class="meta"><span>${L('مقدّم البلاغ', 'Filed by')}: ${esc(r.reporter || r.reporterAr || '—')}</span><span>·</span><span>${L('أدلة', 'Evidence')}: ${r.evidenceCount || (r.evidence || []).length}</span></div>
        <div class="row" style="margin-top:10px">
          <button class="btn btn-ghost btn-sm" data-mod="approve" data-id="${esc(r.id)}" data-code="${esc(r.code)}">${L('قبول ونشر', 'Approve and publish')}</button>
          <button class="btn btn-ghost btn-sm" data-mod="info" data-id="${esc(r.id)}" data-code="${esc(r.code)}">${L('طلب معلومات', 'Request more info')}</button>
          <button class="btn btn-danger btn-sm" data-mod="reject" data-id="${esc(r.id)}" data-code="${esc(r.code)}">${L('رفض', 'Reject')}</button>
          <span class="small muted">${r.local ? L('بلاغ محلي', 'Local report') : L('بلاغ تجريبي', 'Sample report')}</span>
        </div>
      </div>`).join('') : `<div class="empty"><p class="small muted">${L('مفيش بلاغات في القائمة.', 'The queue is empty.')}</p></div>`}
    </div>
  </section>
  <section class="section">
    <div class="section-head"><h2>${L('سجل التدقيق', 'Audit log')}</h2><span class="small muted">${STATE.audit.length}</span></div>
    <div class="card flat" style="padding:6px 14px">
      ${log.length ? `<div class="kv">${log.map((a) => `<div><dt>${fmtDateTime(a.at)}<br><span class="small">${esc(a.actor)} (${esc(a.role)})</span></dt><dd>${esc(a.action)}<br><span class="small muted">${esc(a.target)}</span></dd></div>`).join('')}</div>` : `<p class="small muted" style="padding:10px 0">${L('السجل فاضي.', 'The log is empty.')}</p>`}
    </div>
  </section>`;
}

/* ---------- static pages ---------- */
function viewFaq() {
  return `<h1>${L('الأسئلة الشائعة', 'Frequently asked questions')}</h1>
  <div class="section">${ETQ_DATA.faq.map((f) => `<details><summary>${esc(L(f.qAr, f.qEn))}</summary><div class="body">${esc(L(f.aAr, f.aEn))}</div></details>`).join('')}</div>`;
}
function viewPrivacy() {
  return `<h1>${L('سياسة الخصوصية', 'Privacy policy')}</h1>
  <p class="lead">${L('باختصار: بنجمع أقل قدر لازم عشان الفحص يشتغل، وكل بلاغ بيظهر باسم صاحبه، والأدلة مش بتتعرض للعامة.', 'In short: we collect the minimum needed for a check, every report carries its author, and evidence is not shown publicly.')}</p>
  <div class="section stack">
    <div class="card"><h2 style="font-size:1.05rem">${L('اللي بنجمعه', 'What we collect')}</h2><ul class="small" style="margin:0;padding-inline-start:18px">
      <li>${L('المُعرِّف اللي بتدخله للفحص (رقم، رابط، اسم).', 'The identifier you enter for a check (number, link, name).')}</li>
      <li>${L('لو قدّمت بلاغ: وصف الواقعة، الأدلة اللي ترفعها، وتاريخ التقديم، واسم العرض بتاعك.', 'If you file a report: the description, the evidence you upload, the date, and your display handle.')}</li>
      <li>${L('سجل الإجراءات على البلاغ (مين عمل إيه وامتى).', 'The action log on a report (who did what, when).')}</li>
      <li>${L('بيانات تقنية أساسية لتشغيل الخدمة وحمايتها.', 'Basic technical data needed to run and protect the service.')}</li>
    </ul></div>
    <div class="card"><h2 style="font-size:1.05rem">${L('اللي مش بنجمعه', 'What we do not collect')}</h2><p class="small">${L('مش بنطلب كلمة سر حسابك البنكي، ولا أكواد OTP، ولا صور كروت الدفع. أي حد يطلب منك حاجة من دي فهو محتال.', 'We never ask for your bank password, OTP codes or card photos. Anyone who asks you for these is a fraudster.')}</p></div>
    <div class="card"><h2 style="font-size:1.05rem">${L('مين يشوف إيه', 'Who sees what')}</h2><ul class="small" style="margin:0;padding-inline-start:18px">
      <li>${L('العامة: البلاغات المنشورة بعد مراجعة، باسم العرض وتاريخ التقديم فقط.', 'Public: moderated, published reports, with the display handle and date only.')}</li>
      <li>${L('المراجعون: البلاغات والأدلة كاملة، لاتخاذ قرار النشر.', 'Moderators: full reports and evidence, to decide publication.')}</li>
      <li>${L('مفيش بيع بيانات ولا مشاركة مع معلنين.', 'No data selling and no sharing with advertisers.')}</li>
    </ul></div>
    <div class="card"><h2 style="font-size:1.05rem">${L('حقوقك', 'Your rights')}</h2><p class="small">${L('تقدر تطلب نسخة من بياناتك، تصحّحها، أو تحذف بلاغك. الحذف بيتنفّذ على المحتوى المنشور، ويسيب أثرًا في سجل التدقيق لأن السجل هو ضمانة الأطراف.', 'You can request a copy of your data, correct it, or delete your report. Deletion removes the published content and leaves an audit entry, because that log protects all parties.')}</p></div>
    <div class="card"><h2 style="font-size:1.05rem">${L('الاحتفاظ', 'Retention')}</h2><p class="small">${L('البلاغات المرفوضة بتُحذف أدلتها بعد ٩٠ يومًا. البلاغات المنشورة بتفضل ما دامت مفيدة، وبتتراجع سنويًا.', 'Evidence on rejected reports is deleted after 90 days. Published reports stay while useful and are reviewed yearly.')}</p></div>
    <div class="card"><h2 style="font-size:1.05rem">${L('حالة النسخة الحالية', 'Status of this build')}</h2><p class="small">${L('مفيش خادم متصل، فكل ما تكتبه هنا بيتحفظ على جهازك بس. لما يتربط الخادم، السياسة دي بتتطبق فعليًا على التخزين.', 'No server is connected, so everything you enter here stays on your device. Once the server is connected, this policy applies to storage in practice.')}</p></div>
  </div>`;
}
function viewTerms() {
  return `<h1>${L('شروط الاستخدام', 'Terms of use')}</h1>
  <div class="section stack">
    <div class="card"><h2 style="font-size:1.05rem">${L('إيه اللي بتعمله المنصة', 'What the platform does')}</h2><p class="small">${L('بتجمع بيانات معلنة عن الأنشطة، وبتنقل بلاغات المستخدمين بأسمائهم، وبتعرض مؤشرات مع أسبابها ومصادرها وتاريخ آخر تحقق. مش جهة تحقيق، ومش بديل عن الشرطة أو جهاز حماية المستهلك.', 'It gathers published business data, relays user reports under their authors, and shows indicators with their reasons, sources and last-checked dates. It is not an investigating body and not a substitute for the police or the consumer agency.')}</p></div>
    <div class="card"><h2 style="font-size:1.05rem">${L('ما لا تعنيه النتائج', 'What results do not mean')}</h2><p class="small">${L('«مؤشرات مطمئنة» مش ضمان. «مؤشرات خطر» مش إدانة. «معلومات غير كافية» مش اتهام. مفيش نتيجة هنا تُقرأ كحكم على أي شخص أو نشاط.', '“Reassuring indicators” is not a guarantee. “Warning indicators” is not a conviction. “Insufficient information” is not an accusation. No result here reads as a ruling on any person or business.')}</p></div>
    <div class="card"><h2 style="font-size:1.05rem">${L('مسؤوليتك', 'Your responsibility')}</h2><ul class="small" style="margin:0;padding-inline-start:18px">
      <li>${L('البلاغ الكاذب أو المقدَّم بنية الإضرار ممنوع، وبيتعرض للحذف وحجب الحساب، وممكن يكون مسؤولية قانونية عليك.', 'A false report, or one filed to harm someone, is prohibited: it is removed, the account is blocked, and it may be your legal liability.')}</li>
      <li>${L('البلاغ بيتعرض باسمك أو باسمك المستعار — فاكتب اللي تقدر تثبته.', 'A report shows under your name or handle — write what you can support.')}</li>
      <li>${L('متحوّلش فلوس لرقم لمجرد إنه مش موجود في المنصة.', 'Do not send money to a number just because it is absent from the platform.')}</li>
    </ul></div>
    <div class="card"><h2 style="font-size:1.05rem">${L('حق الرد', 'Right of reply')}</h2><p class="small">${L('صاحب أي نشاط يقدر يعترض على أي بلاغ ويطلب تصحيح بياناته. الاعتراض بيتسجّل باسمه جانب البلاغ، وبيتراجع بنفس المسار، والنتيجة بتتسجّل في سجل التدقيق.', 'Any business owner can object to any report and ask for corrections. The objection is recorded under their name next to the report, reviewed the same way, and the outcome is logged.')}</p></div>
    <div class="card"><h2 style="font-size:1.05rem">${L('القانون والتعديلات', 'Law and changes')}</h2><p class="small">${L('تُفسَّر الشروط وفق القانون المصري. أي تعديل جوهري بيتم الإعلان عنه قبل تطبيقه.', 'These terms are governed by Egyptian law. Material changes are announced before they apply.')}</p></div>
  </div>`;
}
function view404() {
  return `<div class="empty"><h1>${L('الصفحة غير موجودة', 'Page not found')}</h1><p class="small muted">${L('الرابط غلط أو الصفحة اتغيّرت.', 'The link is wrong or the page moved.')}</p><a class="btn btn-primary" href="#/">${L('الرئيسية', 'Home')}</a></div>`;
}

/* ---------- bindings ---------- */
function reportCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (n) => Array.from({ length: n }, () => A[Math.floor(Math.random() * A.length)]).join('');
  return `ETQ-${part(4)}-${part(4)}`;
}
function bindView(r) {
  const on = (sel, ev, fn) => { const el = $(sel); if (el) el.addEventListener(ev, fn); };

  on('#home-search', 'submit', (e) => { e.preventDefault(); const v = $('#q').value.trim(); if (v) go('/results?q=' + encodeURIComponent(v)); });
  on('#search-form', 'submit', (e) => { e.preventDefault(); const v = $('#sq').value.trim(); if (v) go('/results?q=' + encodeURIComponent(v)); });
  const sq = $('#sq');
  if (sq) sq.addEventListener('input', () => {
    const q = normalizeQuery(sq.value);
    const d = $('#detect');
    if (!q.value) { d.textContent = L('هنكتشف نوع المُعرِّف تلقائيًا.', 'We detect the identifier type automatically.'); return; }
    d.innerHTML = `<span class="badge ok">${esc(typeLabel(q.type))}</span> <span class="badge">${L('بعد التنسيق', 'Normalised')}: ${esc(q.value)}</span>`;
  });

  const ev = $('#evidence');
  if (ev) ev.addEventListener('change', () => {
    const files = Array.from(ev.files || []);
    $('#evidence-list').innerHTML = files.length
      ? files.map((f) => `<div>• ${esc(f.name)} — ${(f.size / 1024).toFixed(0)} KB</div>`).join('') + `<div class="small muted" style="margin-top:6px">${L('الأسماء اتسجّلت فقط، والملفات نفسها لم تُرفع.', 'Names recorded only; the files themselves were not uploaded.')}</div>`
      : L('الملفات مش بتترفع لأي مكان في النسخة دي — بيتسجّل اسم كل ملف وحجمه بس.', 'Files are not uploaded anywhere in this build — only each file name and size is recorded.');
  });

  on('#report-form', 'submit', (e) => {
    e.preventDefault();
    if (INTAKE_CLOSED) { render(); return; }
    const f = e.target;
    const msg = $('#report-msg');
    const value = f.targetValue.value.trim();
    const desc = f.description.value.trim();
    if (!value || !desc || !f.consent.checked) {
      msg.innerHTML = `<div class="notice warn">${ICON.alert}<div>${L('لازم تكتب المُعرِّف والوصف، وتوافق على الإقرار.', 'You need the identifier, the description, and the confirmation.')}</div></div>`;
      return;
    }
    const catIdx = f.category.value;
    const isObj = catIdx === 'obj';
    const cat = isObj ? { ar: 'اعتراض على بلاغ', en: 'Objection to a report' } : CATEGORIES[Number(catIdx)];
    const reporter = f.handle.value.trim() || (STATE.session ? STATE.session.handle : L('مستخدم بدون حساب', 'User without an account'));
    const rep = {
      id: uid('rep'), code: reportCode(), submittedAt: nowISO(),
      targetType: f.targetType.value, targetValue: value, targetName: f.targetName.value.trim(),
      categoryAr: cat.ar, categoryEn: cat.en, description: desc,
      evidence: Array.from(f.evidence.files || []).map((x) => ({ name: x.name, size: x.size })),
      reporter, status: 'local_draft',
      trail: [{ ar: 'تم الحفظ على الجهاز (لم يُرسل لأي مراجع)', en: 'Saved on this device (not sent to any reviewer)', at: nowISO(), by: reporter }]
    };
    const files = Array.from(f.evidence.files || []);
    const submitServer = window.SB && SB.connected && SB.user();
    if (submitServer) {
      msg.innerHTML = `<div class="notice info">${ICON.info}<div>${L('جاري الإرسال إلى الخادم…', 'Sending to the server…')}</div></div>`;
      (async () => {
        try {
          const created = await SB.createReport(rep);
          let uploaded = 0;
          for (const file of files) {
            try { await SB.uploadEvidence(created.id, file); uploaded++; } catch (e) { console.warn(e); }
          }
          audit(isObj ? 'objection.created' : 'report.created.server', rep.code, value);
          go('/report/track?code=' + encodeURIComponent(rep.code) + '&uploaded=' + uploaded);
        } catch (err) {
          msg.innerHTML = `<div class="notice warn">${ICON.alert}<div>${L('ما تمّش الإرسال: ', 'Submission failed: ')}${esc(err.message)}</div></div>`;
        }
      })();
      return;
    }
    STATE.reports.unshift(rep);
    if (isObj) STATE.objections.unshift({ code: rep.code, at: rep.submittedAt, targetValue: value });
    audit(isObj ? 'objection.created' : 'report.created.local', rep.code, value);
    save();
    go('/report/track?code=' + encodeURIComponent(rep.code));
  });

  on('#track-form', 'submit', (e) => { e.preventDefault(); const c = $('#code').value.trim().toUpperCase(); go('/report/track?code=' + encodeURIComponent(c)); });

  on('#incident-form', 'submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const g = (n) => (f[n] && f[n].value ? f[n].value.trim() : '');
    const out = $('#incident-out');
    out.innerHTML = `<div class="card">
      <div class="notice caution">${ICON.info}<div>${L('ملخص أدلة من إعداد المستخدم — ليس محضرًا شرطيًا ولا بلاغًا رسميًا.', 'User-prepared evidence summary — not a police report and not an official filing.')}</div></div>
      <h2 style="font-size:1.1rem;margin-top:14px">${L('ملخص الواقعة', 'Incident summary')}</h2>
      <div class="kv">
        <div><dt>${L('الاسم', 'Name')}</dt><dd>${esc(g('name') || '—')}</dd></div>
        <div><dt>${L('رقم التواصل', 'Contact')}</dt><dd dir="ltr">${esc(g('phone') || '—')}</dd></div>
        <div><dt>${L('تاريخ الواقعة', 'Date')}</dt><dd>${esc(g('date') || '—')}</dd></div>
        <div><dt>${L('بيانات البائع', 'Seller details')}</dt><dd>${esc(g('seller') || '—')}</dd></div>
        <div><dt>${L('المبلغ', 'Amount')}</dt><dd>${esc(g('amount') || '—')}</dd></div>
        <div><dt>${L('طريقة الدفع', 'Payment method')}</dt><dd>${esc(g('pay') || '—')}</dd></div>
      </div>
      <h3 style="font-size:.98rem;margin-top:14px">${L('اللي حصل', 'What happened')}</h3>
      <p class="small">${esc(g('story') || '—')}</p>
      <h3 style="font-size:.98rem">${L('الأدلة', 'Evidence')}</h3>
      <p class="small">${esc(g('evidence') || '—')}</p>
      <div class="small muted">${L('أُعدّ بتاريخ', 'Prepared')}: ${fmtDateTime(nowISO())} — ${L('اتأكد', 'Et2aked')}</div>
      <div class="row no-print" style="margin-top:14px"><button class="btn btn-primary" onclick="window.print()">${L('اطبع أو احفظ PDF', 'Print or save as PDF')}</button></div>
    </div>`;
    audit('incident.summary.generated', g('seller'), '');
  });

  on('#analyze-form', 'submit', (e) => {
    e.preventDefault();
    $('#analyze-out').innerHTML = `<div class="notice warn">${ICON.alert}<div><b>${L('لا توجد نتيجة.', 'No result.')}</b> ${L('التحليل بالذكاء الاصطناعي غير متصل، ومش هنعرض نتيجة وهمية. النص اللي كتبته فضل على جهازك.', 'AI analysis is not connected and we will not show an invented result. The text you entered stayed on your device.')}</div></div>`;
  });

  on('#auth-form', 'submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const email = f.email.value.trim();
    const pass = f.password.value;
    const handle = f.handle ? f.handle.value.trim() : '';
    const msg = $('#auth-msg');
    if (!window.SB || !SB.connected) {
      msg.innerHTML = `<div class="notice caution">${ICON.alert}<div>${L('الخادم غير متصل.', 'The server is not connected.')}</div></div>`;
      return;
    }
    if (!email || pass.length < 6) {
      msg.innerHTML = `<div class="notice warn">${ICON.alert}<div>${L('اكتب بريدًا صحيحًا وكلمة سر ٦ أحرف على الأقل.', 'Enter a valid email and a password of at least 6 characters.')}</div></div>`;
      return;
    }
    msg.innerHTML = `<div class="notice info">${ICON.info}<div>${L('جاري التنفيذ…', 'Working…')}</div></div>`;
    try {
      if (f.dataset.tab === 'register' || document.body.dataset.authtab === 'register' || !!f.handle) {
        await SB.signUp(email, pass, handle || email.split('@')[0]);
      } else {
        await SB.signIn(email, pass);
      }
      STATE.session = { handle: SB.displayName() };
      save();
      msg.innerHTML = `<div class="notice ok">${ICON.check}<div>${L('تم. تم تسجيل الدخول.', 'Done. You are signed in.')}</div></div>`;
      audit('auth.signin', email, '');
      setTimeout(() => go('/dashboard'), 600);
    } catch (err) {
      msg.innerHTML = `<div class="notice warn">${ICON.alert}<div>${esc(err.message)}</div></div>`;
    }
  });

  $$('[data-mod]').forEach((b) => b.addEventListener('click', () => {
    const id = b.getAttribute('data-id'), code = b.getAttribute('data-code'), action = b.getAttribute('data-mod');
    const rep = STATE.reports.find((x) => x.id === id || x.code === code);
    const map = { approve: { ar: 'قبول ونشر', en: 'Approve and publish' }, info: { ar: 'طلب معلومات إضافية', en: 'Request more info' }, reject: { ar: 'رفض', en: 'Reject' } };
    if (rep) {
      rep.status = action === 'approve' ? 'published' : action === 'info' ? 'needs_info' : 'rejected';
      rep.trail = (rep.trail || []).concat([{ ar: `إجراء معاينة: ${map[action].ar}`, en: `Preview action: ${map[action].en}`, at: nowISO(), by: 'admin-preview' }]);
      rep.modNote = L('إجراء معاينة على الجهاز — لم يمر بمراجعة حقيقية ولم يُنشر لأي مستخدم.', 'Preview action on this device — no real moderation took place and nothing was published.');
    }
    audit('moderation.' + action + '.preview', code, rep ? rep.status : 'demo');
    save();
    render();
  }));
}

/* ---------- boot ---------- */
$('#theme-btn').addEventListener('click', () => {
  STATE.theme = STATE.theme === 'dark' ? 'light' : 'dark'; save(); applyPrefs();
});
$('#lang-btn').addEventListener('click', () => {
  STATE.lang = STATE.lang === 'ar' ? 'en' : 'ar'; save(); applyPrefs(); render();
});
window.addEventListener('hashchange', render);
applyPrefs();
if (!location.hash) location.replace('#/');
render();

/* ---------- server-backed views (Supabase) ---------- */
async function hydrateServerViews(r, params) {
  const main = $('#main');
  const signedIn = !!(window.SB && SB.user());

  if (r.name === '/dashboard') {
    if (!signedIn) {
      main.innerHTML = `
      <h1>${L('حسابي', 'My account')}</h1>
      <div class="notice info">${ICON.info}<div>${L('الخادم متصل. سجّل الدخول عشان تشوف بلاغاتك المحفوظة في قاعدة البيانات.', 'The server is connected. Sign in to see the reports stored in the database.')}</div></div>
      <div class="row section"><a class="btn btn-primary" href="#/auth?tab=login">${L('تسجيل الدخول', 'Sign in')}</a><a class="btn btn-ghost" href="#/auth?tab=register">${L('حساب جديد', 'Create account')}</a></div>`;
      return;
    }
    main.innerHTML = `<h1>${L('حسابي', 'My account')}</h1><div class="card soft"><div class="row between"><div><b>${esc(SB.displayName())}</b><div class="small muted">${esc(SB.user().email)}</div></div><button class="btn btn-ghost btn-sm" data-signout>${L('خروج', 'Sign out')}</button></div></div><div id="db-reports" class="section"><div class="card soft small muted">${L('بجيب بلاغاتك…', 'Loading your reports…')}</div></div>`;
    bindSignOut();
    try {
      const rows = await SB.myReports();
      const published = rows.filter((x) => x.status === 'published').length;
      const review = rows.filter((x) => x.status === 'submitted' || x.status === 'under_review').length;
      $('#db-reports').innerHTML = `
        <div class="grid3">
          <div class="card pad-sm"><div class="small muted">${L('بلاغاتك', 'Your reports')}</div><div style="font-size:1.6rem;font-weight:900">${rows.length}</div></div>
          <div class="card pad-sm"><div class="small muted">${L('منشورة', 'Published')}</div><div style="font-size:1.6rem;font-weight:900">${published}</div></div>
          <div class="card pad-sm"><div class="small muted">${L('قيد المراجعة', 'Under review')}</div><div style="font-size:1.6rem;font-weight:900">${review}</div></div>
        </div>
        <div class="section-head" style="margin-top:18px"><h2>${L('بلاغاتي', 'My reports')}</h2><a class="small" href="#/report/new">${L('بلاغ جديد', 'New report')}</a></div>
        ${rows.length ? `<div class="list">${rows.map((x) => `<a class="item" style="display:block;color:inherit;text-decoration:none" href="#/report/track?code=${encodeURIComponent(x.code)}">
          <div class="row between"><b>${esc(x.code)}</b>${statusBadge(x.status)}</div>
          <div class="meta" style="margin-top:4px"><span>${esc(x.category)}</span><span>·</span><span>${fmtDate(x.created_at)}</span><span>·</span><span>${esc(x.target_value)}</span></div>
        </a>`).join('')}</div>` : `<div class="empty"><p class="small muted">${L('مفيش بلاغات لسه.', 'No reports yet.')}</p><a class="btn btn-primary" href="#/report/new">${L('قدّم أول بلاغ', 'File your first report')}</a></div>`}`;
    } catch (e) {
      $('#db-reports').innerHTML = `<div class="notice warn">${ICON.alert}<div>${esc(e.message)}</div></div>`;
    }
    return;
  }

  if (r.name === '/admin') {
    if (!signedIn) {
      main.innerHTML = `<h1>${L('لوحة الإدارة', 'Admin dashboard')}</h1><div class="notice caution">${ICON.alert}<div>${L('الصلاحية الإدارية بتتفرض على الخادم. سجّل الدخول بحساب مراجع.', 'Admin rights are enforced server-side. Sign in with a moderator account.')}</div></div><a class="btn btn-primary" href="#/auth?tab=login">${L('تسجيل الدخول', 'Sign in')}</a>`;
      return;
    }
    try {
      const rows = await SB.queue();
      main.innerHTML = `
      <h1>${L('لوحة الإدارة', 'Admin dashboard')}</h1>
      <div class="notice info">${ICON.info}<div>${L('متصل بقاعدة البيانات. القرارات هنا بتتكتب في reports و moderation_actions و audit_log، والصلاحية محكومة بسياسات RLS على الخادم.', 'Connected to the database. Decisions here write to reports, moderation_actions and audit_log, and permissions are enforced by RLS on the server.')}</div></div>
      <div class="section-head" style="margin-top:16px"><h2>${L('قائمة المراجعة', 'Moderation queue')}</h2><span class="small muted">${rows.length}</span></div>
      <div class="list">${rows.length ? rows.map((x) => `<div class="item">
        <div class="row between"><b>${esc(x.code)}</b>${statusBadge(x.status)}</div>
        <div class="meta" style="margin-top:4px"><span>${esc(x.target_type)}: ${esc(x.target_value)}</span><span>·</span><span>${esc(x.category)}</span><span>·</span><span>${fmtDate(x.created_at)}</span></div>
        <p class="small" style="margin:8px 0">${esc(x.description)}</p>
        <div class="meta"><span>${L('مقدّم البلاغ', 'Filed by')}: ${esc(x.reporter_handle)}</span></div>
        <div class="row" style="margin-top:10px">
          <button class="btn btn-ghost btn-sm" data-sbmod="approve" data-id="${esc(x.id)}">${L('قبول ونشر', 'Approve and publish')}</button>
          <button class="btn btn-ghost btn-sm" data-sbmod="info" data-id="${esc(x.id)}">${L('طلب معلومات', 'Request more info')}</button>
          <button class="btn btn-danger btn-sm" data-sbmod="reject" data-id="${esc(x.id)}">${L('رفض', 'Reject')}</button>
        </div></div>`).join('') : `<div class="empty"><p class="small muted">${L('مفيش بلاغات مستنية المراجعة.', 'Nothing waiting for review.')}</p></div>`}</div>
      <div id="mod-msg" class="section"></div>`;
      $$('[data-sbmod]').forEach((b) => b.addEventListener('click', async () => {
        b.disabled = true;
        try {
          await SB.moderate(b.getAttribute('data-id'), b.getAttribute('data-sbmod'), L('قرار من لوحة الإدارة', 'Decision from the admin dashboard'));
          $('#mod-msg').innerHTML = `<div class="notice ok">${ICON.check}<div>${L('تم حفظ القرار في قاعدة البيانات.', 'The decision is saved in the database.')}</div></div>`;
          hydrateServerViews(r, params);
        } catch (err) {
          $('#mod-msg').innerHTML = `<div class="notice warn">${ICON.alert}<div>${esc(err.message)}</div></div>`;
          b.disabled = false;
        }
      }));
    } catch (e) {
      main.innerHTML = `<h1>${L('لوحة الإدارة', 'Admin dashboard')}</h1><div class="notice warn">${ICON.alert}<div>${L('الخادم رفض الطلب: ', 'The server refused: ')}${esc(e.message)}</div></div>`;
    }
    return;
  }

  if (r.name === '/report/track') {
    const code = (params.get('code') || '').trim().toUpperCase();
    if (!code) return;
    const uploaded = params.get('uploaded');
    if (!signedIn) {
      main.innerHTML = `<h1>${L('متابعة بلاغ', 'Track a report')}</h1>
      <div class="notice info">${ICON.info}<div>${L('البلاغ محفوظ على الخادم. سجّل الدخول بنفس الحساب اللي قدّمت بيه عشان تشوف حالته.', 'The report is stored on the server. Sign in with the account that filed it to see its status.')}</div></div>
      <form id="track-form" class="card searchbar"><div><label for="code">${L('كود البلاغ', 'Report code')}</label><input id="code" name="code" type="text" value="${esc(code)}" placeholder="ETQ-XXXX-XXXX"></div><button class="btn btn-primary" type="submit" style="align-self:end">${L('اعرض', 'Show')}</button></form>
      <div class="row section"><a class="btn btn-primary" href="#/auth?tab=login">${L('تسجيل الدخول', 'Sign in')}</a></div>`;
      on('#track-form', 'submit', (ev) => { ev.preventDefault(); go('/report/track?code=' + encodeURIComponent($('#code').value.trim().toUpperCase())); });
      return;
    }
    try {
      const rec = await SB.reportByCode(code);
      if (!rec) {
        main.innerHTML = `<h1>${L('متابعة بلاغ', 'Track a report')}</h1><div class="empty"><p>${L('مفيش بلاغ بالكود ده على حسابك.', 'No report with that code on your account.')}</p><a class="btn btn-ghost" href="#/dashboard">${L('حسابي', 'My account')}</a></div>`;
        return;
      }
      main.innerHTML = `
      <h1>${L('متابعة بلاغ', 'Track a report')}</h1>
      ${uploaded !== null ? `<div class="notice ok">${ICON.check}<div>${L(`تم إرسال البلاغ للخادم، وترفع ${uploaded} ملف دليل.`, `The report reached the server; ${uploaded} evidence file(s) uploaded.`)}</div></div>` : ''}
      <div class="card section">
        <div class="row between"><h2 style="margin:0;font-size:1.1rem">${esc(rec.code)}</h2>${statusBadge(rec.status)}</div>
        <div class="meta" style="margin:6px 0 12px"><span>${L('مقدّم البلاغ', 'Filed by')}: ${esc(rec.reporter_handle)}</span><span>·</span><span>${fmtDateTime(rec.created_at)}</span><span>·</span><span>${esc(rec.category)}</span></div>
        <p class="small">${esc(rec.description)}</p>
        <div class="kv" style="margin-top:10px">
          <div><dt>${L('المُعرِّف', 'Identifier')}</dt><dd>${esc(rec.target_type)}: ${esc(rec.target_value)}</dd></div>
          <div><dt>${L('الحالة', 'Status')}</dt><dd>${esc(rec.status)}</dd></div>
          ${rec.published_at ? `<div><dt>${L('تاريخ النشر', 'Published')}</dt><dd>${fmtDate(rec.published_at)}</dd></div>` : ''}
        </div>
        ${rec.mod_note ? `<div class="notice info" style="margin-top:12px">${ICON.info}<div>${esc(rec.mod_note)}</div></div>` : ''}
        <div class="small muted" style="margin-top:12px">${L('مفيش نشر قبل المراجعة. لو انشر، بيظهر باسمك المستعار مع تاريخه وأدلته.', 'Nothing is public before moderation. If published, it shows under your handle with its date and evidence.')}</div>
      </div>`;
    } catch (e) {
      main.innerHTML = `<h1>${L('متابعة بلاغ', 'Track a report')}</h1><div class="notice warn">${ICON.alert}<div>${esc(e.message)}</div></div>`;
    }
    return;
  }

  if (r.name === '/results') {
    const q = normalizeQuery((params.get('q') || ''));
    if (!q.value) return;
    try {
      const rows = await SB.publishedReportsFor(q.type, q.value);
      if (!rows || !rows.length) return;
      const box = document.createElement('section');
      box.className = 'section';
      box.innerHTML = `<div class="section-head"><h2>${L('بلاغات منشورة عن المُعرِّف ده', 'Published reports for this identifier')}</h2><span class="small muted">${rows.length}</span></div>
      <div class="list">${rows.map((x) => `<div class="item">
        <div class="row between"><span class="badge">${L('بلاغ من مستخدم', 'Report from a user')}</span><span class="badge ok">${L('منشور بعد مراجعة', 'Published after moderation')}</span></div>
        <p class="small" style="margin:8px 0 6px">${esc(x.description)}</p>
        <div class="meta"><span>${L('مقدّم البلاغ', 'Filed by')}: ${esc(x.reporter_handle)}</span><span>·</span><span>${fmtDate(x.published_at)}</span><span>·</span><span>${esc(x.category)}</span><span>·</span><span>${L('أدلة', 'Evidence')}: ${x.evidence_count}</span></div>
      </div>`).join('')}</div>`;
      main.appendChild(box);
    } catch (e) { /* silent: no published reports */ }
  }
}
function bindSignOut() {
  const b = document.querySelector('[data-signout]');
  if (b) b.addEventListener('click', () => { SB.signOut(); STATE.session = null; save(); go('/'); render(); });
}
