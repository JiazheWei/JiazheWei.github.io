/**
 * Jiazhe Wei — homepage behaviour. Plain JS, no dependencies.
 *
 *  1. Navigation: solid state, scroll-spy, sliding plate
 *  2. Section titles: rise on first view
 *  3. Depth: pool layers and sky-filled titles moving with the scroll, cards tilting towards
 *     the pointer (the hero itself does not follow the pointer); today's date and moon phase; ripples where the
 *     water is touched; copy-to-clipboard chips
 *  4. Press ripple on buttons
 *  5. Publication filter
 *  6. News expand / collapse
 *  7. Lightbox for figures and the WeChat QR code
 *  8. GitHub star counts
 *  9. Project demo videos
 * 10. External links, empty gallery
 */
(function () {
  'use strict';

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  // Run fn at most once per animation frame.
  function rafThrottle(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; fn(); });
    };
  }

  // Slide a skewed plate under `target` (a nav item or a segmented-control button).
  // Plate and target must share the same positioned parent.
  function movePlate(plate, target) {
    if (!plate) return;
    if (!target) { plate.classList.remove('is-on'); return; }
    plate.style.setProperty('--x', target.offsetLeft + 'px');
    plate.style.setProperty('--w', target.offsetWidth + 'px');
    plate.classList.add('is-on');
  }

  // ── 1. Navigation ─────────────────────────────────────────────────────────
  function initNav() {
    var nav = $('#nav');
    var hero = $('#hero');
    if (!nav) return;

    var plate = $('.nav__plate', nav);
    var scroller = $('.nav__scroller', nav);
    var links = $$('.nav__link', nav);
    var pairs = [];
    links.forEach(function (link) {
      var id = (link.getAttribute('href') || '').split('#')[1];
      var section = id && doc.getElementById(id);
      if (section) pairs.push({ link: link, section: section });
    });

    var active = null;

    function placePlate() {
      movePlate(plate, active ? active.parentNode : null); // measure the <li>, a sibling of the plate
    }

    function keepVisible(link) {
      if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return;
      var item = link.parentNode;
      var left = item.offsetLeft - 16;
      var right = item.offsetLeft + item.offsetWidth + 16;
      if (left < scroller.scrollLeft) scroller.scrollTo({ left: left, behavior: reduceMotion ? 'auto' : 'smooth' });
      else if (right > scroller.scrollLeft + scroller.clientWidth) {
        scroller.scrollTo({ left: right - scroller.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    }

    function setActive(link) {
      if (active === link) return;
      if (active) { active.classList.remove('is-active'); active.removeAttribute('aria-current'); }
      active = link;
      if (active) {
        active.classList.add('is-active');
        active.setAttribute('aria-current', 'true');
        keepVisible(active);
      }
      placePlate();
    }

    function update() {
      var y = window.scrollY || window.pageYOffset;
      var heroH = hero ? hero.offsetHeight : 0;
      nav.classList.toggle('is-solid', y > heroH - nav.offsetHeight - 8);

      // A section becomes current once its top crosses a line a third of the way down.
      var line = window.innerHeight * 0.34;
      var current = null;
      for (var i = 0; i < pairs.length; i++) {
        if (pairs[i].section.getBoundingClientRect().top <= line) current = pairs[i].link;
      }
      setActive(current);
    }

    var onScroll = rafThrottle(update);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', rafThrottle(function () { update(); placePlate(); }));
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(placePlate);
    update();
  }

  // ── 2. Section titles ─────────────────────────────────────────────────────
  function initTitles() {
    var titles = $$('.band h2');
    if (!titles.length || reduceMotion || !('IntersectionObserver' in window)) return;

    titles.forEach(function (h) {
      var outer = doc.createElement('span');
      var inner = doc.createElement('span');
      outer.className = 'rise';
      inner.className = 'rise__in';
      while (h.firstChild) inner.appendChild(h.firstChild);
      outer.appendChild(inner);
      h.appendChild(outer);
      h.classList.add('is-split'); // the sky fill now lives on the inner span (see .sky-fill in the CSS)
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });

    titles.forEach(function (h) { io.observe(h); });
  }

  // ── 3. Depth ─────────────────────────────────────────────────────────────
  // Pools: feed each pool its scroll progress (-1 above the viewport centre … 1 below) as --sy.
  // The shards on its upper seam use it to slide at different rates, so the seam is never static.
  function initPools() {
    var pools = $$('.band--pool');
    if (!pools.length || reduceMotion || !('IntersectionObserver' in window)) return;

    var visible = [];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var i = visible.indexOf(entry.target);
        if (entry.isIntersecting && i < 0) visible.push(entry.target);
        else if (!entry.isIntersecting && i >= 0) visible.splice(i, 1);
      });
      update();
    }, { rootMargin: '120px 0px' });
    pools.forEach(function (pool) { io.observe(pool); });

    function update() {
      var vh = window.innerHeight;
      visible.forEach(function (pool) {
        // Measured against the pool's top edge, where the shards live.
        var p = (pool.getBoundingClientRect().top - vh * 0.5) / vh;
        pool.style.setProperty('--sy', Math.max(-1, Math.min(1, p)).toFixed(3));
      });
    }
    window.addEventListener('scroll', rafThrottle(update), { passive: true });
  }

  // Sky-filled titles: slide the cloud layer against the letters while scrolling (--fy), and let the
  // clouds drift only while a title is on screen.
  function initSkyTitles() {
    var titles = $$('.band:not(.band--pool) h2');
    if (!titles.length || reduceMotion || !('IntersectionObserver' in window)) return;

    var visible = [];
    function update() {
      visible.forEach(function (h) {
        h.style.setProperty('--fy', Math.round(h.getBoundingClientRect().top * -0.32) + 'px');
      });
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var i = visible.indexOf(entry.target);
        entry.target.classList.toggle('is-onscreen', entry.isIntersecting);
        if (entry.isIntersecting && i < 0) visible.push(entry.target);
        else if (!entry.isIntersecting && i >= 0) visible.splice(i, 1);
      });
      update();
    });
    titles.forEach(function (h) { io.observe(h); });
    window.addEventListener('scroll', rafThrottle(update), { passive: true });
  }

  // Tilt: cards turn a few degrees towards the pointer, in perspective. The CSS reads --rx/--ry
  // (degrees) for the turn and --px/--py for the patch of light that follows the pointer.
  function initTilt() {
    if (reduceMotion || !canHover) return;
    var MAX = 3.2;

    $$('.paper, .app-card').forEach(function (card) {
      var frame = 0, ev = null;
      function apply() {
        frame = 0;
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width;
        var y = (ev.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((x - 0.5) * 2 * MAX).toFixed(2));
        card.style.setProperty('--rx', ((0.5 - y) * 2 * MAX).toFixed(2));
        card.style.setProperty('--px', (ev.clientX - r.left).toFixed(0) + 'px');
        card.style.setProperty('--py', (ev.clientY - r.top).toFixed(0) + 'px');
      }
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        ev = e;
        if (!frame) frame = requestAnimationFrame(apply);
      });
      card.addEventListener('pointerleave', function () {
        if (frame) { cancelAnimationFrame(frame); frame = 0; }
        card.style.setProperty('--rx', '0');
        card.style.setProperty('--ry', '0');
      });
    });
  }

  // Today's date and moon phase in the hero corner, as on the game's calendar.
  // The phase comes from the mean synodic month, so "full moon in N days" can be a day out.
  function initDate() {
    var box = $('#heroDate');
    if (!box) return;

    var SYNODIC = 29.530588853;                   // days
    var NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);  // a known new moon
    var now = new Date();
    var age = ((now.getTime() - NEW_MOON) / 86400000) % SYNODIC;
    if (age < 0) age += SYNODIC;
    var p = age / SYNODIC;                        // 0 new, 0.5 full, 1 new again

    // Lit part of a disc of radius R centred on (C, C): one half of the limb, closed by the
    // terminator, an ellipse whose width shrinks to nothing at the quarters.
    var C = 16, R = 14;
    var k = Math.cos(2 * Math.PI * p);            // 1 at new, -1 at full
    var rx = (Math.abs(k) * R).toFixed(2);
    var top = C + ',' + (C - R), bottom = C + ',' + (C + R);
    var waxing = p < 0.5;
    var d = 'M' + top +
      ' A' + R + ',' + R + ' 0 0 ' + (waxing ? 1 : 0) + ' ' + bottom +
      ' A' + rx + ',' + R + ' 0 0 ' + ((k > 0) === waxing ? 0 : 1) + ' ' + top + 'Z';

    var names = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous',
                 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
    var name = names[Math.round(p * 8) % 8];
    var toFull = Math.round((p <= 0.5 ? 0.5 - p : 1.5 - p) * SYNODIC);
    if (toFull >= 29) toFull = 0;                 // just past full still reads as full
    var text = toFull === 0 ? 'Full moon tonight'
             : toFull === 1 ? 'Full moon tomorrow'
             : 'Full moon in ' + toFull + ' days';

    $('[data-date-md]', box).textContent = (now.getMonth() + 1) + '/' + now.getDate();
    $('[data-date-wd]', box).textContent = now.toLocaleDateString('en-US', { weekday: 'short' });
    $('[data-moon-path]', box).setAttribute('d', d);
    $('[data-moon-text]', box).textContent = text;
    box.title = name;
    box.hidden = false;
  }

  // Touching the water sends out a ripple. Controls, cards and the white field are left alone.
  function initSplash() {
    if (reduceMotion) return;
    var wedge = $('.hero__wedge');

    doc.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || !e.target.closest) return;
      var water = e.target.closest('.hero, .band--pool');
      if (!water || e.target.closest('a, button, .paper, .app-card, .hero__portrait, .seg')) return;
      if (wedge && doc.elementsFromPoint(e.clientX, e.clientY).indexOf(wedge) >= 0) return;

      var r = water.getBoundingClientRect();
      var splash = doc.createElement('span');
      splash.className = 'splash';
      splash.setAttribute('aria-hidden', 'true');
      splash.style.setProperty('--x', (e.clientX - r.left) + 'px');
      splash.style.setProperty('--y', (e.clientY - r.top) + 'px');
      splash.appendChild(doc.createElement('i'));
      splash.appendChild(doc.createElement('i'));
      splash.lastChild.addEventListener('animationend', function () { splash.remove(); });
      // In a pool the ripple goes into the decoration layer, so it passes behind the cards.
      (water.querySelector('.pool__fx') || water).appendChild(splash);
    });
  }

  // Copy chips (the WeChat ID): copy, then say so for a moment.
  function initCopy() {
    $$('[data-copy]').forEach(function (btn) {
      var label = $('[data-copy-label]', btn);
      var icon = $('.fas', btn);
      var original = label ? label.textContent : '';
      var timer = 0;

      function done() {
        btn.classList.add('is-done');
        if (label) label.textContent = 'Copied';
        if (icon) icon.className = 'fas fa-check';
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove('is-done');
          if (label) label.textContent = original;
          if (icon) icon.className = 'fas fa-copy';
        }, 1600);
      }

      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-copy');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(done, function () {});
          return;
        }
        // Older browsers and non-secure contexts: copy through a throwaway field.
        var field = doc.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', '');
        field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        doc.body.appendChild(field);
        field.select();
        try { if (doc.execCommand('copy')) done(); } catch (error) { /* nothing more to try */ }
        field.remove();
      });
    });
  }

  // ── 4. Press ripple ───────────────────────────────────────────────────────
  function initRipple() {
    if (reduceMotion) return;
    doc.addEventListener('pointerdown', function (e) {
      var host = e.target.closest && e.target.closest('.btn, .chip, .seg__btn');
      if (!host) return;
      var r = host.getBoundingClientRect();
      var size = Math.max(r.width, r.height) * 2.2;
      var dot = doc.createElement('span');
      dot.className = 'ripple';
      dot.style.width = dot.style.height = size + 'px';
      dot.style.left = (e.clientX - r.left - size / 2) + 'px';
      dot.style.top = (e.clientY - r.top - size / 2) + 'px';
      dot.addEventListener('animationend', function () { dot.remove(); });
      host.appendChild(dot);
    });
  }

  // ── 5. Publication filter ─────────────────────────────────────────────────
  function initPubFilter() {
    var control = $('#pubFilter');
    if (!control) return;
    var plate = $('.seg__plate', control);
    var buttons = $$('.seg__btn', control);
    var papers = $$('.paper');

    function current() { return $('.seg__btn.is-active', control) || buttons[0]; }
    function place() { movePlate(plate, current()); }

    function apply(filter) {
      var n = 0;
      papers.forEach(function (paper) {
        var show = filter === 'all' || paper.getAttribute('data-core') === 'true';
        var wasHidden = paper.hidden;
        paper.hidden = !show;
        paper.classList.remove('is-entering');
        if (show && wasHidden) {
          paper.style.setProperty('--n', n);
          void paper.offsetWidth; // restart the entrance animation
          paper.classList.add('is-entering');
        }
        if (show) n++;
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.classList.contains('is-active')) return;
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        place();
        apply(btn.getAttribute('data-filter'));
      });
    });

    place();
    window.addEventListener('resize', rafThrottle(place));
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(place);
  }

  // ── 6. News expand / collapse ─────────────────────────────────────────────
  function initNews() {
    var VISIBLE_ITEMS = 5;
    var box = $('#newsContent');
    var btn = $('#newsToggleBtn');
    if (!box || !btn) return;

    var items = $$('li', box);
    var label = $('span', btn);

    // Stamp the "New" stickers on the first time the list is seen.
    if (!reduceMotion && 'IntersectionObserver' in window) {
      box.classList.add('is-armed');
      var seen = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        box.classList.add('is-seen');
        seen.disconnect();
      }, { rootMargin: '0px 0px -18% 0px' });
      seen.observe(box);
    }

    if (items.length <= VISIBLE_ITEMS) {
      box.classList.add('is-open');
      box.style.maxHeight = 'none';
      btn.parentNode.hidden = true;
      return;
    }

    function collapsedHeight() {
      var last = items[VISIBLE_ITEMS - 1];
      // Cut halfway through the next row so it is obvious there is more.
      return last.offsetTop + last.offsetHeight + Math.round(items[VISIBLE_ITEMS].offsetHeight * 0.55);
    }
    function syncCollapsed() {
      box.style.setProperty('--news-collapsed', collapsedHeight() + 'px');
    }

    syncCollapsed();
    window.addEventListener('resize', rafThrottle(syncCollapsed));
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(syncCollapsed);

    btn.addEventListener('click', function () {
      var open = !box.classList.contains('is-open');
      if (open) {
        box.style.maxHeight = box.scrollHeight + 'px';
        box.classList.add('is-open');
        box.addEventListener('transitionend', function done(e) {
          if (e.propertyName !== 'max-height') return;
          box.removeEventListener('transitionend', done);
          if (box.classList.contains('is-open')) box.style.maxHeight = 'none';
        });
      } else {
        // Pin the current height first so the transition has a start value.
        box.style.maxHeight = box.scrollHeight + 'px';
        void box.offsetHeight;
        box.classList.remove('is-open');
        box.style.maxHeight = '';
      }
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? 'Show less' : 'Show more';
    });
  }

  // ── 7. Lightbox ───────────────────────────────────────────────────────────
  function initLightbox() {
    var dialog = $('#lightbox');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    var img = $('.lightbox__img', dialog);

    doc.addEventListener('click', function (e) {
      var trigger = e.target.closest && e.target.closest('a[data-lightbox]');
      if (!trigger || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      var thumb = $('img', trigger);
      img.src = trigger.getAttribute('href');
      img.alt = thumb ? thumb.alt : (trigger.textContent || '').trim();
      dialog.showModal();
    });

    // Any click closes the preview: backdrop, picture or the close button. Esc works natively.
    dialog.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('close', function () { img.removeAttribute('src'); });
  }

  // ── 8. GitHub stars — fetched via Shields, cached for 30 minutes ──────────
  function initStars() {
    var REFRESH_MS = 30 * 60 * 1000;
    var CHECK_MS = 60 * 1000;
    var CACHE_PREFIX = 'jiazhewei:github-stars:';
    var inFlight = {};

    function trackers() { return $$('[data-github-repo]'); }
    if (!trackers().length) return;

    function formatCount(count) {
      var raw;
      if (typeof count === 'number') {
        if (!isFinite(count) || count < 0 || Math.floor(count) !== count) return null;
        raw = String(count);
      } else if (typeof count === 'string') {
        raw = count.trim();
      } else {
        return null;
      }
      if (/^\d+$/.test(raw)) return Number(raw).toLocaleString('en-US');
      if (/^\d+(?:\.\d+)?[kKmMbBtT]$/.test(raw)) return raw;
      return null;
    }

    function render(repo, count) {
      var formatted = formatCount(count);
      if (!formatted) return;
      trackers().forEach(function (tracker) {
        if (tracker.getAttribute('data-github-repo') !== repo) return;
        var display = $('[data-github-star-display]', tracker);
        var node = $('[data-github-star-count]', tracker);
        if (!display || !node) return;
        node.textContent = formatted;
        display.setAttribute('aria-label', formatted + ' GitHub stars');
        display.hidden = false;
      });
    }

    function readCache(repo) {
      try {
        var cached = JSON.parse(window.localStorage.getItem(CACHE_PREFIX + repo));
        if (!cached || !formatCount(cached.count) || typeof cached.updatedAt !== 'number') return null;
        return cached;
      } catch (error) {
        return null;
      }
    }

    function writeCache(repo, count) {
      try {
        window.localStorage.setItem(CACHE_PREFIX + repo, JSON.stringify({ count: count, updatedAt: Date.now() }));
      } catch (error) {
        // Counts still render when storage is unavailable; they are just not cached.
      }
    }

    function fetchCount(repo) {
      if (inFlight[repo] || typeof window.fetch !== 'function') return;
      var path = repo.split('/').map(encodeURIComponent).join('/');
      inFlight[repo] = window.fetch('https://img.shields.io/github/stars/' + path + '.json', { credentials: 'omit' })
        .then(function (response) {
          if (!response.ok) throw new Error('Star service returned ' + response.status);
          return response.json();
        })
        .then(function (data) {
          var formatted = formatCount(data && data.value);
          if (!formatted) throw new Error('Star service returned an invalid count');
          render(repo, formatted);
          writeCache(repo, formatted);
        })
        .catch(function () { /* keep the fallback or cached number */ })
        .then(function () { delete inFlight[repo]; });
    }

    function refresh() {
      if (doc.hidden) return;
      var now = Date.now();
      var stale = {};
      trackers().forEach(function (tracker) {
        var repo = tracker.getAttribute('data-github-repo');
        if (!repo) return;
        var cached = readCache(repo);
        if (cached) render(repo, cached.count);
        if (!cached || now - cached.updatedAt >= REFRESH_MS) stale[repo] = true;
      });
      Object.keys(stale).forEach(fetchCount);
    }

    refresh();
    window.setInterval(refresh, CHECK_MS);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) refresh(); });
  }

  // ── 9. Project demo videos — lazy load, pause offscreen, respect data savings
  function initVideos() {
    var videos = $$('video[data-lazy-video]');
    if (!videos.length) return;

    var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var effectiveType = connection && connection.effectiveType;
    var limited = connection && (connection.saveData || effectiveType === 'slow-2g' || effectiveType === '2g');

    // Keep the lightweight poster only when motion or data use should be reduced.
    if (reduceMotion || limited || !('IntersectionObserver' in window)) return;

    function setRate(video) {
      var rate = parseFloat(video.getAttribute('data-playback-rate'));
      if (!isFinite(rate) || rate <= 0 || rate > 4) rate = 1;
      video.defaultPlaybackRate = rate;
      video.playbackRate = rate;
    }

    function load(video) {
      if (video.getAttribute('data-video-loaded') === 'true' || video.getAttribute('data-video-failed') === 'true') return;
      var src = video.getAttribute('data-src');
      if (!src) return;
      video.muted = true;
      video.src = src;
      video.setAttribute('data-video-loaded', 'true');
      setRate(video);
      video.load();
    }

    function play(video) {
      if (doc.hidden || video.getAttribute('data-video-failed') === 'true') return;
      load(video);
      setRate(video);
      var attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(function () { /* autoplay declined; the poster is a complete fallback */ });
      }
    }

    videos.forEach(function (video) {
      video.addEventListener('loadedmetadata', function () { setRate(video); });
      video.addEventListener('play', function () { setRate(video); });
      video.addEventListener('error', function () {
        video.pause();
        video.setAttribute('data-video-failed', 'true');
        video.removeAttribute('src');
        video.load();
      });
    });

    // Fetch shortly before the card reaches the viewport so playback starts smoothly.
    var loadObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        load(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '320px 0px' });

    // Decode only while a meaningful part of the card is on screen.
    var playObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        var visible = entry.isIntersecting && entry.intersectionRatio >= 0.4;
        video.setAttribute('data-video-visible', visible ? 'true' : 'false');
        if (visible) play(video);
        else video.pause();
      });
    }, { threshold: [0, 0.4, 1] });

    videos.forEach(function (video) {
      loadObserver.observe(video);
      playObserver.observe(video);
    });

    doc.addEventListener('visibilitychange', function () {
      videos.forEach(function (video) {
        if (doc.hidden) video.pause();
        else if (video.getAttribute('data-video-visible') === 'true') play(video);
      });
    });
  }

  // ── 10. Small fixes ───────────────────────────────────────────────────────
  function initLinks() {
    $$('a[href]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (!/^https?:\/\//i.test(href) || a.host === window.location.host) return;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }

  function hideEmptyGallery() {
    var gallery = $('#gallery');
    if (gallery && !$('.app-card', gallery)) gallery.hidden = true;
  }

  function init() {
    hideEmptyGallery();
    initLinks();
    initTitles();
    initNav();
    initPools();
    initSkyTitles();
    initTilt();
    initDate();
    initSplash();
    initCopy();
    initRipple();
    initPubFilter();
    initNews();
    initLightbox();
    initStars();
    initVideos();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
