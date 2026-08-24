/**
 * Custom scripts for news toggle, publication filtering, sidebar pin, and nav close
 */

// ── Background wave-mosaic grid ──────────────────────────────────────────────
// Fixed grid of tiles; each tile's opacity is driven by overlapping sine waves
// → looks like ocean surface viewed from above (gentle rise-and-fall ripple)
(function () {
  var canvas, ctx, t = 0;
  var TILE = 26, GAP = 1;
  var rafId = null;
  var cachedRgb = '38,88,155'; // fixed Cool Blue theme
  var lastDraw = 0;
  var FRAME_MS = 1000 / 24; // ~24 fps — smooth enough, half the CPU of 60 fps

  function frame(ts) {
    rafId = requestAnimationFrame(frame);
    if (ts - lastDraw < FRAME_MS) return; // skip frame — throttle to 24 fps
    lastDraw = ts;

    var w = canvas.width, h = canvas.height;
    var cols = Math.ceil(w / TILE) + 1;
    var rows = Math.ceil(h / TILE) + 1;
    var pre  = 'rgba(' + cachedRgb + ',';

    ctx.clearRect(0, 0, w, h);

    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        // Two crossing wave trains + a slow diagonal swell
        var wave = 0.6 * Math.sin(c * 0.21 + t * 0.36) * Math.sin(r * 0.17 + t * 0.28)
                 + 0.4 * Math.sin(c * 0.11 - r * 0.13 + t * 0.19);
        // Cubic bias: crests ~19%, troughs ~0.4% — visible 2:1 light:dark ratio
        var norm = (wave + 1) * 0.5;
        var v    = norm * norm * norm;
        var a    = Math.round((0.004 + v * 0.186) * 100) / 100; // 2dp — browser caches fillStyle
        if (a < 0.02) continue;    // skip near-invisible tiles for speed
        ctx.fillStyle = pre + a + ')';
        ctx.fillRect(c * TILE + GAP, r * TILE + GAP, TILE - GAP, TILE - GAP);
      }
    }

    t += 0.007; // slow, calm wave speed
  }

  var resizeTimer;
  function resize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var newW = window.innerWidth;
      var newH = window.innerHeight;
      // Skip height-only changes ≤ 90px — those are caused by the mobile
      // address bar appearing/disappearing, not a real layout change.
      // Resetting canvas.height in that case blanks the canvas for one frame,
      // producing the visible "shake" on iOS Safari.
      if (newW === canvas.width && Math.abs(newH - canvas.height) <= 90) return;
      canvas.width  = newW;
      canvas.height = newH;
    }, 120);
  }

  // Pause animation when tab is hidden to save CPU/battery
  function onVisibilityChange() {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    } else {
      if (!rafId) rafId = requestAnimationFrame(frame);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;' +
                           'z-index:0;pointer-events:none;will-change:transform;' +
                           '-webkit-backface-visibility:hidden;backface-visibility:hidden;';
    document.body.insertBefore(canvas, document.body.firstChild);
    ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(frame);
  });
})();

