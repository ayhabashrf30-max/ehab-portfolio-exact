/* ============================================================================
   EHAB ASHRAF — PORTFOLIO  ·  behaviour
   You should not need to touch this file. Content lives in data.js.
   ========================================================================== */
(function () {
  'use strict';

  var root = null;
  var lang = null;
  var reduce = false;
  var SECTIONS = ['work', 'services', 'studio', 'contact'];

  /* ---------------------------------------------------------------- helpers */
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pick(obj, key) {
    var set = (obj && obj[lang]) || (obj && obj.en) || {};
    return set[key] != null ? set[key] : ((obj && obj.en && obj.en[key]) || '');
  }
  function t(key) {
    var c = window.SITE.copy[lang] || window.SITE.copy.en;
    var v = c[key];
    return v == null ? (window.SITE.copy.en[key] || '') : v;
  }
  function store(key, value) { try { window.localStorage.setItem(key, value); } catch (e) {} }
  function read(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function arrow() {
    return '<svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function external(href) { return /^https?:/i.test(href || '') ? ' target="_blank" rel="noopener"' : ''; }
  /* Arabic (or any right-to-left) name inside the English layout stays shaped and isolated. */
  function bdi(text) { return '<bdi>' + esc(text) + '</bdi>'; }

  /* ------------------------------------------------------------------ build */
  function navHTML() {
    var p = window.SITE.person;
    var links = SECTIONS.map(function (k) {
      return '<li><a href="#' + k + '">' + esc(t('nav')[k]) + '</a></li>';
    }).join('');
    return '' +
      '<header class="nav" id="nav">' +
        '<div class="nav__inner">' +
          '<a class="brand" href="#top" aria-label="' + esc(p.first + ' ' + p.last) + '">' +
            '<span class="brand__mark" aria-hidden="true">' + esc((p.first[0] || '') + (p.last[0] || '')) + '</span>' +
            '<span class="brand__name">' + esc(p.first + ' ' + p.last) + '</span>' +
          '</a>' +
          '<nav class="nav__links" aria-label="Sections"><ul>' + links + '</ul></nav>' +
          '<div class="nav__actions">' +
            '<button class="lang" type="button" id="langToggle" lang="' + (lang === 'ar' ? 'en' : 'ar') + '">' + esc(t('langSwitch')) + '</button>' +
            '<a class="btn btn--sm nav__cta" href="#contact">' + esc(t('contactKicker')) + '</a>' +
            '<button class="nav__toggle" type="button" id="menuOpen" aria-expanded="false" aria-controls="menu">' +
              '<span class="nav__bars" aria-hidden="true"><i></i><i></i></span>' +
              '<span>' + esc(t('menu')) + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="nav__progress" id="progress" aria-hidden="true"></div>' +
      '</header>' +
      '<div class="menu" id="menu" hidden>' +
        '<div class="menu__head">' +
          '<span class="menu__label">' + esc(t('menu')) + '</span>' +
          '<button class="menu__close" type="button" id="menuClose">' + esc(t('close')) +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
          '</button>' +
        '</div>' +
        '<nav class="menu__nav" aria-label="Sections"><ul>' + links + '</ul></nav>' +
        '<div class="menu__foot">' +
          '<a href="mailto:' + esc(p.email) + '">' + esc(p.email) + '</a>' +
          '<button class="menu__lang" type="button" id="langToggle2">' + esc(t('langSwitch')) + '</button>' +
        '</div>' +
      '</div>';
  }

  function heroHTML() {
    var p = window.SITE.person;
    return '' +
      '<section class="hero" aria-labelledby="heroName">' +
        '<div class="hero__photo" role="img" aria-label="' + esc(p.first + ' ' + p.last) + '"></div>' +
        '<div class="hero__veil" aria-hidden="true"></div>' +
        '<div class="hero__inner">' +
          '<h1 class="hero__name" id="heroName">' +
            '<span class="hero__word hero__word--a">' + esc(p.first) + '</span>' +
            '<span class="hero__word hero__word--b">' + esc(p.last) + '</span>' +
          '</h1>' +
          '<div class="hero__foot">' +
            '<p class="hero__role">' + esc(t('heroRole')) + '</p>' +
            '<div class="hero__cta"><a class="btn btn--on-photo" href="#work">' + esc(t('ctaWork')) + arrow() + '</a></div>' +
          '</div>' +
        '</div>' +
      '</section>';
  }


  function aboutHTML() {
    var stats = t('stats').map(function (s) {
      return '<li class="stat"><span class="stat__v">' + esc(s.value) + '</span><span class="stat__l">' + esc(s.label) + '</span></li>';
    }).join('');
    return '' +
      '<section class="about" id="about">' +
        '<div class="about__inner">' +
          '<p class="kicker">' + esc(t('aboutKicker')) + '</p>' +
          '<h2 class="about__title">' + esc(t('aboutTitle')) + '</h2>' +
          '<p class="about__body">' + esc(t('aboutBody')) + '</p>' +
          '<ul class="stats">' + stats + '</ul>' +
        '</div>' +
      '</section>';
  }

  function dividerHTML() {
    var w = esc(t('dividerWord'));
    var set = '<span>' + w + '</span><span class="divider__dot" aria-hidden="true">✦</span>';
    return '<div class="divider" aria-hidden="true"><div class="divider__track">' +
      (set + set + set + set) + (set + set + set + set) + '</div></div>';
  }

  function workHTML() {
    var cards = window.SITE.work.map(function (w, i) {
      var href = esc(w.href || '#');
      var ext = external(w.href);
      var alt = w.alt ? (w.alt[lang] || w.alt.en) : '';
      return '' +
        '<article class="card card--' + esc(w.tone) + ' reveal" style="--d:' + ((i % 2) * 70) + 'ms">' +
          '<div class="card__top">' +
            '<span class="card__index">' + esc(w.index) + '</span>' +
            '<span class="card__cat">' + esc(pick(w, 'category')) + '</span>' +
            '<span class="card__year">' + esc(w.year) + '</span>' +
          '</div>' +
          '<h3 class="card__title"><a class="card__title-link" href="' + href + '"' + ext + '>' + esc(pick(w, 'title')) + '</a></h3>' +
          (alt ? '<p class="card__alt">' + bdi(alt) + '</p>' : '') +
          '<a class="card__media" href="' + href + '"' + ext + ' tabindex="-1" aria-hidden="true">' +
            '<img src="' + esc(w.art) + '" width="1200" height="800" decoding="async" alt="">' +
          '</a>' +
          '<p class="card__blurb">' + esc(pick(w, 'blurb')) + '</p>' +
          '<a class="card__cta" href="' + href + '"' + ext + '>' +
            '<span class="card__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4 10.5 13.5M9 6H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
            esc(t('cardCta')) + '</a>' +
        '</article>';
    }).join('');
    return '' +
      '<section class="work" id="work">' +
        '<div class="sec-head">' +
          '<p class="kicker">' + esc(t('workKicker')) + '</p>' +
          '<h2 class="sec-title">' + esc(t('workTitle')) + '</h2>' +
          '<p class="sec-note">' + esc(t('workNote')) + '</p>' +
        '</div>' +
        '<div class="cards">' + cards + '</div>' +
      '</section>';
  }

  function servicesHTML() {
    var rows = window.SITE.services.map(function (s, i) {
      var tags = (s.tags || []).map(function (tag) { return '<li>' + esc(tag) + '</li>'; }).join('');
      return '' +
        '<li class="svc__row reveal" style="--d:' + (i * 60) + 'ms">' +
          '<span class="svc__n">' + esc(('0' + (i + 1)).slice(-2)) + '</span>' +
          '<div class="svc__main">' +
            '<h3 class="svc__name">' + esc(pick(s, 'name')) + '</h3>' +
            '<p class="svc__desc">' + esc(pick(s, 'desc')) + '</p>' +
          '</div>' +
          '<ul class="tags">' + tags + '</ul>' +
        '</li>';
    }).join('');
    return '' +
      '<section class="services" id="services">' +
        '<div class="sec-head">' +
          '<p class="kicker">' + esc(t('servicesKicker')) + '</p>' +
          '<h2 class="sec-title">' + esc(t('servicesTitle')) + '</h2>' +
          '<p class="sec-note">' + esc(t('servicesNote')) + '</p>' +
        '</div>' +
        '<ul class="svc">' + rows + '</ul>' +
      '</section>';
  }

  function studioHTML() {
    var st = window.SITE.studio || {};
    var principles = t('principles').map(function (pr, i) {
      return '<li class="principle reveal" style="--d:' + (i * 60) + 'ms">' +
        '<span class="principle__n">' + esc(('0' + (i + 1)).slice(-2)) + '</span>' +
        '<h3 class="principle__title">' + esc(pr.title) + '</h3>' +
        '<p class="principle__desc">' + esc(pr.desc) + '</p></li>';
    }).join('');
    return '' +
      '<section class="studio" id="studio">' +
        '<div class="studio__card reveal">' +
          '<img class="studio__poster" src="' + esc(st.image) + '" width="1600" height="900" decoding="async" alt="">' +
          '<div class="studio__shade" aria-hidden="true"></div>' +
          '<div class="studio__top">' +
            '<span class="kicker">' + esc(t('studioKicker')) + '</span>' +
            '<span class="studio__meta">' + esc(t('studioMeta')) + '</span>' +
          '</div>' +
          '<div class="studio__body">' +
            '<h2 class="studio__title">' + esc(t('studioTitle')) + '</h2>' +
            '<p class="studio__note">' + esc(t('studioNote')) + '</p>' +
            '<a class="btn btn--sm" href="' + esc(st.href) + '"' + external(st.href) + '>' +
              esc(t('studioCta')) + arrow() + '</a>' +
          '</div>' +
        '</div>' +
        '<ul class="principles">' + principles + '</ul>' +
      '</section>';
  }

  function contactHTML() {
    var p = window.SITE.person;
    var wa = String(p.whatsapp || '').replace(/[^0-9]/g, '');
    var socials = (p.socials || []).map(function (s) {
      return '<li><a href="' + esc(s.href) + '"' + external(s.href) + '>' + esc(s.label) + '</a></li>';
    }).join('');
    return '' +
      '<section class="contact" id="contact">' +
        '<div class="contact__glow" aria-hidden="true"></div>' +
        '<p class="kicker">' + esc(t('contactKicker')) + '</p>' +
        '<h2 class="contact__title">' + esc(t('contactTitle')) + '</h2>' +
        '<p class="contact__body">' + esc(t('contactBody')) + '</p>' +
        '<div class="contact__actions">' +
          '<a class="btn" href="mailto:' + esc(p.email) + '?subject=' + encodeURIComponent(t('contactTitle')) + '">' +
            esc(t('contactEmail')) + arrow() + '</a>' +
          '<a class="btn btn--ghost" href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener">' +
            esc(t('contactWhatsapp')) + '</a>' +
        '</div>' +
        '<ul class="contact__rows">' +
          '<li><span>' + esc(t('contactEmailLabel')) + '</span><a href="mailto:' + esc(p.email) + '" dir="ltr">' + esc(p.email) + '</a></li>' +
          '<li><span>' + esc(t('contactWhatsappLabel')) + '</span><a href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener" dir="ltr">+' + esc(wa) + '</a></li>' +
        '</ul>' +
        '<ul class="socials">' + socials + '</ul>' +
      '</section>';
  }

  function footerHTML() {
    var p = window.SITE.person;
    return '' +
      '<footer class="footer">' +
        '<div class="footer__name-wrap" aria-hidden="true"><div class="footer__name">' +
          '<span>' + esc(p.first) + '</span> <span>' + esc(p.last) + '</span>' +
        '</div></div>' +
        '<div class="footer__bar">' +
          '<span>© ' + new Date().getFullYear() + ' ' + esc(p.first + ' ' + p.last) + '</span>' +
          '<span>' + esc(t('footerNote')) + '</span>' +
          '<a href="#top">' + esc(t('backToTop')) + ' ↑</a>' +
        '</div>' +
      '</footer>';
  }

  /* ------------------------------------------------------------------ mount */
  function render() {
    var S = window.SITE;
    lang = S.copy[lang] ? lang : (S.copy[S.lang] ? S.lang : 'en');
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('htmlTitle');
    root.innerHTML = navHTML() + '<main id="top">' + heroHTML() + aboutHTML() + dividerHTML() +
      workHTML() + servicesHTML() + studioHTML() + contactHTML() + '</main>' + footerHTML();
  }

  function bind() {
    var nav = document.getElementById('nav');
    var progress = document.getElementById('progress');
    var menu = document.getElementById('menu');
    var openBtn = document.getElementById('menuOpen');
    var closeBtn = document.getElementById('menuClose');

    function setLang(next) {
      store('pf-lang', next);
      lang = next;
      closeMenu();
      render();
      bind();
      revealNow();
    }
    ['langToggle', 'langToggle2'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); });
    });

    function openMenu() {
      if (!menu) return;
      menu.hidden = false;
      document.body.classList.add('menu-open');
      if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
      var first = menu.querySelector('a, button');
      if (first) first.focus();
    }
    function closeMenu() {
      if (!menu || menu.hidden) return;
      menu.hidden = true;
      document.body.classList.remove('menu-open');
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    }
    if (openBtn) openBtn.addEventListener('click', openMenu);
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

    /* nav state, progress bar, hero parallax */
    var portrait = document.querySelector('.hero__portrait');
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY || document.documentElement.scrollTop || 0;
        if (nav) nav.classList.toggle('is-stuck', y > 24);
        var h = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (progress) progress.style.transform = 'scaleX(' + Math.min(1, y / h).toFixed(4) + ')';
        if (portrait && !reduce && y < window.innerHeight * 1.3) {
          portrait.style.transform = 'translate3d(0,' + (y * -0.04).toFixed(2) + 'px,0)';
        }
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var items = [].slice.call(document.querySelectorAll('.reveal'));
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  function revealNow() {
    [].slice.call(document.querySelectorAll('.reveal')).forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) el.classList.add('is-in');
    });
  }

  function mount(el) {
    root = el;
    if (!root) return;
    reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    lang = read('pf-lang') || window.SITE.lang || 'en';
    render();
    bind();
    requestAnimationFrame(function () { document.body.classList.add('is-ready'); });
  }

  window.PF = { mount: mount, render: render, setLang: function (l) { lang = l; render(); bind(); } };

  function boot() {
    var el = document.getElementById('site');
    if (el && !el.dataset.mounted) { el.dataset.mounted = '1'; mount(el); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
