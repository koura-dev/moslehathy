/* =========================================================================
   المصلحتي — طبقة التطبيق المشتركة
   - هيدر وفوتر وبار موبايل واحد لكل الصفحات (مفيش تكرار في HTML)
   - الوضع الليلي/النهاري
   - مخزن البيانات: Supabase لو المفاتيح متظبطة، وإلا مخزن محلي للمعاينة
   - كل النصوص بتترسم بـ textContent (حماية من XSS)
   ========================================================================= */
(function () {
  'use strict';
  var OAUTH_PAIR = null;
  try { OAUTH_PAIR = captureEarly(); } catch (e) {}

  /* ---------------------------------------------------------------- utils */
  function captureEarly() {
    if (!/access_token=/.test(location.hash || '')) return null;
    var h = new URLSearchParams(location.hash.replace(/^#/, ''));
    var at = h.get('access_token');
    if (!at) return null;
    try { sessionStorage.setItem('moslehathy.oauth', JSON.stringify({ at: at, rt: h.get('refresh_token') || '' })); } catch (e) {}
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    return { at: at, rt: h.get('refresh_token') || '' };
  }

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function icon(name, cls) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    if (cls) svg.setAttribute('class', cls);
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }
  function param(name) {
    return new URLSearchParams(location.search).get(name) || '';
  }
  function go(url) { location.href = url; }
  var CFG = window.MOS_CONFIG || {};

  /* --------------------------------------------------------------- icons */
  var SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true"><defs>' +
    '<symbol id="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></symbol>' +
    '<symbol id="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></symbol>' +
    '<symbol id="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></symbol>' +
    '<symbol id="i-home" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/><path d="M9.5 20v-5h5v5"/></symbol>' +
    '<symbol id="i-grid" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/></symbol>' +
    '<symbol id="i-user" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.9-3.6 3.9-5.4 7.5-5.4s6.6 1.8 7.5 5.4"/></symbol>' +
    '<symbol id="i-list" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.2" fill="currentColor" stroke="none"/></symbol>' +
    '<symbol id="i-star" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 17l-5.3 2.8 1.1-5.9L3.5 9.8l5.9-.8z"/></symbol>' +
    '<symbol id="i-shield" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7 3v5.5c0 4.3-2.9 7.7-7 9.5-4.1-1.8-7-5.2-7-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></symbol>' +
    '<symbol id="i-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></symbol>' +
    '<symbol id="i-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/></symbol>' +
    '<symbol id="i-phone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v14A1.5 1.5 0 0 1 17 20.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M10.5 17.5h3" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-mail" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.4"/><path d="m4 7 8 5.5L20 7"/></symbol>' +
    '<symbol id="i-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4.5" y="10" width="15" height="10" rx="2.4"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/></symbol>' +
    '<symbol id="i-calendar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="16" rx="2.4"/><path d="M3.5 10h17M8 3v4M16 3v4"/></symbol>' +
    '<symbol id="i-wrench" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 3.5a5.2 5.2 0 0 0-4.4 7.8L3.6 17.8a2 2 0 0 0 2.8 2.8l6.5-6.5a5.2 5.2 0 0 0 6.6-6.6l-2.9 2.9-2.6-.7-.7-2.6z"/></symbol>' +
    '<symbol id="i-plumb" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h6a4 4 0 0 1 4 4v9"/><path d="M4 4v6M18 20h3"/><path d="M14 11h4a2 2 0 0 0 2-2V7"/></symbol>' +
    '<symbol id="i-elec" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M13.5 2.5 5 14h6l-1.5 7.5L19 9.5h-6z"/></symbol>' +
    '<symbol id="i-ac" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="8" rx="2.4"/><path d="M6 8h12"/><path d="M6.5 15.5c0 2 1.5 2 1.5 4M12 15c0 2.2 1.6 2.2 1.6 4.5M17.5 15.5c0 2 1.5 2 1.5 4"/></symbol>' +
    '<symbol id="i-carp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 20 4"/><path d="M6.5 4h4L4 10.5V6.5A2.5 2.5 0 0 1 6.5 4z"/><path d="M17.5 20h-4L20 13.5v4A2.5 2.5 0 0 1 17.5 20z"/></symbol>' +
    '<symbol id="i-paint" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="12" height="7" rx="1.8"/><path d="M15 6.5h3.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H12a2 2 0 0 0-2 2v1.5"/><rect x="8.5" y="17" width="3" height="4" rx="1.2"/></symbol>' +
    '<symbol id="i-alu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 12h17M12 3.5v17"/></symbol>' +
    '<symbol id="i-plaster" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V9l8-5 8 5v11"/><path d="M4 14h16"/></symbol>' +
    '<symbol id="i-clean" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6l1 6H8z"/><path d="M12 9v6"/><path d="M6 21c0-3.3 2.7-6 6-6s6 2.7 6 6z"/></symbol>' +
    '<symbol id="i-info" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.4"/></symbol>' +
    '<symbol id="i-alert" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.8 21 19.5H3z"/><path d="M12 9.5v4.2M12 16.6v.4"/></symbol>' +
    '<symbol id="i-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></symbol>' +
    '<symbol id="i-logout" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4.5h3A1.5 1.5 0 0 1 19.5 6v12a1.5 1.5 0 0 1-1.5 1.5h-3"/><path d="M10 8 6 12l4 4M6 12h8"/></symbol>' +
    '<symbol id="i-edit" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L20 8l-4-4L4 16z"/></symbol>' +
    '<symbol id="i-card" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.4"/><path d="M3 10h18"/></symbol>' +
    '<symbol id="i-help" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.2 1-1.2 1.9M12 17v.3"/></symbol>' +
    '<symbol id="i-chat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1.4-5.2A8.5 8.5 0 1 1 21 11.5z"/></symbol>' +
    '<symbol id="i-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></symbol>' +
    '</defs></svg>';

  /* --------------------------------------------------------------- theme */
  var THEME_KEY = 'moslehathy.theme';
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var dark = theme === 'dark';
    var t = $('#themeToggle');
    if (t) t.setAttribute('aria-checked', dark ? 'true' : 'false');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0B1220' : '#0F172A');
  }
  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
  }


  /* ---------------------------------------------------------------- toast */
  var toastTimer = null;
  function toast(msg, kind, retry) {
    var box = $('#app-toast');
    if (!box) return;
    box.textContent = '';
    var t = el('div', 'toast show' + (kind === 'error' ? ' error' : ''));
    t.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    t.appendChild(icon(kind === 'error' ? 'alert' : 'check'));
    t.appendChild(el('span', null, msg));
    if (retry) {
      var b = el('button', 'toast-retry', 'حاول تاني');
      b.type = 'button';
      b.addEventListener('click', function () { t.remove(); retry(); });
      t.appendChild(b);
    }
    box.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, retry ? 8000 : 3600);
  }
  function fail(err, retry) {
    var msg = typeof err === 'string' ? err : (err && err.message) || 'حصل خطأ غير متوقع. جرّب تاني.';
    toast(msg, 'error', retry);
  }
  function busy(btn, text) {
    if (!btn) return function () {};
    var old = btn.textContent, w = btn.style.minWidth;
    btn.disabled = true; btn.style.minWidth = btn.offsetWidth + 'px'; btn.textContent = text || 'لحظة…';
    return function () { btn.disabled = false; btn.textContent = old; btn.style.minWidth = w; };
  }

  /* ------------------------------------------------------------------ api */
  /* كل الطلبات بتروح للـ Node API. مفيش أي مفتاح قاعدة بيانات في المتصفح. */
  var API_BASE = (CFG.apiBase || '').replace(/\/$/, '');
  function online() { return !!API_BASE; }

  function Session() {
    try { return JSON.parse(localStorage.getItem(CFG.storageKey || 'moslehathy.session')) || null; }
    catch (e) { return null; }
  }
  function setSession(s) {
    try {
      if (s) localStorage.setItem(CFG.storageKey || 'moslehathy.session', JSON.stringify(s));
      else localStorage.removeItem(CFG.storageKey || 'moslehathy.session');
    } catch (e) {}
  }
  function token() { var s = Session(); return s && s.access_token; }
  function currentUser() { var s = Session(); return s ? s.user : null; }

  function apiFetch(path, opts) {
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json' };
    var tk = token();
    if (tk) headers.Authorization = 'Bearer ' + tk;
    return fetch(API_BASE + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body != null ? JSON.stringify(opts.body) : undefined,
      credentials: 'omit'
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (json) {
        if (res.status === 401) {
          setSession(null);
          if (!/login|signup/.test(location.pathname)) {
            location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
          }
        }
        if (!res.ok) {
          var e = new Error((json && json.error && json.error.message) || 'حصل خطأ في الاتصال بالسيرفر. جرّب تاني.');
          e.status = res.status;
          e.code = json && json.error && json.error.code;
          e.details = json && json.error && json.error.details;
          throw e;
        }
        return json && json.data !== undefined ? json.data : json;
      });
    }, function () {
      var e = new Error('مفيش اتصال بالإنترنت. اتأكد من الشبكة وجرّب تاني.');
      e.offline = true;
      throw e;
    });
  }

  /* ------------------------------------------------------- demo adapter */
  /* بيشتغل بس لما apiBase فاضي، عشان المعاينة تفضل شغالة قبل النشر. */
  var DB_KEY = 'moslehathy.demo.v1';
  function db() {
    try { return JSON.parse(localStorage.getItem(DB_KEY)) || { users: [], bookings: [], session: null }; }
    catch (e) { return { users: [], bookings: [], session: null }; }
  }
  function saveDb(d) { try { localStorage.setItem(DB_KEY, JSON.stringify(d)); } catch (e) {} }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  var DEMO_CRAFTS = [
    { id: 'c1', slug: 'plumb', name_ar: 'سباكة', tagline_ar: 'تسليك مواسير، تركيب سخان، إصلاح تسريبات', icon: 'plumb', min_price_egp: 150, sort_order: 1 },
    { id: 'c2', slug: 'elec', name_ar: 'كهرباء', tagline_ar: 'أعطال، لوحات، تركيب إضاءة ومفاتيح', icon: 'elec', min_price_egp: 120, sort_order: 2 },
    { id: 'c3', slug: 'ac', name_ar: 'تكييف وتبريد', tagline_ar: 'تركيب، صيانة، تنظيف وحدات', icon: 'ac', min_price_egp: 250, sort_order: 3 },
    { id: 'c4', slug: 'carp', name_ar: 'نجارة', tagline_ar: 'أبواب، مطابخ، إصلاحات خشب', icon: 'carp', min_price_egp: 200, sort_order: 4 },
    { id: 'c5', slug: 'paint', name_ar: 'نقاشة ودهانات', tagline_ar: 'دهان حوائط، معجون، ورق حائط', icon: 'paint', min_price_egp: 180, sort_order: 5 },
    { id: 'c6', slug: 'alu', name_ar: 'ألومنيوم', tagline_ar: 'شبابيك، بلكونات، سلك وقطاعات', icon: 'alu', min_price_egp: 220, sort_order: 6 },
    { id: 'c7', slug: 'plaster', name_ar: 'محارة وترميم', tagline_ar: 'محارة، سيراميك، ترميم حوائط', icon: 'plaster', min_price_egp: 260, sort_order: 7 },
    { id: 'c8', slug: 'clean', name_ar: 'تنظيف', tagline_ar: 'شقق، سجاد، خزانات ومجالس', icon: 'clean', min_price_egp: 140, sort_order: 8 }
  ];
  function craftBy(slug) {
    for (var i = 0; i < DEMO_CRAFTS.length; i++) if (DEMO_CRAFTS[i].slug === slug) return DEMO_CRAFTS[i];
    return null;
  }
  function mkWorker(o) {
    var c = craftBy(o.craft);
    return {
      id: o.id, full_name: o.name, avatar_url: '', craft: { slug: c.slug, name_ar: c.name_ar, icon: c.icon },
      headline: o.headline, bio: o.bio, governorate: o.gov, area: o.area, rating: o.rate, rating_count: o.reviews_n,
      jobs_done: o.jobs, years_experience: o.years, response_minutes: o.resp, is_available: true,
      min_price_egp: o.price, is_demo: true,
      services: o.services || [], portfolio: o.portfolio || [], availability: o.availability || [], reviews: o.reviews || []
    };
  }
  var DEMO_WORKERS = [
    mkWorker({ id: 'w1', name: 'محمود عبد الرحمن', craft: 'plumb', gov: 'القاهرة', area: 'مدينة نصر', rate: 4.9, reviews_n: 96, jobs: 312, years: 12, resp: 12, price: 150, headline: 'سباك محترف للشقق والعمارات', bio: 'سباك بخبرة ١٢ سنة في الشقق والعمارات، شغل نضيف والتزام بالمواعيد، وبيشتغل بمعداته.', services: [{ id: 's1', title_ar: 'تسليك مواسير', price_egp: 180 }, { id: 's2', title_ar: 'تركيب سخان', price_egp: 250 }, { id: 's3', title_ar: 'إصلاح تسريب', price_egp: 150 }], portfolio: [{ id: 'p1', caption: 'تركيب سخان غاز' }, { id: 'p2', caption: 'تسليك مطبخ' }, { id: 'p3', caption: 'تغيير خلاط' }], availability: [{ weekday: 0, start_time: '10:00', end_time: '18:00' }, { weekday: 2, start_time: '12:00', end_time: '20:00' }], reviews: [{ rating: 5, comment: 'جه في الميعاد بالظبط وشغل نضيف.', customer_name: 'سارة م.', created_at: '2026-11-02' }, { rating: 4, comment: 'شاطر وبيفهم بسرعة، بس اتأخر نص ساعة.', customer_name: 'محمد ع.', created_at: '2026-10-19' }] }),
    mkWorker({ id: 'w2', name: 'أحمد السيد', craft: 'elec', gov: 'الجيزة', area: 'الدقي', rate: 4.8, reviews_n: 74, jobs: 268, years: 9, resp: 18, price: 130, headline: 'كهربائي أعطال ولوحات', bio: 'متخصص في أعطال اللوحات وتركيب الإضاءة الحديثة، بيفحص قبل ما يشتغل وبيسيب المكان نضيف.', services: [{ id: 's4', title_ar: 'إصلاح عطل كهرباء', price_egp: 150 }, { id: 's5', title_ar: 'تركيب نجف وإضاءة', price_egp: 200 }], portfolio: [{ id: 'p4', caption: 'لوحة توزيع' }, { id: 'p5', caption: 'إضاءة سبوت' }], availability: [{ weekday: 1, start_time: '09:00', end_time: '17:00' }], reviews: [{ rating: 5, comment: 'لاقى العطل بسرعة.', customer_name: 'كريم ر.', created_at: '2026-11-11' }] }),
    mkWorker({ id: 'w3', name: 'كريم فتحي', craft: 'ac', gov: 'القاهرة', area: 'المعادي', rate: 4.9, reviews_n: 128, jobs: 401, years: 11, resp: 9, price: 250, headline: 'فني تكييف معتمد', bio: 'فني تكييف معتمد، بيعمل صيانة دورية وتنظيف كامل للوحدات مع ضمان على الشغل.', services: [{ id: 's6', title_ar: 'تنظيف تكييف', price_egp: 250 }, { id: 's7', title_ar: 'شحن فريون', price_egp: 400 }], portfolio: [{ id: 'p6', caption: 'تركيب سبليت' }, { id: 'p7', caption: 'صيانة وحدة' }, { id: 'p8', caption: 'تنظيف فلتر' }], availability: [{ weekday: 0, start_time: '11:00', end_time: '19:00' }], reviews: [{ rating: 5, comment: 'شغل ممتاز وسعر عادل.', customer_name: 'هالة ر.', created_at: '2026-12-01' }] }),
    mkWorker({ id: 'w4', name: 'مصطفى كامل', craft: 'carp', gov: 'القاهرة', area: 'شبرا', rate: 4.7, reviews_n: 52, jobs: 189, years: 15, resp: 25, price: 200, headline: 'نجار موبيليا وأبواب', bio: 'نجار بيعمل أبواب ومطابخ وبيصلح في مكانه من غير ما ينقل الأثاث.', services: [{ id: 's8', title_ar: 'إصلاح باب', price_egp: 200 }], portfolio: [{ id: 'p9', caption: 'باب خشب' }], availability: [], reviews: [] }),
    mkWorker({ id: 'w5', name: 'حسن الشريف', craft: 'paint', gov: 'الجيزة', area: 'فيصل', rate: 4.8, reviews_n: 61, jobs: 226, years: 10, resp: 30, price: 180, headline: 'نقاش دهانات وديكور', bio: 'نقاش بيده تفاصيل ديكور ودهانات حوائط، وبيغطي الأثاث قبل الشغل.', services: [{ id: 's9', title_ar: 'دهان غرفة', price_egp: 900 }], portfolio: [{ id: 'p10', caption: 'دهان حوائط' }], availability: [], reviews: [] }),
    mkWorker({ id: 'w6', name: 'إبراهيم عادل', craft: 'alu', gov: 'القاهرة', area: 'حلوان', rate: 4.6, reviews_n: 33, jobs: 154, years: 8, resp: 40, price: 220, headline: 'ألومنيوم وشبك بلكونات', bio: 'مقاسات دقيقة وتركيب سريع لشبابيك وألومنيوم البلكونات.', services: [], portfolio: [], availability: [], reviews: [] }),
    mkWorker({ id: 'w7', name: 'سعيد أبو زيد', craft: 'plaster', gov: 'القليوبية', area: 'بنها', rate: 4.7, reviews_n: 29, jobs: 132, years: 14, resp: 45, price: 260, headline: 'محارة وترميم', bio: 'محارة وترميم حوائط، بيشتغل باليومية أو بالمقطوعة حسب الشغل.', services: [], portfolio: [], availability: [], reviews: [] }),
    mkWorker({ id: 'w8', name: 'نادية سالم', craft: 'clean', gov: 'القاهرة', area: 'التجمع الخامس', rate: 5, reviews_n: 44, jobs: 98, years: 6, resp: 15, price: 140, headline: 'فريق تنظيف شقق وسجاد', bio: 'فريق تنظيف متكامل للشقق والسجاد والخزانات، بمواد آمنة على الأطفال.', services: [{ id: 's10', title_ar: 'تنظيف شقة', price_egp: 600 }], portfolio: [{ id: 'p11', caption: 'تنظيف سجاد' }], availability: [], reviews: [] }),
    mkWorker({ id: 'w9', name: 'طارق منصور', craft: 'plumb', gov: 'الإسكندرية', area: 'سيدي جابر', rate: 4.8, reviews_n: 58, jobs: 204, years: 13, resp: 20, price: 160, headline: 'سباك صرف وسخانات', bio: 'سباك في الإسكندرية، متخصص في تسليك الصرف وتركيب السخانات.', services: [], portfolio: [], availability: [], reviews: [] })
  ];

  /* ------------------------------------------------------------- helpers */
  /* أرقام لاتينية موحّدة في كل الموقع */
  function arNum(n) { return String(n); }
  var ICON_MAP = { pipe: 'plumb', bolt: 'elec', ac: 'ac', saw: 'carp', roller: 'paint', window: 'alu', trowel: 'plaster', sparkle: 'clean' };
  function craftIcon(name) { return ICON_MAP[name] || name || 'wrench'; }
  /* الـ API بيرجّع craft كنص في الحجوزات، وكـ object في /workers — بنتعامل مع الاتنين */

  /* لون الأفاتار بيتحدد من القسم — نفس عائلة ألوان الأيقونات */
  var CRAFT_TONE = {
    sabaka: ['#DBEAFE', '#1D4ED8'],
    kahraba: ['#FFEDD5', '#C2410C'],
    takyeef: ['#CCFBF1', '#0F766E'],
    nagara: ['#FDE8D7', '#9A3412'],
    dehanat: ['#EDE9FE', '#6D28D9'],
    aluminum: ['#E2E8F0', '#334155'],
    mahara: ['#FEE2E2', '#B91C1C'],
    tanzif: ['#DCFCE7', '#15803D']
  };
  function craftTone(slug) { return CRAFT_TONE[slug] || ['#E8EDF5', '#1E293B']; }
  function avatarEl(w, size) {
    var a;
    if (w.avatar_url) {
      a = el('img', 'avatar-img');
      a.src = w.avatar_url;
      a.alt = '';
      a.loading = 'lazy';
    } else {
      a = el('div', 'avatar', initials(w.full_name));
      var tone = craftTone(w.craft && w.craft.slug);
      a.style.background = tone[0];
      a.style.color = tone[1];
    }
    if (size) a.classList.add('av-' + size);
    if (w.is_available !== false) {
      var bg = el('span', 'badge'); bg.appendChild(icon('check')); a.appendChild(bg);
    }
    return a;
  }
  function craftName(c) {
    if (!c) return '';
    return typeof c === 'string' ? c : (c.name_ar || c.slug || '');
  }
  function craftIconOf(c) {
    if (!c) return 'wrench';
    return craftIcon(typeof c === 'string' ? null : c.icon);
  }
  function initials(name) { return String(name || '؟').trim().charAt(0) || '؟'; }
  function avatarColor(seed) {
    var s = String(seed || ''), h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 4;
    return ['c1', 'c2', 'c3', 'c4'][h];
  }
  var STATUS = {
    waiting: { label: 'قيد المراجعة', cls: '' },
    accepted: { label: 'مقبول', cls: '' },
    on_the_way: { label: 'في الطريق', cls: '' },
    done: { label: 'مكتمل', cls: ' ok' },
    cancelled: { label: 'ملغي', cls: ' muted' }
  };
  var FLOW = ['waiting', 'accepted', 'on_the_way', 'done'];

  /* ------------------------------------------------------------ data API */
  function getCrafts() {
    if (online()) return apiFetch('/crafts');
    return Promise.resolve(DEMO_CRAFTS);
  }
  function getWorkers(params) {
    params = params || {};
    if (online()) {
      var qs = [];
      Object.keys(params).forEach(function (k) { if (params[k]) qs.push(k + '=' + encodeURIComponent(params[k])); });
      return apiFetch('/workers' + (qs.length ? '?' + qs.join('&') : ''));
    }
    var list = DEMO_WORKERS.filter(function (w) {
      if (params.craft && w.craft.slug !== params.craft) return false;
      if (params.governorate && w.governorate !== params.governorate) return false;
      if (params.q) {
        var hay = w.full_name + ' ' + w.craft.name_ar + ' ' + w.area + ' ' + w.governorate + ' ' + (w.headline || '');
        if (hay.indexOf(params.q) === -1) return false;
      }
      return true;
    });
    return Promise.resolve(list);
  }
  function getWorker(id) {
    if (online()) return apiFetch('/workers/' + encodeURIComponent(id));
    for (var i = 0; i < DEMO_WORKERS.length; i++) if (DEMO_WORKERS[i].id === id) return Promise.resolve(DEMO_WORKERS[i]);
    return Promise.reject(new Error('الفني مش موجود'));
  }
  function register(payload) {
    if (online()) {
      return apiFetch('/auth/register', { method: 'POST', body: payload }).then(function (d) {
        setSession({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at, user: d.user });
        return d.user;
      });
    }
    var d = db(), email = String(payload.email).trim().toLowerCase();
    if (d.users.some(function (u) { return u.email === email; })) return Promise.reject(new Error('الإيميل ده مسجل قبل كده. جرّب تسجيل الدخول.'));
    var user = { id: uid(), email: email, full_name: payload.full_name, role: 'customer', governorate: payload.governorate, phone: payload.phone };
    d.users.push({ user: user, password: payload.password });
    saveDb(d);
    setSession({ access_token: 'demo-' + uid(), refresh_token: 'demo-' + uid(), expires_at: null, user: user });
    return Promise.resolve(user);
  }
  function login(email, password) {
    if (online()) {
      return apiFetch('/auth/login', { method: 'POST', body: { email: email, password: password } }).then(function (d) {
        setSession({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at, user: d.user });
        return d.user;
      });
    }
    var d = db(), key = String(email).trim().toLowerCase(), found = null;
    d.users.forEach(function (u) { if (u.user.email === key) found = u; });
    if (!found) return Promise.reject(new Error('مفيش حساب بالإيميل ده. تقدر تعمل حساب جديد.'));
    if (found.password !== password) return Promise.reject(new Error('الإيميل أو كلمة السر غلط.'));
    setSession({ access_token: 'demo-' + uid(), refresh_token: 'demo-' + uid(), expires_at: null, user: found.user });
    return Promise.resolve(found.user);
  }
  function logout() { setSession(null); location.href = 'index.html'; }
  function getMe() {
    if (online()) return apiFetch('/me');
    var u = currentUser();
    return u ? Promise.resolve(u) : Promise.reject(new Error('لازم تسجل دخول الأول.'));
  }
  function patchMe(patch) {
    if (online()) return apiFetch('/me', { method: 'PATCH', body: patch }).then(function (u) {
      var s = Session(); if (s) { s.user = u; setSession(s); }
      return u;
    });
    var d = db(), s = Session();
    d.users.forEach(function (row) { if (row.user.id === s.user.id) { Object.keys(patch).forEach(function (k) { row.user[k] = patch[k]; }); s.user = row.user; } });
    saveDb(d); setSession(s);
    return Promise.resolve(s.user);
  }
  function getBookings() {
    if (online()) return apiFetch('/bookings');
    var s = Session();
    if (!s) return Promise.resolve([]);
    return Promise.resolve(db().bookings.filter(function (b) { return b.customer_id === s.user.id; }).reverse());
  }
  function createBooking(payload) {
    if (online()) return apiFetch('/bookings', { method: 'POST', body: payload });
    var s = Session();
    if (!s) return Promise.reject(new Error('لازم تسجل دخول الأول.'));
    var w = null;
    DEMO_WORKERS.forEach(function (x) { if (x.id === payload.worker_id) w = x; });
    var d = db();
    var b = {
      id: uid(), code: 'MO-' + Math.floor(100000 + Math.random() * 899999), status: 'waiting',
      description: payload.description || '', scheduled_date: payload.scheduled_date,
      scheduled_slot: payload.scheduled_slot, price_egp: w ? w.min_price_egp : 0,
      address: payload.address_text || '', created_at: new Date().toISOString(), is_demo: true,
      worker: w ? { id: w.id, full_name: w.full_name, craft: w.craft } : null,
      customer_id: s.user.id, events: [{ status: 'waiting', note: '', created_at: new Date().toISOString() }]
    };
    d.bookings.push(b); saveDb(d);
    return Promise.resolve(b);
  }
  function setBookingStatus(id, status, note) {
    if (online()) return apiFetch('/bookings/' + encodeURIComponent(id) + '/status', { method: 'POST', body: { status: status, note: note || '' } });
    var d = db();
    d.bookings.forEach(function (b) { if (b.id === id || b.code === id) { b.status = status; (b.events = b.events || []).push({ status: status, note: note || '', created_at: new Date().toISOString() }); } });
    saveDb(d);
    return Promise.resolve({ ok: true });
  }
  function reviewBooking(id, rating, comment) {
    if (online()) return apiFetch('/bookings/' + encodeURIComponent(id) + '/review', { method: 'POST', body: { rating: rating, comment: comment || '' } });
    var d = db();
    d.bookings.forEach(function (b) { if (b.id === id || b.code === id) { b.review = { rating: rating, comment: comment || '' }; } });
    saveDb(d);
    return Promise.resolve({ ok: true });
  }
  function adminOverview() {
    if (online()) return apiFetch('/admin/overview');
    var d = db();
    return Promise.resolve({ bookings: d.bookings.length, workers: DEMO_WORKERS.length, customers: d.users.length, pending_bookings: d.bookings.filter(function (b) { return b.status === 'waiting'; }).length });
  }
  function adminWorkers() {
    if (online()) return apiFetch('/admin/workers');
    return Promise.resolve(DEMO_WORKERS);
  }
  function adminBookings() {
    if (online()) return apiFetch('/admin/bookings');
    return Promise.resolve(db().bookings.slice().reverse());
  }
  function patchWorker(id, patch) {
    if (online()) return apiFetch('/admin/workers/' + encodeURIComponent(id), { method: 'PATCH', body: patch });
    return Promise.resolve({ ok: true });
  }

  /* --------------------------------------------------------------- chrome */
  var NAV = [
    { href: 'index.html', label: 'الرئيسية', key: 'home' },
    { href: 'services.html', label: 'الخدمات', key: 'services' },
    { href: 'pros.html', label: 'الفنيين', key: 'pros' },
    { href: 'orders.html', label: 'طلباتي', key: 'orders' },
    { href: 'profile.html', label: 'حسابي', key: 'profile' }
  ];
  function currentKey() {
    var page = (document.body.getAttribute('data-page') || '').replace('.html', '');
    if (page === 'index' || page === 'home') return 'home';
    if (page === 'pro' || page === 'booking') return 'pros';
    return page;
  }
  function header() {
    var host = $('#app-header');
    if (!host) return;
    var u = currentUser(), active = currentKey();
    var links = NAV.map(function (n) {
      return '<a href="' + n.href + '"' + (n.key === active ? ' class="active" aria-current="page"' : '') + '>' + n.label + '</a>';
    }).join('');
    host.innerHTML =
      '<header class="site-header" id="top"><div class="header-inner">' +
        '<a class="brand" href="index.html" aria-label="المصلحتي — الرئيسية">' +
          '<img class="lockup lockup-light" src="assets/img/lockup-light.png" alt="المصلحتي — خدمات منزلية" width="133" height="42" decoding="async" fetchpriority="high">' +
          '<img class="lockup lockup-dark" src="assets/img/lockup-dark.png" alt="المصلحتي — خدمات منزلية" width="133" height="42" decoding="async" loading="lazy">' +
        '</a>' +
        '<nav class="nav-links" aria-label="التنقل الرئيسي">' + links + '</nav>' +
        '<div class="header-actions">' +
          '<button class="theme-toggle" id="themeToggle" type="button" role="switch" aria-checked="false" aria-label="تبديل الوضع الليلي">' +
            '<span class="tt-track"><svg aria-hidden="true"><use href="#i-sun"/></svg><svg aria-hidden="true"><use href="#i-moon"/></svg></span>' +
            '<span class="tt-knob"><span class="tt-ico tt-ico-sun"><svg aria-hidden="true"><use href="#i-sun"/></svg></span>' +
            '<span class="tt-ico tt-ico-moon"><svg aria-hidden="true"><use href="#i-moon"/></svg></span></span>' +
          '</button>' +
          (u
            ? '<a class="btn btn-sm btn-login" href="profile.html">' + String(u.full_name || '').split(' ')[0] + '</a>'
            : '<a class="btn btn-sm btn-login" href="login.html">تسجيل الدخول</a>') +
          '<a class="btn btn-sm btn-primary btn-cta" href="pros.html">اطلب صنايعي</a>' +
          '<button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="menuPanel" aria-label="القائمة">' +
            '<span></span><span></span><span></span>' +
          '</button>' +
        '</div>' +
        '<nav class="menu-panel" id="menuPanel" hidden aria-label="قائمة الموبايل">' + links + '</nav>' +
      '</div></header>';

    var t = $('#themeToggle');
    if (t) t.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
    var mb = $('#menuBtn'), panel = $('#menuPanel');
    if (mb && panel) {
      mb.addEventListener('click', function () {
        var open = mb.getAttribute('aria-expanded') === 'true';
        mb.setAttribute('aria-expanded', open ? 'false' : 'true');
        panel.hidden = open;
      });
      panel.addEventListener('click', function (e) {
        if (e.target.closest('a')) { mb.setAttribute('aria-expanded', 'false'); panel.hidden = true; }
      });
    }
    var h = $('.site-header');
    function stuck() { if (h) h.classList.toggle('is-stuck', window.scrollY > 4); }
    window.addEventListener('scroll', stuck, { passive: true }); stuck();
  }

  function footer() {
    var host = $('#app-footer');
    if (!host) return;
    host.innerHTML =
      '<footer class="site-footer"><div class="container">' +
        '<div class="footer-top">' +
          '<div class="footer-brand">' +
            '<a class="brand" href="index.html"><img class="lockup" src="assets/img/lockup-dark.png" alt="المصلحتي" width="146" height="46" loading="lazy" decoding="async"></a>' +
            '<p>منصة تجمع العميل بالصنايعي: اختار الخدمة، حدد الميعاد، وتابع طلبك من الموبايل.</p>' +
          '</div>' +
          '<div class="footer-cols">' +
            '<div class="footer-col"><h3>المنصة</h3><a href="index.html">الرئيسية</a><a href="services.html">الخدمات</a><a href="pros.html">الفنيين</a><a href="how.html">إزاي بنشتغل</a><a href="areas.html">مناطق الخدمة</a></div>' +
            '<div class="footer-col"><h3>حسابك</h3><a href="login.html">تسجيل الدخول</a><a href="signup.html">حساب جديد</a><a href="orders.html">طلباتي</a></div>' +
            '<div class="footer-col"><h3>مساعدة</h3><a href="faq.html">أسئلة شائعة</a><a href="contact.html">تواصل معنا</a><a href="join.html">انضم كفني</a><a href="privacy.html">الخصوصية</a><a href="terms.html">الشروط</a><a href="data-deletion.html">حذف البيانات</a></div>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>© 2026 المصلحتي — كل الحقوق محفوظة</span>' +
          '<span class="footer-badge"><svg width="13" height="13" aria-hidden="true"><use href="#i-info"/></svg> نسخة معاينة</span>' +
        '</div>' +
      '</div></footer>' +
      '<a class="fab" href="pros.html" aria-label="اطلب صنايعي" title="اطلب صنايعي">' +
        '<svg aria-hidden="true"><use href="#i-wrench"/></svg></a>';

    setTimeout(function () {
      var fab = $('.fab'), f = $('.site-footer');
      if (!fab || !f || !window.IntersectionObserver) return;
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { fab.classList.toggle('is-hidden', en.isIntersecting); });
      }, { rootMargin: '0px 0px -20px 0px' }).observe(f);
    }, 0);
  }

  /* ------------------------------------------------------------ validation */
  function setError(field, msg) {
    var wrap = field.closest('.field');
    if (!wrap) return;
    var e = $('.err', wrap);
    if (msg) { wrap.classList.add('invalid'); if (e) e.textContent = msg; }
    else { wrap.classList.remove('invalid'); if (e) e.textContent = ''; }
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(v).trim()); }
  function validPhone(v) { return /^01[0125][0-9]{8}$/.test(String(v).replace(/[\s-]/g, '')); }
  function bindLiveClear(form) {
    $$('.input, .select, .textarea', form).forEach(function (f) {
      f.addEventListener('input', function () { setError(f, ''); });
    });
  }
  function param(n) { return new URLSearchParams(location.search).get(n) || ''; }
  function go(u) { location.href = u; }
  function requireAuth(next) {
    if (token()) return true;
    go('login.html?next=' + encodeURIComponent(next || (location.pathname.split('/').pop() + location.search)));
    return false;
  }
  function emptyState(iconName, title, text, btnLabel, btnHref) {
    var e = el('div', 'panel empty');
    var b = el('div', 'ico-badge'); b.appendChild(icon(iconName)); e.appendChild(b);
    e.appendChild(el('h3', null, title));
    e.appendChild(el('p', null, text));
    if (btnLabel) { var a = el('a', 'btn btn-primary', btnLabel); a.href = btnHref; e.appendChild(a); }
    return e;
  }
  function loadingState(text) {
    var e = el('div', 'panel empty');
    e.appendChild(el('p', null, text || 'بنجهز البيانات…'));
    return e;
  }


  /* ------------------------------------------------------- Google sign-in */
  /* الخطوة 1: الـ API بيعمل رابط جوجل. الخطوة 2: نرجع بالتوكن في الـ hash.
     الخطوة 3: نبادل الجلسة عند الـ API. */
  function captureOAuthHash() {
    if (!/access_token=/.test(location.hash || '')) return null;
    var h = new URLSearchParams(location.hash.replace(/^#/, ''));
    var at = h.get('access_token');
    if (!at) return null;
    try {
      sessionStorage.setItem('moslehathy.oauth', JSON.stringify({ at: at, rt: h.get('refresh_token') || '' }));
    } catch (e) {}
    history.replaceState(null, '', location.pathname + location.search);
    return { at: at, rt: h.get('refresh_token') || '' };
  }

  function googleSignIn(btn) {
    var next = param('next') || 'orders.html';
    try { sessionStorage.setItem('moslehathy.oauthNext', next); } catch (e) {}
    var done = busy(btn, 'بنجهز جوجل…');
    var back = location.origin + location.pathname.replace(/[^/]*$/, '');
    apiFetch('/auth/google/start?redirect_to=' + encodeURIComponent(back))
      .then(function (d) {
        var url = d && (d.url || (d.data && d.data.url));
        if (!url) throw new Error('مقدرناش نجهز رابط جوجل. جرّب تاني.');
        location.href = url;
      })
      .catch(function (err) { done(); fail(err, function () { googleSignIn(btn); }); });
  }

  function exchangeOAuth() {
    var raw = null;
    try { raw = sessionStorage.getItem('moslehathy.oauth'); } catch (e) {}
    if (!raw) return false;
    var pair = JSON.parse(raw);
    try { sessionStorage.removeItem('moslehathy.oauth'); } catch (e) {}
    apiFetch('/auth/google/session', { method: 'POST', body: { access_token: pair.at, refresh_token: pair.rt } })
      .then(function (d) {
        var user = d.user || (d.data && d.data.user) || null;
        var token = d.access_token || (d.data && d.data.access_token) || pair.at;
        setSession({ access_token: token, refresh_token: d.refresh_token || pair.rt, expires_at: d.expires_at || null, user: user });
        if (!user) return apiFetch('/me').then(function (u) { var s = Session(); s.user = u; setSession(s); return u; });
        return user;
      })
      .then(function (u) {
        var next = 'orders.html';
        try { next = sessionStorage.getItem('moslehathy.oauthNext') || 'orders.html'; sessionStorage.removeItem('moslehathy.oauthNext'); } catch (e) {}
        toast('أهلاً ' + String((u && u.full_name) || '').split(' ')[0] + '، دخلت بجوجل');
        setTimeout(function () { location.href = next; }, 500);
      })
      .catch(function (err) { setSession(null); fail(err, function () { location.reload(); }); });
    return true;
  }

  /* ---------------------------------------------------------------- pages */
  var PAGES = {};

  /* login */
  PAGES.login = function () {
    var gbtn = $('#googleBtn');
    if (gbtn) gbtn.addEventListener('click', function (e) { e.preventDefault(); googleSignIn(gbtn); });
    var form = $('#loginForm');
    if (!form) return;
    if (token()) { go(param('next') || 'profile.html'); return; }
    bindLiveClear(form);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var email = $('#loginId'), pass = $('#loginPass'), ok = true;
      if (!validEmail(email.value)) { setError(email, 'اكتب إيميل صحيح'); ok = false; }
      if (pass.value.length < 6) { setError(pass, 'كلمة السر ٦ حروف على الأقل'); ok = false; }
      if (!ok) return;
      var done = busy($('#loginBtn'), 'بندخل…');
      login(email.value.trim(), pass.value).then(function (u) {
        toast('أهلاً ' + String(u.full_name || '').split(' ')[0]);
        setTimeout(function () { go(param('next') || 'profile.html'); }, 450);
      }).catch(function (err) {
        done(); setError(pass, err.message);
        fail(err, function () { form.dispatchEvent(new Event('submit', { cancelable: true })); });
      });
    });
  };

  /* signup */
  PAGES.signup = function () {
    var gbtn = $('#googleBtn');
    if (gbtn) gbtn.addEventListener('click', function (e) { e.preventDefault(); googleSignIn(gbtn); });
    var form = $('#signupForm');
    if (!form) return;
    if (token()) { go(param('next') || 'profile.html'); return; }
    bindLiveClear(form);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = $('#suName'), email = $('#suEmail'), phone = $('#suPhone'), gov = $('#suCity'), pass = $('#suPass'), agree = $('#suAgree'), ok = true;
      if (name.value.trim().length < 3) { setError(name, 'اكتب اسمك بالكامل'); ok = false; }
      if (!validEmail(email.value)) { setError(email, 'الإيميل مش صحيح'); ok = false; }
      if (!validPhone(phone.value)) { setError(phone, 'رقم موبايل مصري يبدأ بـ 010 أو 011 أو 012 أو 015'); ok = false; }
      if (!gov.value) { setError(gov, 'اختار المحافظة'); ok = false; }
      if (pass.value.length < 6) { setError(pass, 'كلمة السر ٦ حروف على الأقل'); ok = false; }
      if (!agree.checked) { setError(agree, 'لازم توافق على الشروط'); ok = false; }
      if (!ok) return;
      var done = busy($('#signupBtn'), 'بنعمل الحساب…');
      register({
        full_name: name.value.trim(), email: email.value.trim(),
        password: pass.value, phone: phone.value.replace(/[\s-]/g, ''), governorate: gov.value
      }).then(function () {
        toast('تم إنشاء حسابك');
        setTimeout(function () { go(param('next') || 'profile.html'); }, 450);
      }).catch(function (err) {
        done();
        if (err.details && err.details.length) {
          var map = { email: email, phone: phone, password: pass, full_name: name, governorate: gov };
          err.details.forEach(function (f) { if (map[f]) setError(map[f], err.message); });
        } else setError(email, err.message);
        fail(err, function () { form.dispatchEvent(new Event('submit', { cancelable: true })); });
      });
    });
  };

  /* pros */
  PAGES.pros = function () {
    var grid = $('#prosGrid');
    if (!grid) return;
    var q = $('#proSearch'), craftSel = $('#proCraft'), areaSel = $('#proArea'),
        rateSel = $('#proRate'), priceSel = $('#proPrice'), sortSel = $('#proSort'), count = $('#proCount');
    var all = [];

    grid.appendChild(loadingState('بنجيب الفنيين المتاحين…'));
    getCrafts().then(function (crafts) {
      crafts.forEach(function (c) {
        var o = el('option', null, c.name_ar); o.value = c.slug; craftSel.appendChild(o);
      });
      return getWorkers({});
    }).then(function (list) {
      all = list;
      var areas = [];
      list.forEach(function (w) { if (w.area && areas.indexOf(w.area) === -1) areas.push(w.area); });
      areas.sort().forEach(function (a) { var o = el('option', null, a); o.value = a; areaSel.appendChild(o); });
      if (param('craft')) craftSel.value = param('craft');
      render();
    }).catch(function (err) {
      grid.textContent = '';
      var e = emptyState('alert', 'مقدرناش نجيب الفنيين', 'في مشكلة في الاتصال. جرّب تاني بعد شوية.', 'حاول تاني', 'pros.html');
      grid.appendChild(e);
      fail(err);
    });

    function render() {
      var term = q.value.trim(), craft = craftSel.value, area = areaSel.value,
          minRate = parseFloat(rateSel.value || '0'), maxPrice = parseInt(priceSel.value || '0', 10), sort = sortSel.value;
      var list = all.filter(function (w) {
        if (craft && w.craft.slug !== craft) return false;
        if (area && w.area !== area) return false;
        if (minRate && w.rating < minRate) return false;
        if (maxPrice && w.min_price_egp > maxPrice) return false;
        if (!term) return true;
        return (w.full_name + ' ' + w.craft.name_ar + ' ' + (w.area || '') + ' ' + (w.governorate || '') + ' ' + (w.headline || '')).indexOf(term) > -1;
      });
      if (sort === 'rate') list = list.slice().sort(function (a, b) { return b.rating - a.rating; });
      if (sort === 'price') list = list.slice().sort(function (a, b) { return a.min_price_egp - b.min_price_egp; });
      if (sort === 'jobs') list = list.slice().sort(function (a, b) { return b.jobs_done - a.jobs_done; });

      grid.textContent = '';
      count.textContent = 'متاح ' + arNum(list.length) + ' فني';
      if (!list.length) {
        var e = emptyState('search', 'مفيش فني بالمواصفات دي', 'جرّب تشيل بعض الفلاتر أو توسّع النطاق السعري.');
        var reset = el('button', 'btn btn-primary', 'امسح الفلاتر');
        reset.type = 'button';
        reset.addEventListener('click', function () {
          q.value = ''; craftSel.value = ''; areaSel.value = ''; rateSel.value = ''; priceSel.value = '';
          render();
        });
        e.appendChild(reset);
        grid.appendChild(e); return;
      }
      list.forEach(function (w) {
        var card = el('article', 'pro-card');
        var top = el('div', 'pro-card-top');
        var av = avatarEl(w, 'md');
        var meta = el('div', 'pro-meta');
        meta.appendChild(el('strong', null, w.full_name));
        meta.appendChild(el('span', null, w.craft.name_ar + ' · ' + (w.area || '') + (w.governorate ? '، ' + w.governorate : '')));
        var rate = el('span', 'rate');
        rate.appendChild(icon('star'));
        rate.appendChild(el('span', null, arNum(w.rating)));
        rate.appendChild(el('span', null, '(' + arNum(w.rating_count) + ' تقييم)'));
        meta.appendChild(rate);
        top.appendChild(av); top.appendChild(meta);
        card.appendChild(top);

        var tags = el('div', 'pro-tags');
        (w.services || []).slice(0, 3).forEach(function (s) { tags.appendChild(el('span', 'chip', s.title_ar)); });
        if (!(w.services || []).length && w.headline) tags.appendChild(el('span', 'chip', w.headline));
        tags.appendChild(el('span', 'chip muted', 'خبرة ' + arNum(w.years_experience) + ' سنة'));
        card.appendChild(tags);

        var foot = el('div', 'pro-foot');
        var price = el('div', 'price', 'من ' + arNum(w.min_price_egp) + ' ج.م');
        price.appendChild(el('small', null, ' للزيارة'));
        var actions = el('div', 'order-actions');
        var details = el('a', 'btn btn-sm btn-navy', 'التفاصيل');
        details.href = 'pro.html?id=' + encodeURIComponent(w.id);
        var book = el('a', 'btn btn-sm btn-primary', 'احجز');
        book.href = 'booking.html?worker=' + encodeURIComponent(w.id);
        actions.appendChild(details); actions.appendChild(book);
        foot.appendChild(price); foot.appendChild(actions);
        card.appendChild(foot);
        grid.appendChild(card);
      });
    }
    q.addEventListener('input', render);
    [craftSel, areaSel, rateSel, priceSel, sortSel].forEach(function (s) { s.addEventListener('change', render); });
  };

  /* pro profile */
  PAGES.pro = function () {
    var host = $('#proProfile');
    if (!host) return;
    host.appendChild(loadingState('بنحمّل بيانات الفني…'));
    getWorker(param('id')).then(function (w) {
      host.innerHTML = '';
      var hero = el('div', 'profile-hero');
      hero.appendChild(avatarEl(w, 'xl'));
      var info = el('div');
      info.appendChild(el('h1', null, w.full_name));
      var sub = el('div', 'sub');
      [['wrench', w.craft.name_ar], ['pin', (w.area || '') + (w.governorate ? '، ' + w.governorate : '')], ['shield', 'هوية متحققة']].forEach(function (row) {
        var s = el('span'); s.appendChild(icon(row[0])); s.appendChild(el('span', null, row[1])); sub.appendChild(s);
      });
      info.appendChild(sub);
      if (w.headline) info.appendChild(el('p', null, w.headline));
      hero.appendChild(info);
      var cta = el('div', 'form-actions');
      var bookBtn = el('a', 'btn btn-primary', 'احجز مع ' + String(w.full_name).split(' ')[0]);
      bookBtn.href = 'booking.html?worker=' + encodeURIComponent(w.id);
      var wa = el('a', 'btn btn-white', 'كلمه على واتساب');
      wa.href = 'https://wa.me/201145237482'; wa.target = '_blank'; wa.rel = 'noopener';
      cta.appendChild(bookBtn); cta.appendChild(wa);
      hero.appendChild(cta);
      host.appendChild(hero);

      var stats = el('div', 'stat-row');
      [[arNum(w.rating), 'التقييم'], [arNum(w.jobs_done), 'شغلانة مكتملة'], [arNum(w.years_experience) + ' سنة', 'خبرة']].forEach(function (s) {
        var d = el('div', 'stat'); d.appendChild(el('b', null, s[0])); d.appendChild(el('span', null, s[1])); stats.appendChild(d);
      });
      host.appendChild(stats);

      var two = el('div', 'two-col');
      var left = el('div', 'panel');
      var lh = el('div', 'panel-head');
      var lb = el('div', 'ico-badge'); lb.appendChild(icon('info')); lh.appendChild(lb);
      lh.appendChild(el('h2', null, 'نبذة')); left.appendChild(lh);
      left.appendChild(el('p', null, w.bio || '—'));

      if ((w.services || []).length) {
        var sh = el('div', 'panel-head'); sh.style.marginTop = '16px';
        var sb = el('div', 'ico-badge'); sb.appendChild(icon('card')); sh.appendChild(sb);
        sh.appendChild(el('h2', null, 'خدماته وأسعارها')); left.appendChild(sh);
        var ul = el('ul', 'list-plain');
        w.services.forEach(function (s) {
          var li = el('li');
          li.appendChild(icon('check'));
          li.appendChild(el('span', null, s.title_ar + ' — ' + arNum(s.price_egp) + ' ج.م'));
          ul.appendChild(li);
        });
        left.appendChild(ul);
      }

      if ((w.portfolio || []).length) {
        var gh = el('div', 'panel-head'); gh.style.marginTop = '18px';
        var gb = el('div', 'ico-badge'); gb.appendChild(icon('grid')); gh.appendChild(gb);
        gh.appendChild(el('h2', null, 'نماذج من شغله')); left.appendChild(gh);
        var gal = el('div', 'gallery');
        w.portfolio.forEach(function (item, i) {
          var tile = el('figure', 'work-tile t' + ((i % 3) + 1));
          var ic = el('div', 'wt-ico'); ic.appendChild(icon(craftIcon(w.craft.icon))); tile.appendChild(ic);
          tile.appendChild(el('figcaption', null, item.caption || 'شغل منفذ'));
          gal.appendChild(tile);
        });
        left.appendChild(gal);
      }

      if ((w.reviews || []).length) {
        var rh2 = el('div', 'panel-head'); rh2.style.marginTop = '18px';
        var rb = el('div', 'ico-badge'); rb.appendChild(icon('star')); rh2.appendChild(rb);
        rh2.appendChild(el('h2', null, 'تقييمات العملاء')); left.appendChild(rh2);
        w.reviews.forEach(function (r) {
          var rv = el('div', 'review');
          var head = el('div', 'review-head');
          head.appendChild(el('b', null, r.customer_name || 'عميل'));
          var rt = el('span', 'rate'); rt.appendChild(icon('star')); rt.appendChild(el('span', null, arNum(r.rating))); head.appendChild(rt);
          rv.appendChild(head);
          if (r.comment) rv.appendChild(el('p', null, r.comment));
          left.appendChild(rv);
        });
      }

      var right = el('div', 'panel summary');
      var ph = el('div', 'panel-head');
      var pb = el('div', 'ico-badge'); pb.appendChild(icon('card')); ph.appendChild(pb);
      ph.appendChild(el('h2', null, 'السعر')); right.appendChild(ph);
      var r1 = el('div', 'sum-row'); r1.appendChild(el('span', null, 'سعر الزيارة')); r1.appendChild(el('b', null, arNum(w.min_price_egp) + ' ج.م')); right.appendChild(r1);
      var r2 = el('div', 'sum-row'); r2.appendChild(el('span', null, 'الدفع')); r2.appendChild(el('span', null, 'كاش بعد إتمام الشغل')); right.appendChild(r2);
      var r3 = el('div', 'sum-row'); r3.appendChild(el('span', null, 'الإلغاء')); r3.appendChild(el('span', null, 'مجاني قبل ٣ ساعات')); right.appendChild(r3);

      if ((w.availability || []).length) {
        var ah = el('div', 'panel-head'); ah.style.marginTop = '16px';
        var ab = el('div', 'ico-badge'); ab.appendChild(icon('calendar')); ah.appendChild(ab);
        ah.appendChild(el('h2', null, 'مواعيد العمل')); right.appendChild(ah);
        var days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        var al = el('div', 'avail-list');
        w.availability.forEach(function (a) {
          var line = el('div', 'avail-row');
          line.appendChild(el('b', null, days[a.weekday] || ''));
          line.appendChild(el('span', null, a.start_time + ' — ' + a.end_time));
          al.appendChild(line);
        });
        right.appendChild(al);
      }

      var bb = el('a', 'btn btn-primary btn-block', 'احجز الميعاد');
      bb.href = 'booking.html?worker=' + encodeURIComponent(w.id);
      right.appendChild(bb);
      two.appendChild(left); two.appendChild(right);
      host.appendChild(two);
    }).catch(function (err) {
      host.innerHTML = '';
      host.appendChild(emptyState('alert', 'الفني مش موجود', 'يمكن اللينك قديم أو الفني مش متاح حالياً.', 'كل الفنيين', 'pros.html'));
      fail(err);
    });
  };

  /* booking */
  PAGES.booking = function () {
    var form = $('#bookingForm');
    if (!form) return;
    var craftSel = $('#bkCraft'), workerSel = $('#bkPro'), dateWrap = $('#bkDays'), slotWrap = $('#bkSlots'),
        priceOut = $('#bkPrice'), sumCraft = $('#sumCraft'), sumPro = $('#sumPro'), sumDate = $('#sumDate'), sumSlot = $('#sumSlot');
    var state = { date: '', slot: '' }, workers = [];

    getCrafts().then(function (crafts) {
      crafts.forEach(function (c) { var o = el('option', null, c.name_ar); o.value = c.slug; craftSel.appendChild(o); });
      return getWorkers({});
    }).then(function (list) {
      workers = list;
      fillWorkers('');
      if (param('worker')) {
        workerSel.value = param('worker');
        var w = workers.filter(function (x) { return x.id === param('worker'); })[0];
        if (w) craftSel.value = w.craft.slug;
      } else if (param('craft')) craftSel.value = param('craft');
      sync();
    }).catch(function (err) { fail(err); });

    function fillWorkers(slug) {
      var keep = workerSel.value;
      workerSel.textContent = '';
      var any = el('option', null, 'أي فني متاح'); any.value = ''; workerSel.appendChild(any);
      workers.filter(function (w) { return !slug || w.craft.slug === slug; }).forEach(function (w) {
        var o = el('option', null, w.full_name + ' — ' + w.craft.name_ar);
        o.value = w.id; workerSel.appendChild(o);
      });
      if (keep) workerSel.value = keep;
    }
    function chosen() { return workers.filter(function (w) { return w.id === workerSel.value; })[0] || null; }
    function days() {
      dateWrap.textContent = '';
      var names = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      for (var i = 0; i < 7; i++) {
        var d = new Date(); d.setDate(d.getDate() + i);
        var iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
        var b = el('button', 'day'); b.type = 'button';
        b.setAttribute('aria-pressed', state.date === iso ? 'true' : 'false');
        b.appendChild(el('b', null, i === 0 ? 'النهاردة' : i === 1 ? 'بكرة' : names[d.getDay()]));
        b.appendChild(el('span', null, d.getDate() + '/' + (d.getMonth() + 1)));
        (function (iso, btn) {
          btn.addEventListener('click', function () {
            state.date = iso;
            $$('.day', dateWrap).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
            btn.setAttribute('aria-pressed', 'true');
            setError(dateWrap, ''); sync();
          });
        })(iso, b);
        dateWrap.appendChild(b);
      }
    }
    function slots() {
      slotWrap.textContent = '';
      ['09:00-11:00', '11:00-13:00', '13:00-15:00', '15:00-17:00', '17:00-19:00', '19:00-21:00'].forEach(function (s) {
        var b = el('button', 'slot', s.replace('-', ' — ')); b.type = 'button';
        b.setAttribute('aria-pressed', state.slot === s ? 'true' : 'false');
        b.addEventListener('click', function () {
          state.slot = s;
          $$('.slot', slotWrap).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
          setError(slotWrap, ''); sync();
        });
        slotWrap.appendChild(b);
      });
    }
    function sync() {
      var w = chosen();
      var c = null;
      for (var i = 0; i < craftSel.options.length; i++) if (craftSel.options[i].value === craftSel.value) c = craftSel.options[i].textContent;
      sumCraft.textContent = c || '—';
      sumPro.textContent = w ? w.full_name : 'أي فني متاح';
      sumDate.textContent = state.date || '—';
      sumSlot.textContent = state.slot ? state.slot.replace('-', ' — ') : '—';
      priceOut.textContent = arNum(w ? w.min_price_egp : 0) + ' ج.م';
    }
    craftSel.addEventListener('change', function () { fillWorkers(craftSel.value); sync(); });
    workerSel.addEventListener('change', function () {
      var w = chosen(); if (w) craftSel.value = w.craft.slug;
      sync();
    });
    days(); slots(); sync(); bindLiveClear(form);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!requireAuth('booking.html' + location.search)) return;
      var addr = $('#bkAddress'), notes = $('#bkNotes'), ok = true;
      if (!state.date) { setError(dateWrap, 'اختار اليوم'); ok = false; }
      if (!state.slot) { setError(slotWrap, 'اختار الميعاد'); ok = false; }
      if (addr.value.trim().length < 8) { setError(addr, 'اكتب العنوان بالتفصيل (شارع، رقم عمارة، دور)'); ok = false; }
      var w = chosen();
      if (!w) { toast('اختار الفني الأول', 'error'); ok = false; }
      if (!ok) { toast('كمّل البيانات الناقصة', 'error'); return; }
      var done = busy($('#bkSubmit'), 'بنحجز…');
      createBooking({
        worker_id: w.id, address_text: addr.value.trim(), scheduled_date: state.date,
        scheduled_slot: state.slot, description: notes.value.trim()
      }).then(function (b) {
        toast('تم استلام طلبك ' + b.code);
        setTimeout(function () { go('orders.html?new=' + encodeURIComponent(b.code)); }, 500);
      }).catch(function (err) {
        done(); fail(err, function () { form.dispatchEvent(new Event('submit', { cancelable: true })); });
      });
    });
  };

  /* orders */
  PAGES.orders = function () {
    var host = $('#ordersList');
    if (!host) return;
    if (!requireAuth('orders.html')) return;
    host.appendChild(loadingState('بنجيب طلباتك…'));
    getBookings().then(function (list) {
      host.textContent = '';
      if (!list.length) {
        host.appendChild(emptyState('list', 'مفيش طلبات لسه', 'اختار الخدمة اللي محتاجها واحجز فني، وطلبك هيظهر هنا مع حالته.', 'اطلب صنايعي', 'pros.html'));
        return;
      }
      list.forEach(function (b) { host.appendChild(orderCard(b)); });
      if (param('new')) toast('تم تسجيل الطلب ' + param('new') + ' — هنتواصل معاك لتأكيد الميعاد');
    }).catch(function (err) {
      host.textContent = '';
      host.appendChild(emptyState('alert', 'مقدرناش نجيب طلباتك', 'في مشكلة في الاتصال. جرّب تاني.', 'حاول تاني', 'orders.html'));
      fail(err);
    });

    function orderCard(b) {
      var card = el('article', 'order-card');
      var top = el('div', 'order-top');
      var ib = el('div', 'ico-badge'); ib.appendChild(icon(craftIconOf(b.worker && b.worker.craft)));
      top.appendChild(ib);
      var title = el('div', 'order-title');
      var cname = craftName(b.worker && b.worker.craft) || 'خدمة';
      var ttl = el('b', null, cname + ' — '); ttl.appendChild(el('span', 'selectable', b.code)); title.appendChild(ttl);
      title.appendChild(el('span', null, 'اتعمل في ' + new Date(b.created_at).toLocaleDateString('ar-EG-u-nu-latn')));
      top.appendChild(title);
      var st = STATUS[b.status] || { label: b.status, cls: '' };
      top.appendChild(el('span', 'status' + st.cls, st.label));
      card.appendChild(top);

      var idx = FLOW.indexOf(b.status);
      var tl = el('ol', 'timeline');
      FLOW.forEach(function (s, i) {
        var li = el('li', i <= idx && b.status !== 'cancelled' ? 'done' : '');
        var dot = el('span', 'dot'); dot.appendChild(icon(i <= idx && b.status !== 'cancelled' ? 'check' : 'clock'));
        li.appendChild(dot); li.appendChild(el('span', 'tl-label', STATUS[s].label));
        tl.appendChild(li);
      });
      if (b.status === 'cancelled') {
        var cl = el('li', 'cancel');
        var cd = el('span', 'dot'); cd.appendChild(icon('x')); cl.appendChild(cd);
        cl.appendChild(el('span', 'tl-label', 'ملغي')); tl.appendChild(cl);
      }
      card.appendChild(tl);

      var rows = el('dl', 'order-rows');
      [['الفني', (b.worker && b.worker.full_name) || 'أي فني متاح'],
       ['الميعاد', b.scheduled_date + ' — ' + String(b.scheduled_slot).replace('-', ' — ')],
       ['العنوان', b.address || '—'],
       ['السعر', arNum(b.price_egp) + ' ج.م']].forEach(function (r) {
        var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); rows.appendChild(d);
      });
      card.appendChild(rows);

      /* التقييم بييجي من الـ API: null لو ماتقيّمش */
      var shownRating = b.review ? b.review.rating : null;
      if (shownRating) {
        var doneRow = el('div', 'rating-done');
        doneRow.appendChild(el('span', null, 'تقييمك:'));
        var rr = el('span', 'rate'); rr.appendChild(icon('star')); rr.appendChild(el('span', null, arNum(shownRating))); doneRow.appendChild(rr);
        card.appendChild(doneRow);
      }

      var acts = el('div', 'order-actions');
      var again = el('a', 'btn btn-sm btn-navy', 'احجز تاني');
      again.href = 'booking.html?worker=' + encodeURIComponent((b.worker && b.worker.id) || '');
      acts.appendChild(again);
      if (b.status === 'done' && !shownRating) {
        var rateBtn = el('button', 'btn btn-sm btn-primary', 'قيّم الشغل');
        rateBtn.type = 'button';
        rateBtn.addEventListener('click', function () {
          var box = el('div', 'rate-box'), stars = 0;
          var row = el('div', 'stars');
          for (var i = 1; i <= 5; i++) {
            (function (i) {
              var s = el('button', 'star-btn'); s.type = 'button';
              s.setAttribute('aria-label', i + ' من ٥'); s.appendChild(icon('star'));
              s.addEventListener('click', function () {
                stars = i;
                $$('.star-btn', row).forEach(function (x, k) { x.classList.toggle('on', k < i); });
              });
              row.appendChild(s);
            })(i);
          }
          var note = el('textarea', 'textarea'); note.placeholder = 'اكتب رأيك في الشغل (اختياري)';
          var save = el('button', 'btn btn-sm btn-primary', 'حفظ التقييم'); save.type = 'button';
          save.addEventListener('click', function () {
            if (!stars) { toast('اختار عدد النجوم الأول', 'error'); return; }
            var done = busy(save, 'بنحفظ…');
            reviewBooking(b.id, stars, note.value).then(function () {
              toast('شكراً على تقييمك'); PAGES.orders();
            }).catch(function (err) { done(); fail(err); });
          });
          box.appendChild(row); box.appendChild(note); box.appendChild(save);
          card.appendChild(box); rateBtn.remove();
        });
        acts.appendChild(rateBtn);
      }
      if (b.status === 'waiting' || b.status === 'accepted') {
        var cancel = el('button', 'btn btn-sm btn-ghost-hero', 'إلغاء الطلب');
        cancel.type = 'button';
        cancel.addEventListener('click', function () {
          var done = busy(cancel, 'بنلغي…');
          setBookingStatus(b.id, 'cancelled').then(function () { toast('تم إلغاء الطلب ' + b.code); PAGES.orders(); })
            .catch(function (err) { done(); fail(err); });
        });
        acts.appendChild(cancel);
      }
      card.appendChild(acts);
      return card;
    }
  };

  /* profile */
  PAGES.profile = function () {
    if (!requireAuth('profile.html')) return;
    var nameOut = $('#pfName'), emailOut = $('#pfEmail'), phoneOut = $('#pfPhone'), cityOut = $('#pfCity'), av = $('#pfAvatar'), ordersCount = $('#pfOrders');
    getMe().then(function (u) {
      nameOut.textContent = u.full_name || '—';
      emailOut.textContent = u.email || '—';
      phoneOut.textContent = u.phone || '—';
      cityOut.textContent = u.governorate || '—';
      av.textContent = initials(u.full_name);
      var fName = $('#pfNameInput'), fPhone = $('#pfPhoneInput'), fCity = $('#pfCityInput');
      fName.value = u.full_name || ''; fPhone.value = u.phone || ''; fCity.value = u.governorate || '';
    }).catch(function (err) { fail(err); });
    getBookings().then(function (l) { ordersCount.textContent = arNum(l.length); }).catch(function () {});

    var form = $('#profileForm');
    if (form) {
      bindLiveClear(form);
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fName = $('#pfNameInput'), fPhone = $('#pfPhoneInput'), fCity = $('#pfCityInput'), ok = true;
        if (fName.value.trim().length < 3) { setError(fName, 'اكتب اسمك بالكامل'); ok = false; }
        if (fPhone.value && !validPhone(fPhone.value)) { setError(fPhone, 'رقم موبايل مصري صحيح'); ok = false; }
        if (!fCity.value.trim()) { setError(fCity, 'اكتب المحافظة'); ok = false; }
        if (!ok) return;
        var done = busy(form.querySelector('button[type=submit]'), 'بنحفظ…');
        patchMe({ full_name: fName.value.trim(), phone: fPhone.value.replace(/[\s-]/g, ''), governorate: fCity.value.trim() })
          .then(function () { toast('تم حفظ بياناتك'); setTimeout(function () { location.reload(); }, 600); })
          .catch(function (err) { done(); fail(err); });
      });
    }
    var out = $('#logoutBtn');
    if (out) out.addEventListener('click', logout);
  };

  /* admin */
  PAGES.admin = function () {
    if (!requireAuth('admin.html')) return;
    var tabPros = $('#tabPros'), tabOrders = $('#tabOrders'), panePros = $('#panePros'), paneOrders = $('#paneOrders');
    var summary = $('#adminSummary');
    function tabs(which) {
      var onPros = which === 'pros';
      tabPros.setAttribute('aria-selected', onPros ? 'true' : 'false');
      tabOrders.setAttribute('aria-selected', onPros ? 'false' : 'true');
      panePros.hidden = !onPros; paneOrders.hidden = onPros;
    }
    tabPros.addEventListener('click', function () { tabs('pros'); });
    tabOrders.addEventListener('click', function () { tabs('orders'); });

    adminOverview().then(function (o) {
      if (!summary) return;
      summary.textContent = '';
      [[arNum(o.bookings), 'حجز'], [arNum(o.workers), 'فني'], [arNum(o.customers), 'عميل'], [arNum(o.pending_bookings), 'بانتظار التأكيد']].forEach(function (s) {
        var d = el('div', 'stat'); d.appendChild(el('b', null, s[0])); d.appendChild(el('span', null, s[1])); summary.appendChild(d);
      });
    }).catch(function () {});

    function renderPros() {
      panePros.appendChild(loadingState('بنجيب الفنيين…'));
      adminWorkers().then(function (list) {
        panePros.textContent = '';
        var bar = el('div', 'admin-bar');
        bar.appendChild(el('h2', null, 'الفنيين (' + arNum(list.length) + ')'));
        panePros.appendChild(bar);
        if (!list.length) { panePros.appendChild(emptyState('user', 'مفيش فنيين', 'لسه مفيش فنيين مسجلين على المنصة.')); return; }
        var table = el('div', 'admin-table');
        list.forEach(function (w) {
          var row = el('div', 'admin-row');
          var who = el('div', 'admin-who');
          who.appendChild(el('div', 'avatar ' + avatarColor(w.id), initials(w.full_name)));
          var t = el('div');
          t.appendChild(el('b', null, w.full_name));
          var craftLabel = craftName(w.craft);
          if (!craftLabel && w.crafts) {
            craftLabel = (Array.isArray(w.crafts) ? w.crafts : [w.crafts]).map(function (c) { return craftName(c); }).filter(Boolean).join('، ');
          }
          var bits = [craftLabel, w.area || w.governorate || ''];
          if (w.min_price_egp != null) bits.push('من ' + arNum(w.min_price_egp) + ' ج.م');
          t.appendChild(el('span', null, bits.filter(Boolean).join(' · ')));
          who.appendChild(t); row.appendChild(who);
          var acts = el('div', 'order-actions');
          var ver = el('button', 'btn btn-sm ' + (w.is_verified === false ? 'btn-navy' : 'btn-primary'), w.is_verified === false ? 'توثيق' : 'موثق');
          ver.type = 'button';
          ver.addEventListener('click', function () {
            patchWorker(w.id, { is_verified: !(w.is_verified !== false) }).then(function () {
              toast('اتحدثت حالة ' + w.full_name); renderPros();
            }).catch(fail);
          });
          acts.appendChild(ver);
          var avail = el('button', 'btn btn-sm btn-navy', w.is_available ? 'إيقاف مؤقت' : 'تفعيل');
          avail.type = 'button';
          avail.addEventListener('click', function () {
            patchWorker(w.id, { is_available: !w.is_available }).then(function () { toast('اتحدثت الحالة'); renderPros(); }).catch(fail);
          });
          acts.appendChild(avail);
          row.appendChild(acts);
          table.appendChild(row);
        });
        panePros.appendChild(table);
      }).catch(function (err) {
        panePros.textContent = '';
        panePros.appendChild(emptyState('alert', 'مقدرناش نجيب الفنيين', 'جرّب تاني.', 'حاول تاني', 'admin.html'));
        fail(err);
      });
    }

    function renderOrders() {
      paneOrders.appendChild(loadingState('بنجيب الحجوزات…'));
      adminBookings().then(function (list) {
        paneOrders.textContent = '';
        var bar = el('div', 'admin-bar');
        bar.appendChild(el('h2', null, 'الحجوزات (' + arNum(list.length) + ')'));
        paneOrders.appendChild(bar);
        if (!list.length) { paneOrders.appendChild(emptyState('list', 'مفيش حجوزات', 'أول ما حد يحجز من الموقع، الطلب هيظهر هنا.')); return; }
        list.forEach(function (b) {
          var card = el('article', 'order-card');
          var top = el('div', 'order-top');
          var ib = el('div', 'ico-badge'); ib.appendChild(icon(craftIconOf(b.worker && b.worker.craft)));
          top.appendChild(ib);
          var title = el('div', 'order-title');
          title.appendChild(el('b', null, (craftName(b.worker && b.worker.craft) || 'خدمة') + ' — ' + b.code));
          title.appendChild(el('span', null, b.scheduled_date + ' — ' + String(b.scheduled_slot).replace('-', ' — ')));
          top.appendChild(title);
          var st = STATUS[b.status] || { label: b.status, cls: '' };
          top.appendChild(el('span', 'status' + st.cls, st.label));
          card.appendChild(top);
          var rows = el('dl', 'order-rows');
          [['الفني', (b.worker && b.worker.full_name) || '—'], ['العنوان', b.address || '—'], ['السعر', arNum(b.price_egp) + ' ج.م']].forEach(function (r) {
            var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); rows.appendChild(d);
          });
          card.appendChild(rows);
          var acts = el('div', 'order-actions');
          var NEXT = { waiting: ['accepted', 'cancelled'], accepted: ['on_the_way', 'cancelled'], on_the_way: ['done'], done: [], cancelled: [] };
          (NEXT[b.status] || []).forEach(function (s) {
            var btn = el('button', 'btn btn-sm ' + (s === b.status ? 'btn-primary' : 'btn-navy'), STATUS[s].label);
            btn.type = 'button';
            btn.addEventListener('click', function () {
              var done = busy(btn, '…');
              setBookingStatus(b.id, s).then(function () { toast('الطلب ' + b.code + ' بقى: ' + STATUS[s].label); renderOrders(); })
                .catch(function (err) { done(); fail(err); });
            });
            acts.appendChild(btn);
          });
          card.appendChild(acts);
          paneOrders.appendChild(card);
        });
      }).catch(function (err) {
        paneOrders.textContent = '';
        paneOrders.appendChild(emptyState('alert', 'مقدرناش نجيب الحجوزات', 'جرّب تاني.', 'حاول تاني', 'admin.html'));
        fail(err);
      });
    }

    renderPros(); renderOrders(); tabs('pros');
  };


  /* ---- services index ---- */
  PAGES.services = function () {
    var host = $('#craftsAll');
    if (!host) return;
    host.appendChild(loadingState('بنجيب الخدمات…'));
    getCrafts().then(function (list) {
      host.textContent = '';
      list.forEach(function (c) {
        var a = el('a', 'craft-c');
        a.href = 'service.html?craft=' + encodeURIComponent(c.slug);
        var ic = el('span', 'cc-ico'); ic.appendChild(icon(craftIcon(c.icon))); a.appendChild(ic);
        a.appendChild(el('b', null, c.name_ar));
        a.appendChild(el('span', null, 'من ' + arNum(c.min_price_egp) + ' ج.م'));
        host.appendChild(a);
      });
    }).catch(function (err) {
      host.textContent = '';
      host.appendChild(emptyState('alert', 'مقدرناش نجيب الخدمات', 'في مشكلة في الاتصال. جرّب تاني.', 'حاول تاني', 'services.html'));
      fail(err);
    });
  };

  /* ---- single service ---- */
  PAGES.service = function () {
    var grid = $('#craftWorkers');
    if (!grid) return;
    var slug = param('craft');
    grid.appendChild(loadingState('بنجيب الفنيين…'));
    Promise.all([getCrafts(), getWorkers({ craft: slug })]).then(function (res) {
      var craft = null;
      res[0].forEach(function (c) { if (c.slug === slug) craft = c; });
      var list = res[1];
      if (craft) {
        $('#crumbCraft').textContent = craft.name_ar;
        $('#craftTitle').textContent = craft.name_ar;
        $('#craftTag').textContent = craft.tagline_ar || '';
        $('#craftPrice').textContent = arNum(craft.min_price_egp) + ' ج.م';
        $('#craftBook').href = 'pros.html?craft=' + encodeURIComponent(slug);
        document.title = craft.name_ar + ' — المصلحتي';
      }
      grid.textContent = '';
      if (!list.length) {
        grid.appendChild(emptyState('user', 'مفيش فنيين في القسم ده دلوقتي', 'بنضيف فنيين جدد كل أسبوع. جرّب قسم تاني أو بص على كل الفنيين.', 'كل الفنيين', 'pros.html'));
        return;
      }
      list.forEach(function (w) {
        var card = el('article', 'pro-card');
        var top = el('div', 'pro-card-top');
        var av = avatarEl(w, 'md');
        var meta = el('div', 'pro-meta');
        meta.appendChild(el('strong', null, w.full_name));
        meta.appendChild(el('span', null, (w.area || '') + (w.governorate ? '، ' + w.governorate : '')));
        var rate = el('span', 'rate'); rate.appendChild(icon('star')); rate.appendChild(el('span', null, arNum(w.rating)));
        meta.appendChild(rate);
        top.appendChild(av); top.appendChild(meta);
        card.appendChild(top);
        var foot = el('div', 'pro-foot');
        var price = el('div', 'price', 'من ' + arNum(w.min_price_egp) + ' ج.م');
        var acts = el('div', 'order-actions');
        var d = el('a', 'btn btn-sm btn-navy', 'التفاصيل'); d.href = 'pro.html?id=' + encodeURIComponent(w.id);
        var bk = el('a', 'btn btn-sm btn-primary', 'احجز'); bk.href = 'booking.html?worker=' + encodeURIComponent(w.id);
        acts.appendChild(d); acts.appendChild(bk);
        foot.appendChild(price); foot.appendChild(acts);
        card.appendChild(foot);
        grid.appendChild(card);
      });
    }).catch(function (err) {
      grid.textContent = '';
      grid.appendChild(emptyState('alert', 'مقدرناش نجيب بيانات القسم', 'جرّب تاني بعد شوية.', 'حاول تاني', 'services.html'));
      fail(err);
    });
  };

  /* ------------------------------------------------------------- boot */
  window.addEventListener('error', function () {
    if (window.__mosErrShown) return;
    window.__mosErrShown = true;
    setTimeout(function () { window.__mosErrShown = false; }, 4000);
    toast('حصل خطأ في تحميل جزء من الصفحة. حدّث الصفحة وجرب تاني.', 'error', function () { location.reload(); });
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    if (r && r.offline) return;
    if (typeof r === 'string' || (r && r.message)) fail(r);
  });

  /* منع النسخ والقائمة اليمين والسحب — من غير ما يأثر على الحقول */
  function lockCopy() {
    document.addEventListener('contextmenu', function (e) {
      if (e.target.closest('input, textarea, select, [contenteditable="true"], .selectable')) return;
      e.preventDefault();
    });
    document.addEventListener('dragstart', function (e) {
      if (e.target.closest('input, textarea, .selectable')) return;
      e.preventDefault();
    });
    document.addEventListener('copy', function (e) {
      var sel = String(window.getSelection ? window.getSelection() : '');
      var t = e.target;
      if (sel && t && t.closest && t.closest('.selectable')) return;
      if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      e.preventDefault();
    });
  }

  function boot() {
    lockCopy();
    document.body.insertAdjacentHTML('afterbegin', SPRITE);
    initTheme();
    header();
    footer();
    if (!document.getElementById('app-toast')) {
      var t = el('div'); t.id = 'app-toast'; document.body.appendChild(t);
    }
    if (exchangeOAuth()) return;
    var page = document.body.getAttribute('data-page');
    if (page && PAGES[page]) PAGES[page]();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MOS = {
    toast: toast, user: currentUser, logout: logout,
    topWorkers: function (cb) {
      getWorkers({}).then(function (list) {
        cb(list.slice().sort(function (a, b) { return b.rating - a.rating; }).map(function (w) {
          return {
            id: w.id, name: w.full_name, craft: w.craft.name_ar, area: w.area || w.governorate,
            rating: arNum(w.rating), price: arNum(w.min_price_egp), initial: initials(w.full_name),
            available: w.is_available !== false, craftSlug: w.craft.slug, avatar_url: w.avatar_url || '',
            tone: craftTone(w.craft && w.craft.slug)
          };
        }));
      }).catch(function () { cb(null); });
    }
  };
})();
