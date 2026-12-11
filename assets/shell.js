/* ForgePlayVP 공통 틀: ForgePlay 미리보기와 같은 상단 바(유리 받침 + 따라 움직이는 유리 렌즈), 언어 목록,
   포플 키링, 맨 위로 버튼, 바닥글. 글은 페이지마다 window.VP 에 담겨 옴(저장소의 실제 번역). */
(() => {
  'use strict';
  const V = window.VP || {};
  const L = V.lang || 'ko';
  const page = V.page || 'home';
  const S = V.s || {};
  const LANGS = V.langs || [];
  // 저장소의 주소 구조: /언어/, /언어/support/, /언어/privacy/ (ROOT = 사이트 맨 위까지의 상대 경로)
  const ROOT = V.root || '../';
  const url = (lang, p) => ROOT + lang + '/' + (p === 'home' ? '' : p + '/');
  const FILE = { home: url(L, 'home'), support: url(L, 'support'), privacy: url(L, 'privacy') };
  const STORE = 'forgeplayvp.language';
  const APPSTORE = 'https://apps.apple.com/app/forgeplayvp/id6821667893';
  const FORGEPLAY = 'https://facta-leopard.github.io/ForgePlay/';
  const ISSUES = 'https://github.com/Facta-Leopard/ForgePlay/issues';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  const ARROW = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M3 7 7 3M3.6 3H7v3.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const GLOBE = '<svg class="lang-ic" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.3" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M1.9 8h12.2M8 1.7c1.9 1.8 2.8 3.9 2.8 6.3S9.9 12.5 8 14.3C6.1 12.5 5.2 10.4 5.2 8S6.1 3.5 8 1.7z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
  const CHEV = '<svg class="lang-chev" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.8 5 6.8l3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CHECK = '<svg class="lang-check" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7.4 5.8 10 11 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // 저장소 사이트와 같은 규칙: 저장한 언어, 없으면 기기 언어
  const codes = LANGS.map((l) => l[0]);
  const systemLang = () => {
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (const raw of list) {
      const p = String(raw).replace(/_/g, '-').toLowerCase().split('-');
      if (p[0] === 'zh') return p.includes('hant') ? 'zh-Hant' : p.includes('hans') ? 'zh-Hans' : (p.some((x) => ['tw', 'hk', 'mo'].includes(x)) ? 'zh-Hant' : 'zh-Hans');
      if (codes.includes(p[0])) return p[0];
    }
    return 'en';
  };
  let pref = 'system';
  try { const v = localStorage.getItem(STORE); if (codes.includes(v)) pref = v; } catch (e) {}

  const nav = document.getElementById('fp-nav');
  if (nav) {
    const items = [['home', S.navHome], ['support', S.navSupport], ['privacy', S.navPrivacy]];
    nav.outerHTML =
      '<div class="navwrap"><nav class="navbar" aria-label="ForgePlayVP">' +
      '<a class="brand" href="' + FILE.home + '"' + (page === 'home' ? ' aria-current="page"' : '') + ' aria-label="ForgePlayVP">' +
      '<img class="vp-mark" src="' + ROOT + 'assets/img/vp-icon-64.webp" alt="" width="24" height="24">ForgePlay<b>VP</b></a>' +
      '<div class="navlinks"><span class="nl-glass" aria-hidden="true"><i></i></span>' +
      items.map(([k, label]) => '<a class="pill" href="' + FILE[k] + '"' + (k === page ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>').join('') +
      '<a class="pill nav-ext" href="' + FORGEPLAY + '" target="_blank" rel="noopener">ForgePlay' + ARROW + '</a>' +
      '</div>' +
      '<button type="button" class="pill lang-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="fp-lang-menu" aria-label="' + esc(S.language) + '">' + GLOBE + '<span class="lang-cur">' + esc(S.langName) + '</span>' + CHEV + '</button>' +
      '<a class="btn nav-ask" href="' + APPSTORE + '" target="_blank" rel="noopener">' + esc(S.navGet) + '</a>' +
      '<div class="keyring"><button type="button" class="kr-tap" aria-label="' + esc(S.keyring) + '">' +
      '<span class="kr-string"></span><img src="' + ROOT + 'assets/img/keyring.webp" alt="" width="144" height="162"></button></div>' +
      '</nav>' +
      '<div class="lang-menu" id="fp-lang-menu" role="listbox" aria-label="' + esc(S.language) + '" data-open="false">' +
      [['system', S.system]].concat(LANGS).map(([code, name], i) =>
        '<button type="button" role="option" class="lang-opt' + (code === 'system' ? ' lang-sys' : '') + '" data-lang="' + code + '" style="--i:' + i + '" aria-selected="' + (code === 'system' ? pref === 'system' : (code === L && pref !== 'system')) + '" tabindex="-1"' + (code !== 'system' ? ' lang="' + code + '"' : '') + '><span>' + esc(name) + '</span>' + CHECK + '</button>').join('') +
      '</div></div>';

    // 유리 렌즈: 마우스를 올린 메뉴로 미끄러지고, 손을 떼면 지금 페이지로 돌아옴
    const links = document.querySelector('.navlinks');
    const glass = links.querySelector('.nl-glass');
    const pills = Array.from(links.querySelectorAll('.pill'));
    const cur = links.querySelector('.pill[aria-current="page"]');
    let shown = null;
    const moveTo = (el, instant) => {
      if (!el) { glass.classList.remove('on'); pills.forEach((p) => p.classList.remove('lit')); shown = null; return; }
      const x = el.offsetLeft, w = el.offsetWidth;
      if (instant || !glass.classList.contains('on')) {
        glass.style.transition = 'none';
        glass.style.transform = 'translateX(' + x + 'px)'; glass.style.width = w + 'px';
        void glass.offsetWidth; glass.style.transition = '';
      } else if (el !== shown) {
        glass.style.transform = 'translateX(' + x + 'px)'; glass.style.width = w + 'px';
        if (!still) { const i = glass.firstChild; i.classList.remove('wob'); void i.offsetWidth; i.classList.add('wob'); }
      }
      glass.classList.add('on');
      glass.classList.toggle('cur', el === cur);
      pills.forEach((p) => p.classList.toggle('lit', p === el));
      shown = el;
    };
    const rest = () => moveTo(cur, false);
    pills.forEach((p) => {
      p.addEventListener('pointerenter', () => moveTo(p));
      p.addEventListener('focus', () => moveTo(p));
      p.addEventListener('pointerdown', () => { moveTo(p); p.classList.add('down'); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => p.addEventListener(ev, () => p.classList.remove('down')));
    });
    links.addEventListener('pointerleave', rest);
    links.addEventListener('focusout', (e) => { if (!links.contains(e.relatedTarget)) rest(); });
    window.addEventListener('resize', () => moveTo(shown || cur, true));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveTo(shown || cur, true));
    requestAnimationFrame(() => {
      if (cur) { links.scrollLeft = cur.offsetLeft - (links.clientWidth - cur.offsetWidth) / 2; moveTo(cur, true); }
    });

    // 언어 목록: 위에서 아래로 펼쳐지고, 고르면 같은 페이지의 그 언어로 바로 옮겨 감
    const btn = document.querySelector('.lang-btn');
    const menu = document.getElementById('fp-lang-menu');
    const wrapEl = document.querySelector('.navwrap');
    const opts = Array.from(menu.querySelectorAll('.lang-opt'));
    const place = () => {
      const b = btn.getBoundingClientRect(), w = wrapEl.getBoundingClientRect();
      menu.style.right = Math.max(8, w.right - b.right - 8) + 'px';
      menu.style.top = (b.bottom - w.top + 10) + 'px';
    };
    const open = (focusSel) => {
      place(); menu.dataset.open = 'true'; btn.setAttribute('aria-expanded', 'true');
      const target = focusSel ? (opts.find((o) => o.getAttribute('aria-selected') === 'true') || opts[0]) : null;
      if (target) setTimeout(() => target.focus(), still ? 0 : 120);
    };
    const close = (back) => { menu.dataset.open = 'false'; btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus(); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); menu.dataset.open === 'true' ? close() : open(e.detail === 0); });
    btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); open(true); } });
    document.addEventListener('click', (e) => { if (menu.dataset.open === 'true' && !menu.contains(e.target)) close(); });
    window.addEventListener('resize', () => { if (menu.dataset.open === 'true') place(); });
    menu.addEventListener('keydown', (e) => {
      const i = opts.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); opts[(i + 1) % opts.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); opts[(i - 1 + opts.length) % opts.length].focus(); }
      else if (e.key === 'Tab') close();
    });
    opts.forEach((o) => o.addEventListener('click', (e) => {
      e.stopPropagation();
      const code = o.dataset.lang;
      try { if (code === 'system') localStorage.removeItem(STORE); else localStorage.setItem(STORE, code); } catch (err) {}
      const to = code === 'system' ? systemLang() : code;
      opts.forEach((x) => x.setAttribute('aria-selected', String(x === o)));
      if (to === L) { close(true); return; }
      const hash = page === 'privacy' && location.hash ? location.hash.replace('#' + L + '-', '#' + to + '-') : '';
      location.href = url(to, page) + hash;
    }));
  }

  // 바닥글
  const foot = document.getElementById('fp-foot');
  if (foot) {
    const links = [[FILE.home, S.navHome], [FILE.support, S.navSupport], [FILE.privacy, S.navPrivacy],
      [APPSTORE, 'App Store', 1], [FORGEPLAY, 'ForgePlay', 1], [ISSUES, 'GitHub', 1]];
    foot.outerHTML =
      '<footer class="foot"><div class="wrap">' +
      '<div class="foot-links">' + links.map(([h, l, ext]) => '<a href="' + h + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(l) + '</a>').join('') + '</div>' +
      '<div class="foot-brand"><img src="' + ROOT + 'assets/img/vp-icon-64.webp" alt="" width="22" height="22"><span>ForgePlayVP · ' + esc(S.dev) + '</span></div>' +
      '<p>' + esc(S.free) + '</p>' +
      (S.credit ? '<p>' + esc(S.credit) + '</p>' : '') +
      '</div></footer>';
  }

  // 맨 위로: 오른쪽 아래에 떠 있는 둥근 유리 버튼
  const fab = document.createElement('a');
  fab.className = 'fab-top'; fab.href = '#top'; fab.setAttribute('aria-label', S.top || 'Top');
  fab.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 14.5V3.5M4 8.5 9 3.5l5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  fab.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); });
  document.body.appendChild(fab);
  const topCheck = () => {
    const de = document.documentElement;
    fab.dataset.show = ((window.scrollY || 0) > 560 || de.scrollHeight <= window.innerHeight + 40) ? 'true' : 'false';
  };
  window.addEventListener('scroll', topCheck, { passive: true });
  window.addEventListener('resize', topCheck, { passive: true });
  window.addEventListener('load', topCheck);
  topCheck();
  document.addEventListener('touchstart', () => {}, { passive: true });

  // 포플 키링: 감쇠 진자. 누르면 6°쯤, 스크롤 속도가 바뀌면 살짝. 약 6초에 걸쳐 멈춤
  const tap = document.querySelector('.kr-tap');
  if (tap && !still) {
    const k = { th: 0, w: 0, run: false, last: 0, sy: window.scrollY || 0, sv: 0, st: 0, dir: 1 };
    const G = 20, C = 1.3, WMAX = 1.1, THMAX = 0.28;
    const clamp = (v, a) => Math.max(-a, Math.min(a, v));
    const step = (t) => {
      const dt = Math.min(0.032, k.last ? (t - k.last) / 1000 : 0.016); k.last = t;
      k.w = clamp(k.w + (-G * Math.sin(k.th) - C * k.w) * dt, WMAX);
      k.th = clamp(k.th + k.w * dt, THMAX);
      if (Math.abs(k.th) < 0.0015 && Math.abs(k.w) < 0.004) { k.th = 0; k.w = 0; k.run = false; tap.style.transform = ''; return; }
      tap.style.transform = 'rotate(' + (k.th * 57.2958).toFixed(3) + 'deg)';
      requestAnimationFrame(step);
    };
    const kick = (dw) => { k.w = clamp(k.w + clamp(dw, 0.75), WMAX); if (!k.run) { k.run = true; k.last = 0; requestAnimationFrame(step); } };
    tap.addEventListener('click', () => { k.dir = -k.dir; kick(0.6 * k.dir); });
    window.addEventListener('scroll', () => {
      const now = performance.now(), y = window.scrollY || 0;
      const dtt = Math.max(16, now - (k.st || now - 16));
      const v = (y - k.sy) / dtt, a = v - k.sv;
      k.sy = y; k.sv = v; k.st = now;
      kick(clamp(a * 0.12, 0.18));
    }, { passive: true });
  }

  // 따라 움직이는 유리 렌즈(버튼 묶음·목차): 상단 바와 같은 움직임
  const lens = (host, sel, o) => {
    if (!host) return null;
    o = o || {};
    host.classList.add('has-lens');
    const g = document.createElement('span');
    g.className = 'lens' + (o.cls ? ' ' + o.cls : ''); g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i>';
    host.insertBefore(g, host.firstChild);
    let shown = null;
    const restEl = () => (o.rest ? host.querySelector(o.rest) : null);
    const items = () => Array.from(host.querySelectorAll(sel));
    const place = (el, instant) => {
      if (!el || !el.offsetWidth) { g.classList.remove('on'); shown = null; items().forEach((x) => x.classList.remove('lens-lit')); return; }
      const x = el.offsetLeft, y = el.offsetTop, w = el.offsetWidth, h = el.offsetHeight;
      const set = () => { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; g.style.width = w + 'px'; g.style.height = h + 'px'; };
      if (instant || !g.classList.contains('on')) { g.style.transition = 'none'; set(); void g.offsetWidth; g.style.transition = ''; }
      else { const moved = el !== shown; set(); if (moved && !still) { const i = g.firstChild; i.classList.remove('wob'); void i.offsetWidth; i.classList.add('wob'); } }
      g.classList.add('on');
      g.classList.toggle('cur', !!o.rest && el === restEl());
      items().forEach((x) => x.classList.toggle('lens-lit', x === el));
      shown = el;
    };
    const pick = (t) => { const el = t && t.closest ? t.closest(sel) : null; return el && host.contains(el) ? el : null; };
    const back = () => place(restEl(), false);
    host.addEventListener('pointerover', (e) => { const el = pick(e.target); if (el && el !== shown) place(el); });
    host.addEventListener('pointerleave', back);
    host.addEventListener('focusin', (e) => { const el = pick(e.target); if (el) place(el); });
    host.addEventListener('focusout', (e) => { if (!host.contains(e.relatedTarget)) back(); });
    host.addEventListener('pointerdown', (e) => { if (pick(e.target)) host.classList.add('lens-down'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => host.addEventListener(ev, () => host.classList.remove('lens-down')));
    window.addEventListener('resize', () => place(shown || restEl(), true));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(shown || restEl(), true));
    requestAnimationFrame(() => place(restEl(), true));
    return { place, back, rest: restEl };
  };

  // 입력 방식 고르기: 유리 고르기 하나, 설명은 한 장씩
  const seg = document.querySelector('.modes .seg');
  if (seg) {
    const btns = Array.from(seg.querySelectorAll('button'));
    const panels = Array.from(document.querySelectorAll('.mode-panel'));
    const ln = lens(seg, 'button', { rest: '[aria-pressed="true"]', cls: 'lens-pill' });
    const choose = (b) => {
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      panels.forEach((p) => { p.dataset.on = String(p.id === b.getAttribute('aria-controls')); });
      if (ln) ln.place(b, false);
    };
    btns.forEach((b) => b.addEventListener('click', () => choose(b)));
    seg.addEventListener('keydown', (e) => {
      const i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (n) { e.preventDefault(); const b = btns[(i + n + btns.length) % btns.length]; b.focus(); choose(b); }
    });
  }

  // 개인정보 목차: 렌즈가 마우스를 따라가고, 지금 읽는 항목에 머묾
  const toc = document.querySelector('.toc');
  if (toc) {
    const ln = lens(toc, 'a', { rest: '[aria-current="true"]' });
    const as = Array.from(toc.querySelectorAll('a'));
    const secs = as.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const mark = () => {
      const y = 120;
      let curA = as[0];
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top - y <= 0) curA = as[i]; });
      if ((window.innerHeight + (window.scrollY || 0)) >= document.documentElement.scrollHeight - 4) curA = as[as.length - 1];
      if (curA.getAttribute('aria-current') === 'true') return;
      as.forEach((a) => a.setAttribute('aria-current', String(a === curA)));
      if (ln && !toc.matches(':hover')) ln.place(curA, false);
      if (toc.scrollWidth > toc.clientWidth) toc.scrollTo({ left: curA.offsetLeft - 24, behavior: still ? 'auto' : 'smooth' });
    };
    window.addEventListener('scroll', mark, { passive: true });
    mark();
  }
})();
