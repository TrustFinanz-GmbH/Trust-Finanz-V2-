/* TrustFinanz motion layer (no dependencies).
   - Staggered reveal on scroll for text, cards, media and accent lines
   - Hero background settle + subtle parallax
   - Header shadow once scrolled, card hover lift
   - Reading progress line and back-to-top button
   Content stays visible without JS; reduced-motion users get no animation. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canObserve = 'IntersectionObserver' in window;

  /* ---------- Progress line + back-to-top ---------- */
  var progress = document.createElement('div');
  progress.className = 'tf-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  var top = document.createElement('button');
  top.type = 'button';
  top.className = 'tf-top';
  top.setAttribute('aria-label', 'Back to top');
  top.innerHTML =
    '<svg class="tf-ring" viewBox="0 0 50 50" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" width="48" height="48" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
  document.body.appendChild(top);
  var ring = top.querySelector('.tf-ring rect');
  top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- Header ---------- */
  var header = document.querySelector('body > header') || document.querySelector('header');
  if (header) header.classList.add('tf-header');

  /* ---------- Hero background ---------- */
  var main = document.querySelector('main') || document.body;
  var heroSection = main.querySelector('section');
  var heroBg = null;
  var heroQualified = false;
  if (heroSection && heroSection.getBoundingClientRect().top < window.innerHeight * 0.5) {
    heroQualified = true;
    heroBg = heroSection.querySelector('video, [class*="bg-cover"]');
    if (heroBg && !reduced) {
      heroBg.classList.add('tf-hero-bg');
      heroSection.style.overflow = 'hidden';
    }
  }
  var parallax = heroBg && !reduced && window.innerWidth >= 768;

  /* ---------- Scroll loop (rAF throttled) ---------- */
  var pendingEls = [];      // reveal targets not yet shown
  var revealNow = null;     // set once the observer exists
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var ratio = Math.min(1, y / max);
    progress.style.transform = 'scaleX(' + ratio + ')';
    if (ring) ring.setAttribute('stroke-dashoffset', String(100 - ratio * 100));
    top.classList.toggle('tf-show', y > 600);
    if (header) header.classList.toggle('tf-scrolled', y > 8);
    if (parallax) {
      var h = heroSection.offsetHeight;
      if (y < h) heroBg.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)';
    }
    // Anything the visitor has already scrolled past (anchor jumps, fast
    // scrolling) is shown straight away instead of waiting to animate.
    if (revealNow && pendingEls.length) {
      var atBottom = y >= max - 4;
      var vh = window.innerHeight;
      pendingEls.slice().forEach(function (el, i) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0) revealNow(el, 0);
        // the last lines of the page can never cross the trigger line, so show them
        else if (atBottom && r.top < vh) revealNow(el, Math.min(i * 70, 280));
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  if (reduced || !canObserve) return;

  /* ---------- Reveal targets ---------- */
  var SKIP = 'header, nav, form, [aria-hidden="true"], .tf-top, .tf-progress, .hidden';
  var isCardLike = function (el) {
    var c = typeof el.className === 'string' ? el.className : '';
    return el.tagName === 'A' || el.tagName === 'ARTICLE' || /(^|\s)(border|bg-)/.test(c);
  };

  var roots = [main].concat(Array.prototype.slice.call(document.querySelectorAll('body > footer, footer')));
  var picked = [];
  var pickedSet = new Set();

  function consider(el, type) {
    if (pickedSet.has(el)) return;
    if (el.closest(SKIP)) return;
    if (heroBg && (el === heroBg || heroBg.contains(el))) return;
    // Tailwind's CDN builds CSS at runtime, so read intent from class names
    var cls = typeof el.className === 'string' ? el.className : '';
    if (/(^|\s)(absolute|fixed|sticky|hidden)(\s|$)/.test(cls)) return;
    // skip if an ancestor is already animated as a unit
    for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (pickedSet.has(p)) return;
    }
    el.setAttribute('data-tf', type);
    picked.push(el);
    pickedSet.add(el);
  }

  roots.forEach(function (root) {
    if (!root) return;
    var isFooter = root.tagName === 'FOOTER';
    // 1. Card-like grid children animate as one unit (and lift on hover).
    //    In the footer every column animates as one quiet unit.
    root.querySelectorAll('[class*="grid"] > *').forEach(function (el) {
      if (!isFooter && !isCardLike(el)) return;
      consider(el, 'up');
      if (!isFooter && pickedSet.has(el) && el.offsetHeight < 720) el.classList.add('tf-card');
    });
    // 2. Thin red accent lines draw in
    root.querySelectorAll('div[class*="h-[2px]"], div[class*="h-px"]').forEach(function (el) {
      consider(el, 'line-x');
    });
    // 3. Media
    root.querySelectorAll('img, figure, video').forEach(function (el) {
      if (el.closest('a[href="/"], a[href="../"], a[href="../../"]') && el.tagName === 'IMG' && el.offsetHeight < 60) return; // logos
      consider(el, 'media');
    });
    // 4. Text and blocks
    root.querySelectorAll('h1, h2, h3, h4, p, li, dt, dd, blockquote, table, .stat-highlight, .overflow-x-auto').forEach(function (el) {
      consider(el, 'up');
    });
  });

  // Never hide what is already on screen when the page opens: the hero and
  // anything in the first viewport paint immediately, so Largest Contentful
  // Paint is not delayed and screenshot-based agents see a complete page.
  var firstView = window.innerHeight;
  picked = picked.filter(function (el) {
    var inHero = heroQualified && heroSection.contains(el);
    var r = el.getBoundingClientRect();
    var onScreen = r.top < firstView && r.bottom > 0;
    if (inHero || onScreen) {
      el.removeAttribute('data-tf');
      return false;
    }
    return true;
  });

  // Keep DOM order so stagger runs top to bottom, left to right
  picked.sort(function (a, b) {
    return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });

  doc.classList.add('tf-motion');

  var io;
  revealNow = function (el, delay) {
    var idx = pendingEls.indexOf(el);
    if (idx === -1) return;
    pendingEls.splice(idx, 1);
    io.unobserve(el);
    el.style.setProperty('--tf-delay', delay + 'ms');
    el.classList.add('tf-in');
    // Once finished, hand the element back to its original styles so the
    // site's own hover transitions (grayscale images, colours) work as before.
    setTimeout(function () {
      el.removeAttribute('data-tf');
      el.classList.remove('tf-in');
      el.style.removeProperty('--tf-delay');
    }, 1500 + delay);
  };

  io = new IntersectionObserver(function (entries) {
    var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
    batch.sort(function (a, b) {
      return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    batch.forEach(function (el, i) { revealNow(el, Math.min(i * 70, 490)); });
  }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });

  pendingEls = picked.slice();
  picked.forEach(function (el) { io.observe(el); });

  // Safety net: anything still hidden after printing or very long idle gets shown
  window.addEventListener('beforeprint', function () {
    pendingEls.slice().forEach(function (el) { revealNow(el, 0); });
  });
})();
