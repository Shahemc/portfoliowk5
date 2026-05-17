/* ═══════════════════════════════════════════════════════
   main.js — Sha'hem Coates Portfolio
═══════════════════════════════════════════════════════ */

/* ── Apply saved theme IMMEDIATELY (before DOM ready)
   Prevents any flash of wrong colour on load.
   Also declared in <head> of index.html as a failsafe. */
(function () {
  if (localStorage.getItem('sc-theme') === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();


document.addEventListener('DOMContentLoaded', function () {

  /* ────────────────────────────────────────────────────
     1. THEME TOGGLE
     Button switches dark ↔ light, saves to localStorage,
     sets data-theme on <html> so every page sees it.
  ──────────────────────────────────────────────────── */
  var themeBtn = document.getElementById('theme-btn');

  function applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('sc-theme', theme);
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var isLight = document.documentElement.getAttribute('data-theme') === 'light';
      applyTheme(isLight ? 'dark' : 'light');
    });
  }


  /* ────────────────────────────────────────────────────
     2. PROJECT CAROUSEL
     Shows 3 cards at once. Left/right arrows slide the
     track. Pill-shaped dots show current position.
     Card widths are calculated from the viewport width
     so they always fill the container exactly.
  ──────────────────────────────────────────────────── */
  var track    = document.querySelector('.carousel-track');
  var viewport = document.querySelector('.carousel-viewport');
  var btnPrev  = document.querySelector('.carousel-prev');
  var btnNext  = document.querySelector('.carousel-next');
  var dotsWrap = document.querySelector('.carousel-dots');

  if (track && viewport && btnPrev && btnNext && dotsWrap) {

    var VISIBLE  = 3;
    var GAP      = 20;   /* px — must match the gap in .carousel-track CSS */
    var cards    = Array.from(track.querySelectorAll('.project-card'));
    var total    = cards.length;
    var maxIndex = Math.max(0, total - VISIBLE);
    var current  = 0;
    var dots     = [];

    /* ── size every card to fill exactly VISIBLE slots ── */
    function sizeCards() {
      var vpw   = viewport.clientWidth;
      var cardW = Math.floor((vpw - GAP * (VISIBLE - 1)) / VISIBLE);
      cards.forEach(function (c) {
        c.style.width = cardW + 'px';
      });
    }

    /* ── slide to index ── */
    function goTo(index) {
      current = Math.max(0, Math.min(index, maxIndex));

      var vpw    = viewport.clientWidth;
      var cardW  = Math.floor((vpw - GAP * (VISIBLE - 1)) / VISIBLE);
      var offset = current * (cardW + GAP);

      track.style.transform = 'translateX(-' + offset + 'px)';

      /* update dots */
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === current);
      });

      /* enable/disable arrow buttons */
      btnPrev.disabled = current === 0;
      btnNext.disabled = current === maxIndex;
    }

    /* ── build dot buttons ── */
    dotsWrap.innerHTML = '';
    for (var i = 0; i <= maxIndex; i++) {
      var dot = document.createElement('button');
      dot.className = i === 0 ? 'dot active' : 'dot';
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      /* IIFE to capture i correctly in the closure */
      (function (idx) {
        dot.addEventListener('click', function () { goTo(idx); });
      })(i);
      dotsWrap.appendChild(dot);
      dots.push(dot);
    }

    /* ── arrow listeners ── */
    btnPrev.addEventListener('click', function () { goTo(current - 1); });
    btnNext.addEventListener('click', function () { goTo(current + 1); });

    /* ── init ── */
    sizeCards();
    goTo(0);

    /* ── recalculate on window resize ── */
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        sizeCards();
        goTo(current);
      }, 120);
    });
  }


  /* ────────────────────────────────────────────────────
     3. SCROLL FADE-UP ANIMATIONS
     Excludes .project-card so the carousel layout is
     never broken by opacity/transform side-effects.
  ──────────────────────────────────────────────────── */
  var fadeSelectors = [
    '#hero .hero-content',
    '#hero .hero-right',
    '.section-header',
    '.skill-card',
    '.learning-card',
    '.about-row',
    '.contact-left',
    '.contact-form'
  ];

  var fadeEls = document.querySelectorAll(fadeSelectors.join(', '));

  fadeEls.forEach(function (el, i) {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition =
      'opacity .6s ease ' + (i * 0.035) + 's, ' +
      'transform .6s ease ' + (i * 0.035) + 's';
  });

  var fadeObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.style.opacity   = '1';
        e.target.style.transform = 'translateY(0)';
        fadeObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  fadeEls.forEach(function (el) { fadeObs.observe(el); });


  /* ────────────────────────────────────────────────────
     4. ACTIVE NAV LINK ON SCROLL
     Highlights whichever section is currently in view.
  ──────────────────────────────────────────────────── */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav-links a');

  var navObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        navLinks.forEach(function (a) {
          a.style.background = '';
          a.style.color      = '';
        });
        var active = document.querySelector('.nav-links a[href="#' + e.target.id + '"]');
        if (active) {
          active.style.background = 'var(--accent)';
          active.style.color      = '#fff';
        }
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(function (s) { navObs.observe(s); });


  /* ────────────────────────────────────────────────────
     5. BACK TO TOP BUTTON
     Appears once the hero scrolls out of view.
     Click smoothly scrolls back to the top.
  ──────────────────────────────────────────────────── */
  var backBtn  = document.getElementById('back-to-top');
  var heroEl   = document.getElementById('hero');

  if (backBtn && heroEl) {
    var bttObs = new IntersectionObserver(function (entries) {
      /* show when hero is NOT intersecting (user scrolled past it) */
      backBtn.classList.toggle('visible', !entries[0].isIntersecting);
    }, { threshold: 0 });

    bttObs.observe(heroEl);

    backBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  /* ────────────────────────────────────────────────────
     6. LEARNING PROGRESS BARS
     Each bar animates its width from 0 to data-progress%
     when it enters the viewport.
  ──────────────────────────────────────────────────── */
  var bars = document.querySelectorAll('.learning-bar');

  if (bars.length) {
    var barObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var pct = e.target.getAttribute('data-progress') || '0';
          e.target.style.width = pct + '%';
          barObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });

    bars.forEach(function (b) { barObs.observe(b); 

  /* ────────────────────────────────────────────────────
     7. CONTACT FORM — Formspree AJAX submission
     Intercepts the native submit, posts to Formspree via
     fetch(), shows success or error message in-page.
     The user never leaves or reloads the page.
  ──────────────────────────────────────────────────── */
  var contactForm  = document.getElementById('contact-form');
  var submitBtn    = document.getElementById('submit-btn');
  var btnText      = submitBtn ? submitBtn.querySelector('.btn-text')    : null;
  var btnLoading   = submitBtn ? submitBtn.querySelector('.btn-loading') : null;
  var successMsg   = document.getElementById('form-success');
  var errorMsg     = document.getElementById('form-error');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault(); /* stop normal form POST */

      /* ── Validate required fields ── */
      var name    = contactForm.querySelector('#f-name').value.trim();
      var email   = contactForm.querySelector('#f-email').value.trim();
      var message = contactForm.querySelector('#f-message').value.trim();

      if (!name || !email || !message) {
        /* Browser native validation handles this via required attr,
           but this is a JS safety net */
        return;
      }

      /* ── Show loading state ── */
      submitBtn.disabled = true;
      if (btnText)    btnText.style.display    = 'none';
      if (btnLoading) btnLoading.style.display = 'inline';
      if (successMsg) successMsg.style.display = 'none';
      if (errorMsg)   errorMsg.style.display   = 'none';

      /* ── Submit to Formspree via fetch ── */
      fetch(contactForm.action, {
        method:  'POST',
        headers: { 'Accept': 'application/json' },
        body:    new FormData(contactForm)
      })
      .then(function (response) {
        if (response.ok) {
          /* SUCCESS */
          contactForm.reset();
          if (successMsg) successMsg.style.display = 'flex';
          if (errorMsg)   errorMsg.style.display   = 'none';
        } else {
          /* SERVER ERROR */
          if (errorMsg)   errorMsg.style.display   = 'block';
          if (successMsg) successMsg.style.display = 'none';
        }
      })
      .catch(function () {
        /* NETWORK ERROR */
        if (errorMsg)   errorMsg.style.display   = 'block';
        if (successMsg) successMsg.style.display = 'none';
      })
      .finally(function () {
        /* Restore button */
        submitBtn.disabled = false;
        if (btnText)    btnText.style.display    = 'inline';
        if (btnLoading) btnLoading.style.display = 'none';
      });
    });
  }

});
  }


}); /* end DOMContentLoaded */