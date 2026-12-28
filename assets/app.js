/* =========================================================================
   المصلحتي — طبقة التطبيق المشتركة
   - هيدر وفوتر وبار موبايل واحد لكل الصفحات (مفيش تكرار في HTML)
   - الوضع الليلي/النهاري
   - مخزن البيانات: Supabase لو المفاتيح متظبطة، وإلا مخزن محلي للمعاينة
   - كل النصوص بتترسم بـ textContent (حماية من XSS)
   ========================================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- utils */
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

  /* ----------------------------------------------------------------- api */
  /* كل طلب للباك اند بيمر من هنا. مفيش أي مفتاح قاعدة بيانات في الواجهة. */
  function api(path, opts) {
    var base = (CFG.apiBase || '').replace(/\/$/, '');
    if (!base) return Promise.reject({ offline: true });
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json' };
    var s = session();
    if (s && s.token) headers.Authorization = 'Bearer ' + s.token;
    return fetch(base + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      credentials: 'omit'
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) throw (data && data.message) || 'حصل خطأ في الاتصال بالسيرفر (' + r.status + ')';
        return data;
      });
    });
  }
  function online() { return !!(CFG.apiBase || '').trim(); }

  /* --------------------------------------------------------------- store */
  /* مخزن محلي للمعاينة — بيتبدل بـ Supabase بمجرد ما config.js يتظبط */
  var DB_KEY = 'moslehathy.db.v1';
  function db() {
    try { return JSON.parse(localStorage.getItem(DB_KEY)) || { users: [], orders: [] }; }
    catch (e) { return { users: [], orders: [] }; }
  }
  function saveDb(d) { try { localStorage.setItem(DB_KEY, JSON.stringify(d)); } catch (e) {} }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function hash(text) {
    if (window.crypto && window.crypto.subtle) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode('mos|' + text))
        .then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ('0' + b.toString(16)).slice(-2);
          }).join('');
        }).catch(function () { return fallbackHash(text); });
    }
    return Promise.resolve(fallbackHash(text));
  }
  function fallbackHash(text) {
    var h = 5381, s = 'mos|' + text;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return 'f' + h.toString(16);
  }

  /* session: التوكن بس بيتخزن في المتصفح */
  function session() {
    try { return JSON.parse(localStorage.getItem(CFG.storageKey || 'moslehathy.session')) || null; }
    catch (e) { return null; }
  }
  function setSession(s) {
    try {
      if (s) localStorage.setItem(CFG.storageKey || 'moslehathy.session', JSON.stringify(s));
      else localStorage.removeItem(CFG.storageKey || 'moslehathy.session');
    } catch (e) {}
  }
  function currentUser() {
    var s = session();
    if (!s) return null;
    var d = db();
    for (var i = 0; i < d.users.length; i++) if (d.users[i].id === s.userId) return d.users[i];
    return null;
  }

  /* ---------------------------------------------------------------- data */
  var CRAFTS = [
    { slug: 'plumb', name: 'سباكة', icon: 'plumb', from: 150, desc: 'تسليك مواسير، تركيب سخان، إصلاح تسريبات' },
    { slug: 'elec', name: 'كهرباء', icon: 'elec', from: 120, desc: 'أعطال، لوحات، تركيب إضاءة ومفاتيح' },
    { slug: 'ac', name: 'تكييف وتبريد', icon: 'ac', from: 250, desc: 'تركيب، صيانة، تنظيف وحدات' },
    { slug: 'carp', name: 'نجارة', icon: 'carp', from: 200, desc: 'أبواب، مطابخ، إصلاحات خشب' },
    { slug: 'paint', name: 'نقاشة ودهانات', icon: 'paint', from: 180, desc: 'دهان حوائط، معجون، ورق حائط' },
    { slug: 'alu', name: 'ألومنيوم', icon: 'alu', from: 220, desc: 'شبابيك، بلكونات، سلك وقطاعات' },
    { slug: 'plaster', name: 'محارة وترميم', icon: 'plaster', from: 260, desc: 'محارة، سيراميك، ترميم حوائط' },
    { slug: 'clean', name: 'تنظيف', icon: 'clean', from: 140, desc: 'شقق، سجاد، خزانات ومجالس' }
  ];
  var PROS = [
    { id: 'p1', name: 'محمود عبد الرحمن', craft: 'plumb', city: 'القاهرة', area: 'مدينة نصر', rate: 4.9, jobs: 312, years: 12, from: 150, tags: ['تسليكات', 'سخانات', 'تسريب مياه'], about: 'سباك محترف بخبرة ١٢ سنة في الشقق والعمارات، شغل نضيف والتزام بالمواعيد.', color: 'c2' },
    { id: 'p2', name: 'أحمد السيد', craft: 'elec', city: 'الجيزة', area: 'الدقي', rate: 4.8, jobs: 268, years: 9, from: 130, tags: ['لوحات', 'إضاءة', 'أعطال'], about: 'كهربائي متخصص في أعطال اللوحات وتركيب الإضاءة الحديثة، بيفحص قبل ما يشتغل.', color: 'c1' },
    { id: 'p3', name: 'كريم فتحي', craft: 'ac', city: 'القاهرة', area: 'المعادي', rate: 4.9, jobs: 401, years: 11, from: 250, tags: ['تكييف سبليت', 'صيانة', 'فريون'], about: 'فني تكييف معتمد، بيعمل صيانة دورية وتنظيف كامل للوحدات مع ضمان على الشغل.', color: 'c3' },
    { id: 'p4', name: 'مصطفى كامل', craft: 'carp', city: 'القاهرة', area: 'شبرا', rate: 4.7, jobs: 189, years: 15, from: 200, tags: ['أبواب', 'مطابخ', 'إصلاح'], about: 'نجار موبيليا وأبواب، بيصلح ويعدّل على المقاس وبيشتغل في مكانه.', color: 'c4' },
    { id: 'p5', name: 'حسن الشريف', craft: 'paint', city: 'الجيزة', area: 'فيصل', rate: 4.8, jobs: 226, years: 10, from: 180, tags: ['دهانات بلاستيك', 'معجون', 'ديكور'], about: 'نقاش بيده تفاصيل ديكور ودهانات حوائط، وبيغطي الأثاث قبل الشغل.', color: 'c2' },
    { id: 'p6', name: 'إبراهيم عادل', craft: 'alu', city: 'القاهرة', area: 'حلوان', rate: 4.6, jobs: 154, years: 8, from: 220, tags: ['شبابيك', 'بلكونات', 'سلك'], about: 'ألومنيوم وشبك بلكونات، مقاسات دقيقة وتركيب سريع.', color: 'c1' },
    { id: 'p7', name: 'سعيد أبو زيد', craft: 'plaster', city: 'القليوبية', area: 'بنها', rate: 4.7, jobs: 132, years: 14, from: 260, tags: ['محارة', 'سيراميك', 'ترميم'], about: 'محارة وترميم حوائط، بيشتغل باليومية أو بالمقطوعة حسب الشغل.', color: 'c3' },
    { id: 'p8', name: 'نادية سالم', craft: 'clean', city: 'القاهرة', area: 'التجمع الخامس', rate: 5.0, jobs: 98, years: 6, from: 140, tags: ['تنظيف شقق', 'سجاد', 'خزانات'], about: 'فريق تنظيف متكامل للشقق والسجاد والخزانات، بمواد آمنة على الأطفال.', color: 'c4' },
    { id: 'p9', name: 'طارق منصور', craft: 'plumb', city: 'الإسكندرية', area: 'سيدي جابر', rate: 4.8, jobs: 204, years: 13, from: 160, tags: ['سخانات', 'مواسير', 'صرف'], about: 'سباك في الإسكندرية، متخصص في تسليك الصرف وتركيب السخانات.', color: 'c2' }
  ];
  function craftOf(slug) {
    for (var i = 0; i < CRAFTS.length; i++) if (CRAFTS[i].slug === slug) return CRAFTS[i];
    return null;
  }
  function proById(id) {
    for (var i = 0; i < PROS.length; i++) if (PROS[i].id === id) return PROS[i];
    return null;
  }
  function initials(name) {
    return String(name || '؟').trim().charAt(0) || '؟';
  }
  function arNum(n) {
    var s = String(n);
    return s.replace(/\./g, '\u066B').replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  /* ---------------------------------------------------------------- auth */
  function requireAuth(next) {
    if (currentUser()) return true;
    go('login.html?next=' + encodeURIComponent(next || location.pathname.split('/').pop() + location.search));
    return false;
  }
  function signUp(data) {
    if (online()) {
      return api('/auth/signup', { method: 'POST', body: data }).then(function (res) {
        setSession({ userId: res.user.id, token: res.token });
        var d0 = db(); d0.users.push(res.user); saveDb(d0);
        return res.user;
      });
    }
    var d = db();
    var email = data.email.trim().toLowerCase();
    for (var i = 0; i < d.users.length; i++) {
      if (d.users[i].email === email) return Promise.reject('الإيميل ده مسجل قبل كده. جرّب تسجيل الدخول.');
      if (d.users[i].phone === data.phone) return Promise.reject('رقم الموبايل ده مسجل قبل كده.');
    }
    return hash(data.password).then(function (h) {
      var user = {
        id: uid(), name: data.name.trim(), email: email, phone: data.phone,
        city: data.city, pass: h, createdAt: new Date().toISOString()
      };
      d.users.push(user); saveDb(d);
      setSession({ userId: user.id, token: uid() + uid() });
      return user;
    });
  }
  function signIn(login, password) {
    if (online()) {
      return api('/auth/login', { method: 'POST', body: { login: login, password: password } })
        .then(function (res) {
          setSession({ userId: res.user.id, token: res.token });
          var d0 = db();
          if (!d0.users.some(function (u) { return u.id === res.user.id; })) d0.users.push(res.user);
          saveDb(d0);
          return res.user;
        });
    }
    var d = db(), key = String(login).trim().toLowerCase();
    var found = null;
    for (var i = 0; i < d.users.length; i++) {
      if (d.users[i].email === key || d.users[i].phone === key) { found = d.users[i]; break; }
    }
    if (!found) return Promise.reject('مفيش حساب بالإيميل أو الرقم ده. تقدر تعمل حساب جديد.');
    return hash(password).then(function (h) {
      if (h !== found.pass) throw 'كلمة السر غلط. جرّب تاني.';
      setSession({ userId: found.id, token: uid() + uid() });
      return found;
    });
  }
  function signOut() { setSession(null); go('index.html'); }
  function saveProfile(patch) {
    var u = currentUser();
    if (!u) return Promise.reject('لازم تسجل دخول الأول.');
    var d = db();
    for (var i = 0; i < d.users.length; i++) {
      if (d.users[i].id === u.id) {
        d.users[i].name = patch.name != null ? patch.name : d.users[i].name;
        d.users[i].phone = patch.phone != null ? patch.phone : d.users[i].phone;
        d.users[i].city = patch.city != null ? patch.city : d.users[i].city;
        d.users[i].address = patch.address != null ? patch.address : d.users[i].address;
      }
    }
    saveDb(d);
    return Promise.resolve(currentUser());
  }

  /* --------------------------------------------------------------- orders */
  function createOrder(o) {
    if (online()) {
      return api('/orders', { method: 'POST', body: o }).then(function (res) { return res.order || res; });
    }
    var u = currentUser();
    if (!u) return Promise.reject('لازم تسجل دخول الأول.');
    var d = db();
    var order = {
      id: 'MO-' + Math.floor(100000 + Math.random() * 899999),
      userId: u.id, craft: o.craft, proId: o.proId || '', proName: o.proName || '',
      date: o.date, slot: o.slot, address: o.address, notes: o.notes || '',
      price: o.price, status: 'قيد المراجعة', createdAt: new Date().toISOString()
    };
    d.orders.push(order); saveDb(d);
    return Promise.resolve(order);
  }
  function myOrders() {
    var u = currentUser();
    if (!u) return [];
    return db().orders.filter(function (o) { return o.userId === u.id; })
      .sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }
  function cancelOrder(id) {
    var d = db(), u = currentUser();
    for (var i = 0; i < d.orders.length; i++) {
      if (d.orders[i].id === id && u && d.orders[i].userId === u.id) {
        d.orders[i].status = 'ملغي'; saveDb(d); return Promise.resolve(true);
      }
    }
    return Promise.reject('مش لاقي الطلب.');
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

  /* حالات التحميل على أي زرار */
  function busy(btn, text) {
    if (!btn) return function () {};
    var old = btn.textContent, w = btn.style.minWidth;
    btn.disabled = true; btn.style.minWidth = btn.offsetWidth + 'px'; btn.textContent = text || 'لحظة…';
    return function () { btn.disabled = false; btn.textContent = old; btn.style.minWidth = w; };
  }
  function fail(err, retry) {
    var msg = typeof err === 'string' ? err : (err && err.message) || 'حصل خطأ غير متوقع. جرّب تاني.';
    toast(msg, 'error', retry);
  }

  /* --------------------------------------------------------------- chrome */
  var NAV = [
    { href: 'index.html', label: 'الرئيسية', key: 'home' },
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
            ? '<a class="btn btn-sm btn-login" href="profile.html">' + String(u.name).split(' ')[0] + '</a>'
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
  function escapeText(s) { return String(s == null ? '' : s); }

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
            '<div class="footer-col"><h3>المنصة</h3><a href="index.html">الرئيسية</a><a href="pros.html">الفنيين</a><a href="index.html#how">إزاي بنشتغل</a></div>' +
            '<div class="footer-col"><h3>حسابك</h3><a href="login.html">تسجيل الدخول</a><a href="signup.html">حساب جديد</a><a href="orders.html">طلباتي</a></div>' +
            '<div class="footer-col"><h3>مساعدة</h3><a href="index.html#faq">أسئلة شائعة</a><a href="profile.html">الملف الشخصي</a><a href="booking.html">احجز خدمة</a></div>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>© 2026 المصلحتي — كل الحقوق محفوظة</span>' +
          '<span class="footer-badge"><svg width="13" height="13" aria-hidden="true"><use href="#i-info"/></svg> نسخة معاينة</span>' +
        '</div>' +
      '</div></footer>' +
      '<a class="fab" href="pros.html" aria-label="اطلب صنايعي">' +
        '<svg aria-hidden="true"><use href="#i-wrench"/></svg><span>اطلب صنايعي</span></a>';
  }

  /* ------------------------------------------------------------ validation */
  function setError(field, msg) {
    var wrap = field.closest('.field');
    if (!wrap) return;
    var e = $('.err', wrap);
    if (msg) { wrap.classList.add('invalid'); if (e) e.textContent = msg; }
    else { wrap.classList.remove('invalid'); if (e) e.textContent = ''; }
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()); }
  function validPhone(v) { return /^01[0125][0-9]{8}$/.test(String(v).replace(/[\s-]/g, '')); }
  function bindLiveClear(form) {
    $$('.input, .select, .textarea', form).forEach(function (f) {
      f.addEventListener('input', function () { setError(f, ''); });
    });
  }

  /* --------------------------------------------------------------- pages */
  var PAGES = {};

  /* ---- login ---- */
  PAGES.login = function () {
    var form = $('#loginForm');
    if (!form) return;
    if (currentUser()) { go('profile.html'); return; }
    bindLiveClear(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var login = $('#loginId'), pass = $('#loginPass'), ok = true;
      if (!login.value.trim()) { setError(login, 'اكتب الإيميل أو رقم الموبايل'); ok = false; }
      if (pass.value.length < 6) { setError(pass, 'كلمة السر ٦ حروف على الأقل'); ok = false; }
      if (!ok) return;
      var btn = $('#loginBtn'), done = busy(btn, 'بندخل…');
      signIn(login.value, pass.value).then(function (u) {
        toast('أهلاً ' + u.name.split(' ')[0] + '، دخلت حسابك');
        setTimeout(function () { go(param('next') || 'profile.html'); }, 500);
      }).catch(function (err) {
        done();
        setError(pass, String(err));
        fail(err, function () { form.dispatchEvent(new Event('submit', { cancelable: true })); });
      });
    });
  };

  /* ---- signup ---- */
  PAGES.signup = function () {
    var form = $('#signupForm');
    if (!form) return;
    if (currentUser()) { go('profile.html'); return; }
    bindLiveClear(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#suName'), email = $('#suEmail'), phone = $('#suPhone'),
          city = $('#suCity'), pass = $('#suPass'), agree = $('#suAgree'), ok = true;
      if (name.value.trim().length < 3) { setError(name, 'اكتب اسمك بالكامل'); ok = false; }
      if (!validEmail(email.value)) { setError(email, 'الإيميل مش صحيح'); ok = false; }
      if (!validPhone(phone.value)) { setError(phone, 'رقم موبايل مصري يبدأ بـ 010 أو 011 أو 012 أو 015'); ok = false; }
      if (!city.value) { setError(city, 'اختار المحافظة'); ok = false; }
      if (pass.value.length < 6) { setError(pass, 'كلمة السر ٦ حروف على الأقل'); ok = false; }
      if (!agree.checked) { setError(agree, 'لازم توافق على الشروط'); ok = false; }
      if (!ok) return;
      var btn = $('#signupBtn'), doneSignup = busy(btn, 'بنعمل الحساب…');
      signUp({ name: name.value, email: email.value, phone: phone.value.replace(/[\s-]/g, ''), city: city.value, password: pass.value })
        .then(function () {
          toast('تم إنشاء حسابك');
          setTimeout(function () { go(param('next') || 'profile.html'); }, 500);
        })
        .catch(function (err) {
          doneSignup();
          setError(email, String(err));
          fail(err, function () { form.dispatchEvent(new Event('submit', { cancelable: true })); });
        });
    });
  };

  /* ---- pros list ---- */
  PAGES.pros = function () {
    var grid = $('#prosGrid');
    if (!grid) return;
    var q = $('#proSearch'), craftSel = $('#proCraft'), sortSel = $('#proSort'), count = $('#proCount');

    function render() {
      var term = q.value.trim(), craft = craftSel.value, sort = sortSel.value;
      var list = PROS.filter(function (p) {
        var c = craftOf(p.craft);
        if (craft && p.craft !== craft) return false;
        if (!term) return true;
        return (p.name + ' ' + (c ? c.name : '') + ' ' + p.area + ' ' + p.city + ' ' + p.tags.join(' ')).indexOf(term) > -1;
      });
      if (sort === 'rate') list.sort(function (a, b) { return b.rate - a.rate; });
      if (sort === 'price') list.sort(function (a, b) { return a.from - b.from; });
      if (sort === 'jobs') list.sort(function (a, b) { return b.jobs - a.jobs; });

      grid.textContent = '';
      count.textContent = 'متاح ' + arNum(list.length) + ' فني';
      if (!list.length) {
        var e = el('div', 'panel empty');
        var b = el('div', 'ico-badge'); b.appendChild(icon('search'));
        e.appendChild(b);
        e.appendChild(el('h3', null, 'مفيش فني بالبحث ده'));
        e.appendChild(el('p', null, 'جرّب كلمة تانية أو شيل الفلتر واختار القسم من الأول.'));
        grid.appendChild(e);
        return;
      }
      list.forEach(function (p) {
        var c = craftOf(p.craft);
        var card = el('article', 'pro-card');
        var top = el('div', 'pro-card-top');
        var av = el('div', 'avatar ' + p.color, initials(p.name));
        var badge = el('span', 'badge'); badge.appendChild(icon('check')); av.appendChild(badge);
        var meta = el('div', 'pro-meta');
        meta.appendChild(el('strong', null, p.name));
        var sub = el('span', null, (c ? c.name : '') + ' · ' + p.area + '، ' + p.city);
        meta.appendChild(sub);
        var rate = el('span', 'rate');
        rate.appendChild(icon('star'));
        rate.appendChild(el('span', null, arNum(p.rate)));
        rate.appendChild(el('span', null, '(' + arNum(p.jobs) + ' شغلانة)'));
        meta.appendChild(rate);
        top.appendChild(av); top.appendChild(meta);
        card.appendChild(top);

        var tags = el('div', 'pro-tags');
        p.tags.forEach(function (t) { tags.appendChild(el('span', 'chip', t)); });
        tags.appendChild(el('span', 'chip muted', 'خبرة ' + p.years + ' سنة'));
        card.appendChild(tags);

        var foot = el('div', 'pro-foot');
        var price = el('div', 'price', 'من ' + arNum(p.from) + ' ج.م');
        price.appendChild(el('small', null, ' للزيارة'));
        var actions = el('div', 'order-actions');
        var details = el('a', 'btn btn-sm btn-navy', 'التفاصيل');
        details.href = 'pro.html?id=' + encodeURIComponent(p.id);
        var book = el('a', 'btn btn-sm btn-primary', 'احجز');
        book.href = 'booking.html?pro=' + encodeURIComponent(p.id);
        actions.appendChild(details); actions.appendChild(book);
        foot.appendChild(price); foot.appendChild(actions);
        card.appendChild(foot);
        grid.appendChild(card);
      });
    }
    q.addEventListener('input', render);
    craftSel.addEventListener('change', render);
    sortSel.addEventListener('change', render);
    var pre = param('craft');
    if (pre) craftSel.value = pre;
    render();
  };

  /* ---- pro profile ---- */
  PAGES.pro = function () {
    var host = $('#proProfile');
    if (!host) return;
    var p = proById(param('id'));
    if (!p) {
      var e = el('div', 'panel empty');
      var b = el('div', 'ico-badge'); b.appendChild(icon('alert'));
      e.appendChild(b);
      e.appendChild(el('h3', null, 'الفني مش موجود'));
      e.appendChild(el('p', null, 'يمكن اللينك قديم. ارجع لقايمة الفنيين واختار من هناك.'));
      var back = el('a', 'btn btn-primary', 'كل الفنيين'); back.href = 'pros.html';
      e.appendChild(back); host.appendChild(e); return;
    }
    var c = craftOf(p.craft);
    host.innerHTML = '';
    var hero = el('div', 'profile-hero');
    var av = el('div', 'avatar ' + p.color, initials(p.name));
    var badge = el('span', 'badge'); badge.appendChild(icon('check')); av.appendChild(badge);
    hero.appendChild(av);
    var info = el('div');
    info.appendChild(el('h1', null, p.name));
    var sub = el('div', 'sub');
    var s1 = el('span'); s1.appendChild(icon('wrench')); s1.appendChild(el('span', null, c ? c.name : '')); sub.appendChild(s1);
    var s2 = el('span'); s2.appendChild(icon('pin')); s2.appendChild(el('span', null, p.area + '، ' + p.city)); sub.appendChild(s2);
    var s3 = el('span'); s3.appendChild(icon('shield')); s3.appendChild(el('span', null, 'هوية متحقق منها')); sub.appendChild(s3);
    info.appendChild(sub);
    hero.appendChild(info);
    var cta = el('div', 'form-actions');
    var bookBtn = el('a', 'btn btn-primary', 'احجز مع ' + p.name.split(' ')[0]);
    bookBtn.href = 'booking.html?pro=' + encodeURIComponent(p.id);
    var callBtn = el('a', 'btn btn-white', 'اتصل');
    callBtn.href = 'tel:+201145237482';
    cta.appendChild(bookBtn); cta.appendChild(callBtn);
    hero.appendChild(cta);
    host.appendChild(hero);

    var stats = el('div', 'stat-row');
    [[arNum(p.rate), 'التقييم'], [arNum(p.jobs), 'شغلانة مكتملة'], [arNum(p.years) + ' سنة', 'خبرة']].forEach(function (s) {
      var d = el('div', 'stat'); d.appendChild(el('b', null, s[0])); d.appendChild(el('span', null, s[1])); stats.appendChild(d);
    });
    host.appendChild(stats);

    var two = el('div', 'two-col');
    var left = el('div', 'panel');
    var lh = el('div', 'panel-head');
    var lb = el('div', 'ico-badge'); lb.appendChild(icon('info')); lh.appendChild(lb);
    lh.appendChild(el('h2', null, 'نبذة')); left.appendChild(lh);
    left.appendChild(el('p', null, p.about));
    var ul = el('ul', 'list-plain');
    ['شغل بضمان على الإصلاح', 'بيوصل بمعداته وأدواته', 'أسعار معلنة قبل البدء'].forEach(function (t) {
      var li = el('li'); li.appendChild(icon('check')); li.appendChild(el('span', null, t)); ul.appendChild(li);
    });
    left.appendChild(ul);

    var revHead = el('div', 'panel-head'); revHead.style.marginTop = '18px';
    var rb = el('div', 'ico-badge'); rb.appendChild(icon('star')); revHead.appendChild(rb);
    revHead.appendChild(el('h2', null, 'تقييمات العملاء')); left.appendChild(revHead);
    [['سارة م.', '5', 'جه في الميعاد بالظبط وشغل نضيف، والسعر زي ما اتفقنا.'],
     ['محمد ع.', '4.8', 'شاطر وبيفهم بسرعة، بس اتأخر نص ساعة.'],
     ['هالة ر.', '5', 'أول مرة أحجز من الموقع، التجربة كانت سهلة.']
    ].forEach(function (r) {
      var rv = el('div', 'review');
      var rh = el('div', 'review-head');
      rh.appendChild(el('b', null, r[0]));
      var rt = el('span', 'rate'); rt.appendChild(icon('star')); rt.appendChild(el('span', null, r[1])); rh.appendChild(rt);
      rv.appendChild(rh);
      rv.appendChild(el('p', null, r[2]));
      left.appendChild(rv);
    });

    var right = el('div', 'panel summary');
    var sh = el('div', 'panel-head');
    var sb = el('div', 'ico-badge'); sb.appendChild(icon('card')); sh.appendChild(sb);
    sh.appendChild(el('h2', null, 'السعر')); right.appendChild(sh);
    var r1 = el('div', 'sum-row'); r1.appendChild(el('span', null, 'سعر الزيارة')); r1.appendChild(el('b', null, p.from + ' ج.م')); right.appendChild(r1);
    var r2 = el('div', 'sum-row'); r2.appendChild(el('span', null, 'الدفع')); r2.appendChild(el('span', null, 'كاش بعد إتمام الشغل')); right.appendChild(r2);
    var r3 = el('div', 'sum-row'); r3.appendChild(el('span', null, 'الإلغاء')); r3.appendChild(el('span', null, 'مجاني قبل ٣ ساعات')); right.appendChild(r3);
    var bb = el('a', 'btn btn-primary btn-block', 'احجز الميعاد');
    bb.href = 'booking.html?pro=' + encodeURIComponent(p.id);
    right.appendChild(bb);
    two.appendChild(left); two.appendChild(right);
    host.appendChild(two);
  };

  /* ---- booking ---- */
  PAGES.booking = function () {
    var form = $('#bookingForm');
    if (!form) return;
    var proSel = $('#bkPro'), craftSel = $('#bkCraft'), dateWrap = $('#bkDays'),
        slotWrap = $('#bkSlots'), priceOut = $('#bkPrice'), sumCraft = $('#sumCraft'),
        sumPro = $('#sumPro'), sumDate = $('#sumDate'), sumSlot = $('#sumSlot');

    CRAFTS.forEach(function (c) {
      var o = el('option', null, c.name); o.value = c.slug; craftSel.appendChild(o);
    });
    var prePro = proById(param('pro'));
    PROS.forEach(function (p) {
      var c = craftOf(p.craft);
      var o = el('option', null, p.name + ' — ' + (c ? c.name : ''));
      o.value = p.id; proSel.appendChild(o);
    });
    if (prePro) { proSel.value = prePro.id; craftSel.value = prePro.craft; }
    else if (param('craft')) craftSel.value = param('craft');

    var state = { date: '', slot: '' };

    function days() {
      dateWrap.textContent = '';
      var names = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      for (var i = 0; i < 7; i++) {
        var d = new Date(); d.setDate(d.getDate() + i);
        var iso = d.toISOString().slice(0, 10);
        var b = el('button', 'day'); b.type = 'button';
        b.setAttribute('aria-pressed', state.date === iso ? 'true' : 'false');
        b.appendChild(el('b', null, i === 0 ? 'النهاردة' : i === 1 ? 'بكرة' : names[d.getDay()]));
        b.appendChild(el('span', null, d.getDate() + '/' + (d.getMonth() + 1)));
        (function (iso) {
          b.addEventListener('click', function () {
            state.date = iso;
            $$('.day', dateWrap).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
            b.setAttribute('aria-pressed', 'true');
            setError(dateWrap, '');
            sync();
          });
        })(iso);
        dateWrap.appendChild(b);
      }
    }
    function slots() {
      slotWrap.textContent = '';
      ['09:00 ص', '11:00 ص', '01:00 م', '03:00 م', '05:00 م', '07:00 م', '09:00 م'].forEach(function (s) {
        var b = el('button', 'slot', s); b.type = 'button';
        b.setAttribute('aria-pressed', state.slot === s ? 'true' : 'false');
        b.addEventListener('click', function () {
          state.slot = s;
          $$('.slot', slotWrap).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
          setError(slotWrap, '');
          sync();
        });
        slotWrap.appendChild(b);
      });
    }
    function sync() {
      var p = proById(proSel.value), c = craftOf(craftSel.value);
      sumCraft.textContent = c ? c.name : '—';
      sumPro.textContent = p ? p.name : 'أي فني متاح';
      sumDate.textContent = state.date || '—';
      sumSlot.textContent = state.slot || '—';
      priceOut.textContent = (p ? p.from : (c ? c.from : 0)) + ' ج.م';
    }
    proSel.addEventListener('change', function () {
      var p = proById(proSel.value);
      if (p) craftSel.value = p.craft;
      sync();
    });
    craftSel.addEventListener('change', sync);
    days(); slots(); sync();
    bindLiveClear(form);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!requireAuth('booking.html' + location.search)) return;
      var addr = $('#bkAddress'), notes = $('#bkNotes'), ok = true;
      if (!state.date) { setError(dateWrap, 'اختار اليوم'); ok = false; }
      if (!state.slot) { setError(slotWrap, 'اختار الميعاد'); ok = false; }
      if (addr.value.trim().length < 8) { setError(addr, 'اكتب العنوان بالتفصيل (شارع، رقم عمارة، دور)'); ok = false; }
      if (!ok) { toast('كمّل البيانات الناقصة', 'error'); return; }
      var p = proById(proSel.value);
      var btn = $('#bkSubmit'), doneBook = busy(btn, 'بنحجز…');
      createOrder({
        craft: craftSel.value, proId: p ? p.id : '', proName: p ? p.name : '',
        date: state.date, slot: state.slot, address: addr.value.trim(),
        notes: notes.value.trim(), price: (p ? p.from : craftOf(craftSel.value).from)
      }).then(function (o) {
        toast('تم استلام طلبك ' + o.id);
        setTimeout(function () { go('orders.html?new=' + encodeURIComponent(o.id)); }, 600);
      }).catch(function (err) {
        doneBook();
        fail(err, function () { form.dispatchEvent(new Event('submit', { cancelable: true })); });
      });
    });
  };

  /* ---- orders ---- */
  PAGES.orders = function () {
    var host = $('#ordersList');
    if (!host) return;
    if (!requireAuth('orders.html')) return;
    var list = myOrders();
    host.textContent = '';
    if (!list.length) {
      var e = el('div', 'panel empty');
      var b = el('div', 'ico-badge'); b.appendChild(icon('list'));
      e.appendChild(b);
      e.appendChild(el('h3', null, 'مفيش طلبات لسه'));
      e.appendChild(el('p', null, 'اختار الخدمة اللي محتاجها واحجز فني، وطلبك هيظهر هنا مع حالته.'));
      var cta = el('a', 'btn btn-primary', 'اطلب صنايعي'); cta.href = 'pros.html';
      e.appendChild(cta); host.appendChild(e); return;
    }
    list.forEach(function (o) {
      var c = craftOf(o.craft);
      var card = el('article', 'order-card');
      var top = el('div', 'order-top');
      var ib = el('div', 'ico-badge'); ib.appendChild(icon(c ? c.icon : 'wrench'));
      top.appendChild(ib);
      var title = el('div', 'order-title');
      title.appendChild(el('b', null, (c ? c.name : 'خدمة') + ' — ' + o.id));
      title.appendChild(el('span', null, 'اتعمل في ' + new Date(o.createdAt).toLocaleDateString('ar-EG')));
      top.appendChild(title);
      var st = el('span', 'status' + (o.status === 'ملغي' ? ' muted' : ''), o.status);
      top.appendChild(st);
      card.appendChild(top);

      var rows = el('dl', 'order-rows');
      [['الفني', o.proName || 'أي فني متاح'], ['الميعاد', o.date + ' — ' + o.slot],
       ['العنوان', o.address], ['السعر', o.price + ' ج.م']].forEach(function (r) {
        var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); rows.appendChild(d);
      });
      card.appendChild(rows);

      var acts = el('div', 'order-actions');
      var again = el('a', 'btn btn-sm btn-navy', 'احجز تاني');
      again.href = 'booking.html?pro=' + encodeURIComponent(o.proId || '');
      acts.appendChild(again);
      if (o.status !== 'ملغي') {
        var cancel = el('button', 'btn btn-sm btn-ghost-hero', 'إلغاء الطلب');
        cancel.type = 'button';
        cancel.addEventListener('click', function () {
          cancel.disabled = true;
          cancelOrder(o.id).then(function () { toast('تم إلغاء الطلب ' + o.id); PAGES.orders(); })
            .catch(function (err) { cancel.disabled = false; toast(String(err), 'error'); });
        });
        acts.appendChild(cancel);
      }
      card.appendChild(acts);
      host.appendChild(card);
    });
    if (param('new')) toast('تم تسجيل الطلب ' + param('new') + ' — هنتواصل معاك لتأكيد الميعاد');
  };

  /* ---- profile ---- */
  PAGES.profile = function () {
    var u = currentUser();
    if (!u) { go('login.html?next=profile.html'); return; }
    var nameOut = $('#pfName'), emailOut = $('#pfEmail'), phoneOut = $('#pfPhone'),
        cityOut = $('#pfCity'), av = $('#pfAvatar'), ordersCount = $('#pfOrders');
    nameOut.textContent = u.name;
    emailOut.textContent = u.email;
    phoneOut.textContent = u.phone;
    cityOut.textContent = u.city || '—';
    av.textContent = initials(u.name);
    ordersCount.textContent = String(myOrders().length);

    var form = $('#profileForm');
    var fName = $('#pfNameInput'), fPhone = $('#pfPhoneInput'), fCity = $('#pfCityInput'), fAddr = $('#pfAddrInput');
    fName.value = u.name; fPhone.value = u.phone; fCity.value = u.city || ''; fAddr.value = u.address || '';
    bindLiveClear(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      if (fName.value.trim().length < 3) { setError(fName, 'اكتب اسمك بالكامل'); ok = false; }
      if (!validPhone(fPhone.value)) { setError(fPhone, 'رقم موبايل مصري صحيح'); ok = false; }
      if (!fCity.value.trim()) { setError(fCity, 'اكتب المحافظة'); ok = false; }
      if (!ok) return;
      saveProfile({ name: fName.value.trim(), phone: fPhone.value.replace(/[\s-]/g, ''), city: fCity.value.trim(), address: fAddr.value.trim() })
        .then(function () { toast('تم حفظ بياناتك'); setTimeout(function () { location.reload(); }, 700); });
    });
    var out = $('#logoutBtn');
    if (out) out.addEventListener('click', function () { signOut(); });
  };


  /* ======================================================================
     امتدادات: قايمة فنيين قابلة للإدارة، فلاتر أوسع، معرض شغل،
     خط زمني للطلب، تقييم بعد الإكمال، ولوحة إدارة.
     ====================================================================== */
  var STATUS_FLOW = ['قيد المراجعة', 'مقبول', 'شغال', 'مكتمل'];

  function prosList() {
    var d = db();
    return (d.pros && d.pros.length) ? d.pros : PROS;
  }
  proById = function (id) {
    var list = prosList();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };
  function savePro(p) {
    var d = db();
    if (!d.pros || !d.pros.length) d.pros = PROS.slice();
    if (p.id) {
      for (var i = 0; i < d.pros.length; i++) if (d.pros[i].id === p.id) { d.pros[i] = p; break; }
    } else {
      p.id = 'p' + uid();
      d.pros.push(p);
    }
    saveDb(d);
    return p;
  }
  function deletePro(id) {
    var d = db();
    if (!d.pros || !d.pros.length) d.pros = PROS.slice();
    d.pros = d.pros.filter(function (x) { return x.id !== id; });
    saveDb(d);
    return Promise.resolve(true);
  }
  function allOrders() {
    return db().orders.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }
  function setOrderStatus(id, status) {
    var d = db();
    for (var i = 0; i < d.orders.length; i++) if (d.orders[i].id === id) { d.orders[i].status = status; saveDb(d); return Promise.resolve(true); }
    return Promise.reject('مش لاقي الطلب');
  }
  function rateOrder(id, stars, note) {
    var d = db(), u = currentUser();
    for (var i = 0; i < d.orders.length; i++) {
      if (d.orders[i].id === id && u && d.orders[i].userId === u.id) {
        d.orders[i].rating = stars; d.orders[i].ratingNote = note || '';
        saveDb(d); return Promise.resolve(true);
      }
    }
    return Promise.reject('مش لاقي الطلب');
  }
  function areasOf() {
    var out = [];
    prosList().forEach(function (p) { if (out.indexOf(p.area) === -1) out.push(p.area); });
    return out.sort();
  }

  /* ---- pros list (فلترة كاملة) ---- */
  PAGES.pros = function () {
    var grid = $('#prosGrid');
    if (!grid) return;
    var q = $('#proSearch'), craftSel = $('#proCraft'), areaSel = $('#proArea'),
        rateSel = $('#proRate'), priceSel = $('#proPrice'), sortSel = $('#proSort'), count = $('#proCount');

    areasOf().forEach(function (a) {
      var o = el('option', null, a); o.value = a; if (areaSel) areaSel.appendChild(o);
    });

    function render() {
      var term = q.value.trim(), craft = craftSel.value, area = areaSel ? areaSel.value : '',
          minRate = rateSel ? parseFloat(rateSel.value || '0') : 0,
          maxPrice = priceSel ? parseInt(priceSel.value || '0', 10) : 0,
          sort = sortSel.value;
      var list = prosList().filter(function (p) {
        var c = craftOf(p.craft);
        if (craft && p.craft !== craft) return false;
        if (area && p.area !== area) return false;
        if (minRate && p.rate < minRate) return false;
        if (maxPrice && p.from > maxPrice) return false;
        if (!term) return true;
        return (p.name + ' ' + (c ? c.name : '') + ' ' + p.area + ' ' + p.city + ' ' + p.tags.join(' ')).indexOf(term) > -1;
      });
      if (sort === 'rate') list.sort(function (a, b) { return b.rate - a.rate; });
      if (sort === 'price') list.sort(function (a, b) { return a.from - b.from; });
      if (sort === 'jobs') list.sort(function (a, b) { return b.jobs - a.jobs; });

      grid.textContent = '';
      count.textContent = 'متاح ' + arNum(list.length) + ' فني';
      if (!list.length) {
        var e = el('div', 'panel empty');
        var b = el('div', 'ico-badge'); b.appendChild(icon('search'));
        e.appendChild(b);
        e.appendChild(el('h3', null, 'مفيش فني بالمواصفات دي'));
        e.appendChild(el('p', null, 'جرّب تشيل بعض الفلاتر أو توسّع النطاق السعري.'));
        var reset = el('button', 'btn btn-primary', 'امسح الفلاتر');
        reset.type = 'button';
        reset.addEventListener('click', function () {
          q.value = ''; craftSel.value = ''; if (areaSel) areaSel.value = '';
          if (rateSel) rateSel.value = ''; if (priceSel) priceSel.value = '';
          render();
        });
        e.appendChild(reset);
        grid.appendChild(e); return;
      }
      list.forEach(function (p) {
        var c = craftOf(p.craft);
        var card = el('article', 'pro-card');
        var top = el('div', 'pro-card-top');
        var av = el('div', 'avatar ' + p.color, initials(p.name));
        var badge = el('span', 'badge'); badge.appendChild(icon('check')); av.appendChild(badge);
        var meta = el('div', 'pro-meta');
        meta.appendChild(el('strong', null, p.name));
        meta.appendChild(el('span', null, (c ? c.name : '') + ' · ' + p.area + '، ' + p.city));
        var rate = el('span', 'rate');
        rate.appendChild(icon('star'));
        rate.appendChild(el('span', null, arNum(p.rate)));
        rate.appendChild(el('span', null, '(' + arNum(p.jobs) + ' شغلانة)'));
        meta.appendChild(rate);
        top.appendChild(av); top.appendChild(meta);
        card.appendChild(top);

        var tags = el('div', 'pro-tags');
        p.tags.forEach(function (t) { tags.appendChild(el('span', 'chip', t)); });
        tags.appendChild(el('span', 'chip muted', 'خبرة ' + p.years + ' سنة'));
        card.appendChild(tags);

        var foot = el('div', 'pro-foot');
        var price = el('div', 'price', 'من ' + arNum(p.from) + ' ج.م');
        price.appendChild(el('small', null, ' للزيارة'));
        var actions = el('div', 'order-actions');
        var details = el('a', 'btn btn-sm btn-navy', 'التفاصيل');
        details.href = 'pro.html?id=' + encodeURIComponent(p.id);
        var book = el('a', 'btn btn-sm btn-primary', 'احجز');
        book.href = 'booking.html?pro=' + encodeURIComponent(p.id);
        actions.appendChild(details); actions.appendChild(book);
        foot.appendChild(price); foot.appendChild(actions);
        card.appendChild(foot);
        grid.appendChild(card);
      });
    }
    q.addEventListener('input', render);
    [craftSel, areaSel, rateSel, priceSel, sortSel].forEach(function (s) { if (s) s.addEventListener('change', render); });
    if (param('craft')) craftSel.value = param('craft');
    if (param('area') && areaSel) areaSel.value = param('area');
    render();
  };

  /* ---- pro profile + معرض شغل ومواعيد ---- */
  PAGES.pro = function () {
    var host = $('#proProfile');
    if (!host) return;
    var p = proById(param('id'));
    if (!p) {
      var e = el('div', 'panel empty');
      var b = el('div', 'ico-badge'); b.appendChild(icon('alert'));
      e.appendChild(b);
      e.appendChild(el('h3', null, 'الفني مش موجود'));
      e.appendChild(el('p', null, 'يمكن اللينك قديم. ارجع لقايمة الفنيين واختار من هناك.'));
      var back = el('a', 'btn btn-primary', 'كل الفنيين'); back.href = 'pros.html';
      e.appendChild(back); host.appendChild(e); return;
    }
    var c = craftOf(p.craft);
    host.innerHTML = '';
    var hero = el('div', 'profile-hero');
    var av = el('div', 'avatar ' + p.color, initials(p.name));
    var badge = el('span', 'badge'); badge.appendChild(icon('check')); av.appendChild(badge);
    hero.appendChild(av);
    var info = el('div');
    info.appendChild(el('h1', null, p.name));
    var sub = el('div', 'sub');
    var s1 = el('span'); s1.appendChild(icon('wrench')); s1.appendChild(el('span', null, c ? c.name : '')); sub.appendChild(s1);
    var s2 = el('span'); s2.appendChild(icon('pin')); s2.appendChild(el('span', null, p.area + '، ' + p.city)); sub.appendChild(s2);
    var s3 = el('span'); s3.appendChild(icon('shield')); s3.appendChild(el('span', null, 'هوية متحقق منها')); sub.appendChild(s3);
    info.appendChild(sub);
    hero.appendChild(info);
    var cta = el('div', 'form-actions');
    var bookBtn = el('a', 'btn btn-primary', 'احجز مع ' + p.name.split(' ')[0]);
    bookBtn.href = 'booking.html?pro=' + encodeURIComponent(p.id);
    var wa = el('a', 'btn btn-white', 'كلمه على واتساب');
    wa.href = 'https://wa.me/201145237482';
    wa.target = '_blank'; wa.rel = 'noopener';
    cta.appendChild(bookBtn); cta.appendChild(wa);
    hero.appendChild(cta);
    host.appendChild(hero);

    var stats = el('div', 'stat-row');
    [[arNum(p.rate), 'التقييم'], [arNum(p.jobs), 'شغلانة مكتملة'], [arNum(p.years) + ' سنة', 'خبرة']].forEach(function (s) {
      var d = el('div', 'stat'); d.appendChild(el('b', null, s[0])); d.appendChild(el('span', null, s[1])); stats.appendChild(d);
    });
    host.appendChild(stats);

    var two = el('div', 'two-col');
    var left = el('div', 'panel');
    var lh = el('div', 'panel-head');
    var lb = el('div', 'ico-badge'); lb.appendChild(icon('info')); lh.appendChild(lb);
    lh.appendChild(el('h2', null, 'نبذة')); left.appendChild(lh);
    left.appendChild(el('p', null, p.about));
    var ul = el('ul', 'list-plain');
    ['شغل بضمان على الإصلاح', 'بيوصل بمعداته وأدواته', 'أسعار معلنة قبل البدء'].forEach(function (t) {
      var li = el('li'); li.appendChild(icon('check')); li.appendChild(el('span', null, t)); ul.appendChild(li);
    });
    left.appendChild(ul);

    /* معرض شغل */
    var gh = el('div', 'panel-head'); gh.style.marginTop = '18px';
    var gb = el('div', 'ico-badge'); gb.appendChild(icon('grid')); gh.appendChild(gb);
    gh.appendChild(el('h2', null, 'نماذج من شغله')); left.appendChild(gh);
    var gal = el('div', 'gallery');
    (p.tags || []).forEach(function (t, i) {
      var tile = el('figure', 'work-tile t' + ((i % 3) + 1));
      var ic = el('div', 'wt-ico'); ic.appendChild(icon(c ? c.icon : 'wrench')); tile.appendChild(ic);
      tile.appendChild(el('figcaption', null, t));
      gal.appendChild(tile);
    });
    left.appendChild(gal);

    var revHead = el('div', 'panel-head'); revHead.style.marginTop = '18px';
    var rb = el('div', 'ico-badge'); rb.appendChild(icon('star')); revHead.appendChild(rb);
    revHead.appendChild(el('h2', null, 'تقييمات العملاء')); left.appendChild(revHead);
    [['سارة م.', '5', 'جه في الميعاد بالظبط وشغل نضيف، والسعر زي ما اتفقنا.'],
     ['محمد ع.', '4.8', 'شاطر وبيفهم بسرعة، بس اتأخر نص ساعة.'],
     ['هالة ر.', '5', 'أول مرة أحجز من الموقع، التجربة كانت سهلة.']
    ].forEach(function (r) {
      var rv = el('div', 'review');
      var rh = el('div', 'review-head');
      rh.appendChild(el('b', null, r[0]));
      var rt = el('span', 'rate'); rt.appendChild(icon('star')); rt.appendChild(el('span', null, r[1])); rh.appendChild(rt);
      rv.appendChild(rh);
      rv.appendChild(el('p', null, r[2]));
      left.appendChild(rv);
    });

    var right = el('div', 'panel summary');
    var sh = el('div', 'panel-head');
    var sb = el('div', 'ico-badge'); sb.appendChild(icon('card')); sh.appendChild(sb);
    sh.appendChild(el('h2', null, 'السعر')); right.appendChild(sh);
    var r1 = el('div', 'sum-row'); r1.appendChild(el('span', null, 'سعر الزيارة')); r1.appendChild(el('b', null, p.from + ' ج.م')); right.appendChild(r1);
    var r2 = el('div', 'sum-row'); r2.appendChild(el('span', null, 'الدفع')); r2.appendChild(el('span', null, 'كاش بعد إتمام الشغل')); right.appendChild(r2);
    var r3 = el('div', 'sum-row'); r3.appendChild(el('span', null, 'الإلغاء')); r3.appendChild(el('span', null, 'مجاني قبل ٣ ساعات')); right.appendChild(r3);

    var ah = el('div', 'panel-head'); ah.style.marginTop = '16px';
    var ab = el('div', 'ico-badge'); ab.appendChild(icon('calendar')); ah.appendChild(ab);
    ah.appendChild(el('h2', null, 'مواعيد متاحة')); right.appendChild(ah);
    var slotList = el('div', 'avail-list');
    [['النهاردة', ['05:00 م', '07:00 م']], ['بكرة', ['09:00 ص', '11:00 ص', '01:00 م']], ['بعده', ['03:00 م', '05:00 م']]].forEach(function (row) {
      var line = el('div', 'avail-row');
      line.appendChild(el('b', null, row[0]));
      var chips = el('div', 'avail-chips');
      row[1].forEach(function (t) {
        var a = el('a', 'chip slot-link', t);
        a.href = 'booking.html?pro=' + encodeURIComponent(p.id);
        chips.appendChild(a);
      });
      line.appendChild(chips);
      slotList.appendChild(line);
    });
    right.appendChild(slotList);

    var bb = el('a', 'btn btn-primary btn-block', 'احجز الميعاد');
    bb.href = 'booking.html?pro=' + encodeURIComponent(p.id);
    right.appendChild(bb);
    two.appendChild(left); two.appendChild(right);
    host.appendChild(two);
  };

  /* ---- orders + timeline + rating ---- */
  PAGES.orders = function () {
    var host = $('#ordersList');
    if (!host) return;
    if (!requireAuth('orders.html')) return;
    var list = myOrders();
    host.textContent = '';
    if (!list.length) {
      var e = el('div', 'panel empty');
      var b = el('div', 'ico-badge'); b.appendChild(icon('list'));
      e.appendChild(b);
      e.appendChild(el('h3', null, 'مفيش طلبات لسه'));
      e.appendChild(el('p', null, 'اختار الخدمة اللي محتاجها واحجز فني، وطلبك هيظهر هنا مع حالته.'));
      var cta = el('a', 'btn btn-primary', 'اطلب صنايعي'); cta.href = 'pros.html';
      e.appendChild(cta); host.appendChild(e); return;
    }
    list.forEach(function (o) {
      var c = craftOf(o.craft);
      var card = el('article', 'order-card');
      var top = el('div', 'order-top');
      var ib = el('div', 'ico-badge'); ib.appendChild(icon(c ? c.icon : 'wrench'));
      top.appendChild(ib);
      var title = el('div', 'order-title');
      title.appendChild(el('b', null, (c ? c.name : 'خدمة') + ' — ' + o.id));
      title.appendChild(el('span', null, 'اتعمل في ' + new Date(o.createdAt).toLocaleDateString('ar-EG')));
      top.appendChild(title);
      var st = el('span', 'status' + (o.status === 'ملغي' ? ' muted' : (o.status === 'مكتمل' ? ' ok' : '')), o.status);
      top.appendChild(st);
      card.appendChild(top);

      /* timeline */
      var idx = STATUS_FLOW.indexOf(o.status);
      var tl = el('ol', 'timeline');
      STATUS_FLOW.forEach(function (s, i) {
        var li = el('li', i <= idx ? 'done' : '');
        var dot = el('span', 'dot'); dot.appendChild(icon(i <= idx ? 'check' : 'clock'));
        li.appendChild(dot);
        li.appendChild(el('span', 'tl-label', s));
        tl.appendChild(li);
      });
      if (o.status === 'ملغي') {
        var cl = el('li', 'cancel');
        var cd = el('span', 'dot'); cd.appendChild(icon('x')); cl.appendChild(cd);
        cl.appendChild(el('span', 'tl-label', 'ملغي'));
        tl.appendChild(cl);
      }
      card.appendChild(tl);

      var rows = el('dl', 'order-rows');
      [['الفني', o.proName || 'أي فني متاح'], ['الميعاد', o.date + ' — ' + o.slot],
       ['العنوان', o.address], ['السعر', o.price + ' ج.م']].forEach(function (r) {
        var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); rows.appendChild(d);
      });
      card.appendChild(rows);

      if (o.rating) {
        var done = el('div', 'rating-done');
        done.appendChild(el('span', null, 'تقييمك:'));
        var rr = el('span', 'rate'); rr.appendChild(icon('star')); rr.appendChild(el('span', null, String(o.rating))); done.appendChild(rr);
        card.appendChild(done);
      }

      var acts = el('div', 'order-actions');
      var again = el('a', 'btn btn-sm btn-navy', 'احجز تاني');
      again.href = 'booking.html?pro=' + encodeURIComponent(o.proId || '');
      acts.appendChild(again);
      if (o.status === 'مكتمل' && !o.rating) {
        var rateBtn = el('button', 'btn btn-sm btn-primary', 'قيّم الشغل');
        rateBtn.type = 'button';
        rateBtn.addEventListener('click', function () {
          var box = el('div', 'rate-box');
          var stars = 0;
          var row = el('div', 'stars');
          for (var i = 1; i <= 5; i++) {
            (function (i) {
              var s = el('button', 'star-btn');
              s.type = 'button'; s.setAttribute('aria-label', i + ' من ٥');
              s.appendChild(icon('star'));
              s.addEventListener('click', function () {
                stars = i;
                $$('.star-btn', row).forEach(function (x, k) { x.classList.toggle('on', k < i); });
              });
              row.appendChild(s);
            })(i);
          }
          var note = el('textarea', 'textarea');
          note.placeholder = 'اكتب رأيك في الشغل (اختياري)';
          var save = el('button', 'btn btn-sm btn-primary', 'حفظ التقييم');
          save.type = 'button';
          save.addEventListener('click', function () {
            if (!stars) { toast('اختار عدد النجوم الأول', 'error'); return; }
            rateOrder(o.id, stars, note.value).then(function () { toast('شكراً على تقييمك'); PAGES.orders(); });
          });
          box.appendChild(row); box.appendChild(note); box.appendChild(save);
          card.appendChild(box);
          rateBtn.remove();
        });
        acts.appendChild(rateBtn);
      }
      if (o.status !== 'ملغي' && o.status !== 'مكتمل') {
        var cancel = el('button', 'btn btn-sm btn-ghost-hero', 'إلغاء الطلب');
        cancel.type = 'button';
        cancel.addEventListener('click', function () {
          cancel.disabled = true;
          cancelOrder(o.id).then(function () { toast('تم إلغاء الطلب ' + o.id); PAGES.orders(); })
            .catch(function (err) { cancel.disabled = false; toast(String(err), 'error'); });
        });
        acts.appendChild(cancel);
      }
      card.appendChild(acts);
      host.appendChild(card);
    });
    if (param('new')) toast('تم تسجيل الطلب ' + param('new') + ' — هنتواصل معاك لتأكيد الميعاد');
  };

  /* ---- admin ---- */
  PAGES.admin = function () {
    var host = $('#adminPanel');
    if (!host) return;
    var u = currentUser();
    if (!u) { go('login.html?next=admin.html'); return; }
    var tabPros = $('#tabPros'), tabOrders = $('#tabOrders'),
        panePros = $('#panePros'), paneOrders = $('#paneOrders');

    function tabs(which) {
      var onPros = which === 'pros';
      tabPros.setAttribute('aria-selected', onPros ? 'true' : 'false');
      tabOrders.setAttribute('aria-selected', onPros ? 'false' : 'true');
      panePros.hidden = !onPros; paneOrders.hidden = onPros;
    }
    tabPros.addEventListener('click', function () { tabs('pros'); });
    tabOrders.addEventListener('click', function () { tabs('orders'); });

    function renderPros() {
      var list = prosList();
      panePros.textContent = '';
      var bar = el('div', 'admin-bar');
      bar.appendChild(el('h2', null, 'الفنيين (' + list.length + ')'));
      var add = el('button', 'btn btn-sm btn-primary', 'إضافة فني');
      add.type = 'button';
      add.addEventListener('click', function () { editPro(null); });
      bar.appendChild(add);
      panePros.appendChild(bar);

      var table = el('div', 'admin-table');
      list.forEach(function (p) {
        var row = el('div', 'admin-row');
        var who = el('div', 'admin-who');
        who.appendChild(el('div', 'avatar ' + p.color, initials(p.name)));
        var t = el('div');
        t.appendChild(el('b', null, p.name));
        var c = craftOf(p.craft);
        t.appendChild(el('span', null, (c ? c.name : '') + ' · ' + p.area + ' · من ' + p.from + ' ج.م'));
        who.appendChild(t);
        row.appendChild(who);
        var acts = el('div', 'order-actions');
        var ed = el('button', 'btn btn-sm btn-navy', 'تعديل');
        ed.type = 'button';
        ed.addEventListener('click', function () { editPro(p); });
        var del = el('button', 'btn btn-sm btn-ghost-hero', 'حذف');
        del.type = 'button';
        del.addEventListener('click', function () {
          del.disabled = true;
          deletePro(p.id).then(function () { toast('تم حذف ' + p.name); renderPros(); });
        });
        acts.appendChild(ed); acts.appendChild(del);
        row.appendChild(acts);
        table.appendChild(row);
      });
      panePros.appendChild(table);
    }

    function editPro(p) {
      var isNew = !p;
      var d = p || { id: '', name: '', craft: 'plumb', city: 'القاهرة', area: '', rate: 4.8, jobs: 0, years: 1, from: 150, tags: [], about: '', color: 'c2' };
      var form = el('form', 'panel');
      var head = el('div', 'panel-head');
      var hb = el('div', 'ico-badge'); hb.appendChild(icon(isNew ? 'edit' : 'edit')); head.appendChild(hb);
      head.appendChild(el('h2', null, isNew ? 'فني جديد' : 'تعديل ' + d.name));
      form.appendChild(head);

      function field(label, input) {
        var f = el('div', 'field');
        var l = el('label', null, label);
        f.appendChild(l); f.appendChild(input);
        return f;
      }
      var nameI = el('input', 'input'); nameI.value = d.name; nameI.placeholder = 'اسم الفني';
      var craftI = el('select', 'select');
      CRAFTS.forEach(function (c) { var o = el('option', null, c.name); o.value = c.slug; craftI.appendChild(o); });
      craftI.value = d.craft;
      var areaI = el('input', 'input'); areaI.value = d.area; areaI.placeholder = 'المنطقة';
      var cityI = el('input', 'input'); cityI.value = d.city; cityI.placeholder = 'المحافظة';
      var rateI = el('input', 'input'); rateI.type = 'number'; rateI.step = '0.1'; rateI.min = '0'; rateI.max = '5'; rateI.value = d.rate;
      var fromI = el('input', 'input'); fromI.type = 'number'; fromI.min = '0'; fromI.value = d.from;
      var tagsI = el('input', 'input'); tagsI.value = (d.tags || []).join('، '); tagsI.placeholder = 'تسليك، سخانات، تسريب';
      var aboutI = el('textarea', 'textarea'); aboutI.value = d.about;

      var row1 = el('div', 'form-row two');
      row1.appendChild(field('الاسم', nameI));
      row1.appendChild(field('القسم', craftI));
      form.appendChild(row1);
      var row2 = el('div', 'form-row two');
      row2.appendChild(field('المنطقة', areaI));
      row2.appendChild(field('المحافظة', cityI));
      form.appendChild(row2);
      var row3 = el('div', 'form-row two');
      row3.appendChild(field('التقييم', rateI));
      row3.appendChild(field('سعر الزيارة (ج.م)', fromI));
      form.appendChild(row3);
      form.appendChild(field('وسوم (بينهم فاصلة)', tagsI));
      form.appendChild(field('نبذة', aboutI));

      var actions = el('div', 'form-actions split');
      var save = el('button', 'btn btn-primary', 'حفظ');
      save.type = 'submit';
      var cancel = el('button', 'btn btn-ghost-hero', 'إلغاء');
      cancel.type = 'button';
      cancel.addEventListener('click', function () { form.remove(); });
      actions.appendChild(save); actions.appendChild(cancel);
      form.appendChild(actions);

      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (nameI.value.trim().length < 3) { toast('اسم الفني قصير', 'error'); nameI.focus(); return; }
        if (!areaI.value.trim()) { toast('اكتب المنطقة', 'error'); areaI.focus(); return; }
        var tags = tagsI.value.split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean);
        savePro({
          id: d.id, name: nameI.value.trim(), craft: craftI.value, city: cityI.value.trim(),
          area: areaI.value.trim(), rate: parseFloat(rateI.value) || 0, jobs: d.jobs || 0,
          years: d.years || 1, from: parseInt(fromI.value, 10) || 0, tags: tags,
          about: aboutI.value.trim(), color: d.color || 'c2'
        });
        toast(isNew ? 'تمت إضافة الفني' : 'تم حفظ التعديل');
        form.remove(); renderPros();
      });
      panePros.insertBefore(form, panePros.children[1] || null);
    }

    function renderOrders() {
      paneOrders.textContent = '';
      var list = allOrders();
      var bar = el('div', 'admin-bar');
      bar.appendChild(el('h2', null, 'الحجوزات (' + list.length + ')'));
      paneOrders.appendChild(bar);
      if (!list.length) {
        var e = el('div', 'panel empty');
        var b = el('div', 'ico-badge'); b.appendChild(icon('list'));
        e.appendChild(b); e.appendChild(el('h3', null, 'مفيش حجوزات'));
        e.appendChild(el('p', null, 'أول ما حد يحجز من الموقع، الطلب هيظهر هنا.'));
        paneOrders.appendChild(e); return;
      }
      list.forEach(function (o) {
        var card = el('article', 'order-card');
        var top = el('div', 'order-top');
        var c = craftOf(o.craft);
        var ib = el('div', 'ico-badge'); ib.appendChild(icon(c ? c.icon : 'wrench'));
        top.appendChild(ib);
        var title = el('div', 'order-title');
        title.appendChild(el('b', null, (c ? c.name : '') + ' — ' + o.id));
        title.appendChild(el('span', null, o.date + ' — ' + o.slot));
        top.appendChild(title);
        var st = el('span', 'status' + (o.status === 'مكتمل' ? ' ok' : (o.status === 'ملغي' ? ' muted' : '')), o.status);
        top.appendChild(st);
        card.appendChild(top);
        var rows = el('dl', 'order-rows');
        [['الفني', o.proName || 'أي فني متاح'], ['العنوان', o.address], ['السعر', o.price + ' ج.م']].forEach(function (r) {
          var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); rows.appendChild(d);
        });
        card.appendChild(rows);
        var acts = el('div', 'order-actions');
        STATUS_FLOW.concat(['ملغي']).forEach(function (s) {
          var b = el('button', 'btn btn-sm ' + (s === o.status ? 'btn-primary' : 'btn-navy'), s);
          b.type = 'button';
          b.addEventListener('click', function () {
            setOrderStatus(o.id, s).then(function () { toast('الطلب ' + o.id + ' بقى: ' + s); renderOrders(); });
          });
          acts.appendChild(b);
        });
        card.appendChild(acts);
        paneOrders.appendChild(card);
      });
    }

    renderPros(); renderOrders(); tabs('pros');
  };

  /* ----------------------------------------------------------------- boot */
  /* شبكة أمان: أي خطأ غير متوقع ميعملش شاشة بيضا */
  window.addEventListener('error', function (e) {
    if (window.__mosErrShown) return;
    window.__mosErrShown = true;
    setTimeout(function () { window.__mosErrShown = false; }, 4000);
    toast('حصل خطأ في تحميل جزء من الصفحة. حدّث الصفحة وجرب تاني.', 'error', function () { location.reload(); });
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    if (r && (r.offline || r === 'offline')) return;
    if (typeof r === 'string' || (r && r.message)) fail(r);
  });

  function boot() {
    document.body.insertAdjacentHTML('afterbegin', SPRITE);
    initTheme();
    header();
    footer();
    if (!document.getElementById('app-toast')) {
      var t = el('div'); t.id = 'app-toast'; document.body.appendChild(t);
    }
    var page = document.body.getAttribute('data-page');
    if (page && PAGES[page]) PAGES[page]();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* shared for inline page scripts (none needed now) */
  window.MOS = { toast: toast, user: currentUser, signOut: signOut };
})();