// ── Scroll-spy — highlight the active section's nav link ─────────────────────
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var links = document.querySelectorAll('.site-nav__link[href*="#"]');
    if (!links.length) return;

    // Build list of { el, link } pairs for anchors that exist on the page
    var anchors = [];
    links.forEach(function (link) {
      var hash = (link.getAttribute('href') || '').split('#')[1];
      if (!hash) return;
      var el = document.getElementById(hash);
      if (el) anchors.push({ el: el, link: link });
    });
    if (!anchors.length) return;

    var current = null;
    var suppressUntil = 0;
    var nav = document.querySelector('.site-nav');

    // Scroll the nav strip so the active link is always visible
    function scrollNavToLink(link) {
      if (!nav) return;
      var navRect  = nav.getBoundingClientRect();
      var linkRect = link.getBoundingClientRect();
      var pad = 12;
      var visLeft  = linkRect.left  - navRect.left;
      var visRight = linkRect.right - navRect.left;
      if (visLeft < pad) {
        nav.scrollLeft += visLeft - pad;
      } else if (visRight > navRect.width - pad) {
        nav.scrollLeft += visRight - navRect.width + pad;
      }
    }

    function setActive(link) {
      if (current === link) return;
      links.forEach(function (l) { l.classList.remove('nav-active'); });
      current = link;
      if (current) {
        current.classList.add('nav-active');
        scrollNavToLink(current);
      }
    }

    // Click: lock highlight + suppress scroll-spy for 1 s
    // About Me: always scroll to top instead of jumping to anchor.
    // Use capture phase so we fire before jQuery's bubble-phase smoothScroll handler.
    links.forEach(function (link) {
      link.addEventListener('click', function (e) {
        setActive(link);
        suppressUntil = Date.now() + 1000;
        if ((link.getAttribute('href') || '').indexOf('about-me') !== -1) {
          e.preventDefault();
          e.stopImmediatePropagation(); // block jQuery smoothScroll which fires in bubble phase
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, { capture: true });
    });

    var scrollPending = false;
    function onScroll() {
      if (Date.now() < suppressUntil) return;
      if (scrollPending) return;
      scrollPending = true;
      requestAnimationFrame(function () {
        scrollPending = false;
        if (Date.now() < suppressUntil) return;
        var offset = 80;
        var scrollY = window.scrollY + offset;
        var active = anchors[0].link;
        for (var i = anchors.length - 1; i >= 0; i--) {
          if (anchors[i].el.getBoundingClientRect().top + window.scrollY <= scrollY) {
            active = anchors[i].link;
            break;
          }
        }
        setActive(active);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  });
})();

// ── GitHub stars — fetched via Shields and kept fresh on a 30-minute TTL ────
(function () {
  var REFRESH_MS = 30 * 60 * 1000;
  var CHECK_MS = 60 * 1000;
  var CACHE_PREFIX = 'jiazhewei:github-stars:';
  var inFlight = {};

  function getTrackers() {
    return document.querySelectorAll('[data-github-repo]');
  }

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

  function renderCount(repo, count) {
    var formatted = formatCount(count);
    if (!formatted) return;
    getTrackers().forEach(function (tracker) {
      if (tracker.getAttribute('data-github-repo') !== repo) return;

      var display = tracker.querySelector('[data-github-star-display]');
      var countNode = tracker.querySelector('[data-github-star-count]');
      if (!display || !countNode) return;

      countNode.textContent = formatted;
      display.setAttribute('aria-label', formatted + ' GitHub stars');
      display.hidden = false;
    });
  }

  function readCache(repo) {
    try {
      var cached = JSON.parse(window.localStorage.getItem(CACHE_PREFIX + repo));
      if (!cached || !formatCount(cached.count) ||
          typeof cached.updatedAt !== 'number') return null;
      return cached;
    } catch (error) {
      return null;
    }
  }

  function writeCache(repo, count) {
    try {
      window.localStorage.setItem(CACHE_PREFIX + repo, JSON.stringify({
        count: count,
        updatedAt: Date.now()
      }));
    } catch (error) {
      // Star counts still work when storage is unavailable; they just are not cached.
    }
  }

  function fetchCount(repo) {
    if (inFlight[repo]) return inFlight[repo];
    if (typeof window.fetch !== 'function') return null;

    var encodedRepo = repo.split('/').map(encodeURIComponent).join('/');
    var request = window.fetch('https://img.shields.io/github/stars/' + encodedRepo + '.json', {
      credentials: 'omit'
    }).then(function (response) {
      if (!response.ok) throw new Error('Star service returned ' + response.status);
      return response.json();
    }).then(function (data) {
      var rawCount = data && data.value;
      var formatted = formatCount(rawCount);
      if (!formatted) throw new Error('Star service returned an invalid count');
      renderCount(repo, formatted);
      writeCache(repo, formatted);
      return formatted;
    });

    inFlight[repo] = request.then(function (count) {
      delete inFlight[repo];
      return count;
    }, function () {
      delete inFlight[repo];
      return null;
    });

    return inFlight[repo];
  }

  function refreshCounts() {
    if (document.hidden) return;

    var now = Date.now();
    var reposToFetch = {};
    getTrackers().forEach(function (tracker) {
      var repo = tracker.getAttribute('data-github-repo');
      if (!repo) return;

      var cached = readCache(repo);
      if (cached) renderCount(repo, cached.count);
      if (!cached || now - cached.updatedAt >= REFRESH_MS) reposToFetch[repo] = true;
    });

    Object.keys(reposToFetch).forEach(fetchCount);
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!getTrackers().length) return;

    refreshCounts();
    window.setInterval(refreshCounts, CHECK_MS);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) refreshCounts();
    });
  });
})();

