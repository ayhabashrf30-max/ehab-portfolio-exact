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

  /* brand icons (inline SVG, currentColor) */
  var ICONS = {
    whatsapp: '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1 2.479.04 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>',
    facebook: '<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="17.3" cy="6.7" r="1.35"/>',
    tiktok: '<path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>',
    github: '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>',
    linkedin: '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m3.5 6.5 8.5 6 8.5-6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">' + (ICONS[name] || ICONS.link) + '</svg>';
  }
  function socialIcon(label) {
    var k = String(label || '').toLowerCase();
    return ICONS[k] ? k : 'link';
  }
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
            '<img class="brand__mark brand__logo" src="assets/img/logo.jpg" alt="" aria-hidden="true" width="38" height="38">' +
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
          heroSocialHTML() +
        '</div>' +
      '</section>';
  }


  function waHref() {
    var wa = String(window.SITE.person.whatsapp || '').replace(/[^0-9]/g, '');
    return 'https://wa.me/' + wa;
  }
  function telHref(num) {
    var d = String(num || '').replace(/[^0-9]/g, '');
    if (d.charAt(0) === '0') d = '20' + d.slice(1);
    return 'tel:+' + d;
  }
  /* quick icon row inside the hero — visible on the first screen */
  function heroSocialHTML() {
    var p = window.SITE.person;
    var items = [
      { icon: 'whatsapp', label: 'WhatsApp', href: waHref() }
    ].concat((p.socials || []).slice(0, 3).map(function (s) {
      return { icon: socialIcon(s.label), label: s.label, href: s.href };
    })).concat([
      { icon: 'link', label: t('allLinks') + ' — twet.link', href: p.allLinks }
    ]);
    return '<nav class="hero__socials" aria-label="' + esc(t('reachKicker')) + '">' +
      items.map(function (it) {
        return '<a class="hero__soc hero__soc--' + it.icon + '" href="' + esc(it.href) + '"' + external(it.href) +
          ' aria-label="' + esc(it.label) + '">' + icon(it.icon) + '</a>';
      }).join('') + '</nav>';
  }

  function chip(iconName, label, sub, href, cls) {
    return '<a class="chip chip--' + iconName + (cls ? ' ' + cls : '') + '" href="' + esc(href) + '"' + external(href) +
      ' aria-label="' + esc(label + (sub ? ' ' + sub : '')) + '">' +
      '<span class="chip__ico" aria-hidden="true">' + icon(iconName) + '</span>' +
      '<span class="chip__txt"><span class="chip__label">' + esc(label) + '</span>' +
      (sub ? '<span class="chip__sub" dir="ltr">' + esc(sub) + '</span>' : '') + '</span></a>';
  }

  function reachHTML() {
    var p = window.SITE.person;
    var ar = lang === 'ar';
    var socialChips = chip('whatsapp', ar ? 'واتساب' : 'WhatsApp', '01091505674', waHref()) +
      (p.socials || []).map(function (s) {
        var sub = s.label === 'Instagram' ? '@ehab_ashraf.3' :
          s.label === 'TikTok' ? '@e7abashraf' :
          s.label === 'Facebook' ? '@ayhabashrfkshkt' :
          s.label === 'GitHub' ? 'ayhabashrf30-max' : 'ehabashraf1';
        return chip(socialIcon(s.label), s.label, sub, s.href);
      }).join('') +
      chip('link', t('allLinks'), 'twet.link/e7abashraf', p.allLinks, 'chip--wide');
    var phoneChips = (p.phones || []).map(function (num) {
      return chip('phone', t('callMe'), num, telHref(num));
    }).join('') + chip('mail', ar ? 'الإيميل' : 'Email', p.email, 'mailto:' + p.email, 'chip--wide');

    function payRow(label, value, href, openDirect) {
      var action = openDirect
        ? '<a class="pay__copy" href="' + esc(href) + '" target="_blank" rel="noopener" aria-label="' +
            esc(label + ' ' + value) + '"><span>' + (ar ? 'افتح' : 'Open') + ' ↗</span></a>'
        : '<button class="pay__copy" type="button" data-copy="' + esc(value) + '" aria-label="' +
            esc(t('copy') + ' ' + label + ' ' + value) + '">' + icon('copy') +
            '<span>' + esc(t('copy')) + '</span></button>';
      return '<div class="pay__row">' +
        '<span class="pay__ico" aria-hidden="true">' + icon('wallet') + '</span>' +
        '<span class="pay__txt"><span class="pay__label">' + esc(label) + '</span>' +
        (href
          ? '<a class="pay__value" href="' + esc(href) + '"' + (openDirect ? ' target="_blank" rel="noopener"' : '') + ' dir="ltr" aria-label="' + esc(label + ' ' + value) + '">' + esc(value) + '</a>'
          : '<span class="pay__value" dir="ltr">' + esc(value) + '</span>') +
        '</span>' + action + '</div>';
    }
    var payRows = payRow(t('instapayLabel') + ' · InstaPay', p.instapay, p.instapayLink, true) +
      (p.vodafoneCash || []).map(function (num) {
        return payRow(t('vodafoneLabel') + ' · Vodafone Cash', num, telHref(num));
      }).join('');

    return '' +
      '<section class="reach" id="reach">' +
        '<div class="reach__inner">' +
          '<p class="kicker">' + esc(t('reachKicker')) + '</p>' +
          '<h2 class="reach__title">' + esc(t('reachTitle')) + '</h2>' +
          '<div class="chips">' + socialChips + phoneChips + '</div>' +
          '<div class="pay">' +
            '<div class="pay__head"><p class="kicker">' + esc(t('payKicker')) + '</p>' +
            '<h3 class="pay__title">' + esc(t('payTitle')) + '</h3></div>' +
            payRows +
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
    root.innerHTML = navHTML() + '<main id="top">' + heroHTML() + reachHTML() + aboutHTML() + dividerHTML() +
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
    /* copy buttons (InstaPay / Vodafone Cash) */
    [].slice.call(document.querySelectorAll('[data-copy]')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-copy') || '';
        var labelEl = btn.querySelector('span');
        var original = labelEl ? labelEl.textContent : '';
        function done() {
          if (labelEl) labelEl.textContent = t('copied');
          btn.classList.add('is-copied');
          setTimeout(function () {
            if (labelEl) labelEl.textContent = original;
            btn.classList.remove('is-copied');
          }, 1600);
        }
        function fallback() {
          try {
            var ta = document.createElement('textarea');
            ta.value = value;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select(); ta.setSelectionRange(0, value.length);
            document.execCommand('copy');
            document.body.removeChild(ta);
            done();
          } catch (e) { /* leave label unchanged */ }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(done).catch(fallback);
        } else fallback();
      });
    });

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