// ── Project demo videos — lazy load, pause offscreen, respect data savings ──
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var videos = Array.prototype.slice.call(document.querySelectorAll('video[data-lazy-video]'));
    if (!videos.length) return;

    var motionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var effectiveType = connection && connection.effectiveType;
    var limitedNetwork = connection && (connection.saveData || effectiveType === 'slow-2g' || effectiveType === '2g');

    // Keep the lightweight poster only when motion or data use should be reduced.
    if ((motionQuery && motionQuery.matches) || limitedNetwork || !('IntersectionObserver' in window)) return;

    function setPlaybackRate(video) {
      var rate = parseFloat(video.getAttribute('data-playback-rate'));
      if (!isFinite(rate) || rate <= 0 || rate > 4) rate = 1;
      video.defaultPlaybackRate = rate;
      video.playbackRate = rate;
    }

    function loadVideo(video) {
      if (video.getAttribute('data-video-loaded') === 'true' ||
          video.getAttribute('data-video-failed') === 'true') return;

      var src = video.getAttribute('data-src');
      if (!src) return;

      video.muted = true;
      video.src = src;
      video.setAttribute('data-video-loaded', 'true');
      setPlaybackRate(video);
      video.load();
    }

    function playVideo(video) {
      if (document.hidden || video.getAttribute('data-video-failed') === 'true') return;
      loadVideo(video);
      setPlaybackRate(video);
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          // Autoplay can be declined; the poster remains a complete fallback.
        });
      }
    }

    videos.forEach(function (video) {
      video.addEventListener('loadedmetadata', function () { setPlaybackRate(video); });
      video.addEventListener('play', function () { setPlaybackRate(video); });
      video.addEventListener('error', function () {
        video.pause();
        video.setAttribute('data-video-failed', 'true');
        video.removeAttribute('src');
        video.load();
      });
    });

    // Fetch shortly before the card reaches the viewport so playback can start smoothly.
    var loadObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        loadVideo(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '320px 0px' });

    // Decode only while a meaningful portion of the card is actually visible.
    var playObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        var isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.4;
        video.setAttribute('data-video-visible', isVisible ? 'true' : 'false');
        if (isVisible) playVideo(video);
        else video.pause();
      });
    }, { threshold: [0, 0.4, 1] });

    videos.forEach(function (video) {
      loadObserver.observe(video);
      playObserver.observe(video);
    });

    document.addEventListener('visibilitychange', function () {
      videos.forEach(function (video) {
        if (document.hidden) video.pause();
        else if (video.getAttribute('data-video-visible') === 'true') playVideo(video);
      });
    });
  });
})();

// Segmented control — move indicator to the active segment
function moveSegIndicator(control, activeBtn) {
  var indicator = control.querySelector('.seg-indicator');
  if (!indicator) return;
  indicator.style.left = activeBtn.offsetLeft + 'px';
  indicator.style.width = activeBtn.offsetWidth + 'px';
}

// News Toggle — smooth animation using exact scrollHeight
function toggleNews() {
  var content = document.getElementById('newsContent');
  var btn = document.getElementById('newsToggleBtn');
  if (!content || !btn) return;

  var btnText = btn.querySelector('span');
  var isExpanded = content.classList.contains('expanded');

  if (isExpanded) {
    content.style.maxHeight = content.scrollHeight + 'px';
    content.classList.remove('expanded');
    requestAnimationFrame(function() { requestAnimationFrame(function() {
      content.style.maxHeight = 'var(--news-collapsed-height)';
    }); });
    if (btnText) btnText.textContent = 'Show More';
  } else {
    content.style.maxHeight = content.scrollHeight + 'px';
    content.classList.add('expanded');
    content.addEventListener('transitionend', function handler(e) {
      if (e.propertyName === 'max-height') content.style.maxHeight = 'none';
    }, { once: true });
    if (btnText) btnText.textContent = 'Show Less';
  }
}

document.addEventListener('DOMContentLoaded', function() {
  // Detach sidebar from Stickyfill
  var sidebar = document.querySelector('.sidebar');
  if (sidebar) {
    sidebar.classList.remove('sticky');
    if (window.Stickyfill) Stickyfill.remove(sidebar);
  }

  // Init all seg-controls: position indicator over the active button
  requestAnimationFrame(function() {
    document.querySelectorAll('.seg-control').forEach(function(control) {
      var activeBtn = control.querySelector('.seg-btn.active');
      if (activeBtn) moveSegIndicator(control, activeBtn);
    });
  });

  // Publication filter
  var pubFilter = document.getElementById('pubFilter');
  var boxes = document.querySelectorAll('.paper-box');
  if (pubFilter) {
    pubFilter.querySelectorAll('.seg-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        pubFilter.querySelectorAll('.seg-btn').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        moveSegIndicator(pubFilter, btn);
        var filter = btn.dataset.filter;
        boxes.forEach(function(box) {
          var isCore = box.dataset.core === 'true';
          box.style.display = (filter === 'all' || (filter === 'core' && isCore)) ? '' : 'none';
        });
      });
    });
  }

  // News toggle
  var newsToggle = document.getElementById('newsToggleBtn');
  if (newsToggle) newsToggle.addEventListener('click', toggleNews);
});

// Sidebar Pin — JS-based because CSS position:sticky is unreliable with the
// Susy float-based grid layout used by this theme.
(function () {
  var BREAKPOINT = 925;

  function pin() {
    if (window.innerWidth < BREAKPOINT) return;
    var sidebar = document.querySelector('.sidebar');
    if (!sidebar || sidebar.classList.contains('sidebar--pinned')) return;

    var masthead = document.querySelector('.masthead');
    var top = masthead ? Math.round(masthead.getBoundingClientRect().bottom) : 0;
    var rect = sidebar.getBoundingClientRect();

    // Spacer keeps the layout width occupied
    var spacer = document.createElement('div');
    spacer.className = 'sidebar-spacer';
    spacer.style.width = Math.round(rect.width) + 'px';
    spacer.style.flexShrink = '0';
    sidebar.parentNode.insertBefore(spacer, sidebar);

    sidebar.style.top = top + 'px';
    sidebar.style.left = Math.round(rect.left) + 'px';
    sidebar.style.width = Math.round(rect.width) + 'px';
    sidebar.classList.add('sidebar--pinned');
  }

  function unpin() {
    var sidebar = document.querySelector('.sidebar');
    var spacer = document.querySelector('.sidebar-spacer');
    if (sidebar) {
      sidebar.classList.remove('sidebar--pinned');
      sidebar.style.top = sidebar.style.left = sidebar.style.width = '';
    }
    if (spacer && spacer.parentNode) spacer.parentNode.removeChild(spacer);
  }

  document.addEventListener('DOMContentLoaded', function () {
    requestAnimationFrame(pin);
  });

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    unpin();
    resizeTimer = setTimeout(function () { requestAnimationFrame(pin); }, 150);
  });
})();

// (scroll-spy and nav click handling moved above)
