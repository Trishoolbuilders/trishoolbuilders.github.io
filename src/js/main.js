/* ============================================================
   TRISHOOL BUILDERS — Main JavaScript
   Navigation, language switch, scroll animations, FAQ, form
   ============================================================ */

(function () {
  'use strict';

  // ---- Constants ----
  const WHATSAPP_URL = 'https://wa.me/9779801130903';
  const PHONE_URL = 'tel:+9779801130903';
  const WHATSAPP_GREETING_EN = '?text=Hello%2C%20I%20am%20interested%20in%20a%20free%20consultation%20with%20Trishool%20Builders.';
  const WHATSAPP_GREETING_NE = '?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20%E0%A4%AE%20%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%BF%E0%A4%B6%E0%A5%82%E0%A4%B2%20%E0%A4%AC%E0%A4%BF%E0%A4%B2%E0%A5%8D%E0%A4%A1%E0%A4%B0%E0%A5%8D%E0%A4%B8%E0%A4%B8%E0%A4%81%E0%A4%97%20%E0%A4%A8%E0%A4%BF%E0%A4%83%E0%A4%B6%E0%A5%81%E0%A4%B2%E0%A5%8D%E0%A4%95%20%E0%A4%AA%E0%A4%B0%E0%A4%BE%E0%A4%AE%E0%A4%B0%E0%A5%8D%E0%A4%B6%20%E0%A4%B2%E0%A4%BF%E0%A4%A8%20%E0%A4%9A%E0%A4%BE%E0%A4%B9%E0%A4%A8%E0%A5%8D%E0%A4%9B%E0%A5%81%E0%A5%A4';

  // Detect language from URL
  function getLang() {
    const path = window.location.pathname;
    if (path.startsWith('/ne/') || path.startsWith('/ne')) return 'ne';
    return 'en';
  }

  const LANG = getLang();

  // ---- Route Mapping (EN ↔ NE) ----
  const ROUTE_MAP = {
    '/en/': '/ne/',
    '/en/about/': '/ne/about/',
    '/en/services/': '/ne/services/',
    '/en/services/construction/': '/ne/services/construction/',
    '/en/services/design-and-planning/': '/ne/services/design-and-planning/',
    '/en/services/renovation-and-interiors/': '/ne/services/renovation-and-interiors/',
    '/en/services/supervision-and-project-management/': '/ne/services/supervision-and-project-management/',
    '/en/services/repair-and-maintenance/': '/ne/services/repair-and-maintenance/',
    '/en/projects/': '/ne/projects/',
    '/en/projects/step-by-step-hakimchowk/': '/ne/projects/step-by-step-hakimchowk/',
    '/en/our-approach/': '/ne/our-approach/',
    '/en/building-from-abroad/': '/ne/building-from-abroad/',
    '/en/contact/': '/ne/contact/',
  };

  function getAlternateLangUrl() {
    let path = window.location.pathname;
    // Normalize: ensure trailing slash
    if (!path.endsWith('/')) path += '/';

    if (LANG === 'en') {
      return ROUTE_MAP[path] || '/ne/';
    } else {
      // Reverse lookup
      for (const [en, ne] of Object.entries(ROUTE_MAP)) {
        if (ne === path) return en;
      }
      return '/en/';
    }
  }

  // ---- Header Scroll ----
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    let ticking = false;
    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(function () {
          // turn solid before hero text (starts 104px down) can reach the 80px header
          if (window.scrollY > 10) {
            header.classList.add('site-header--scrolled');
          } else {
            header.classList.remove('site-header--scrolled');
          }
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---- Mobile Navigation ----
  function initMobileNav() {
    const toggle = document.getElementById('mobile-toggle');
    const nav = document.getElementById('mobile-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        toggle.focus();
      }
    });
  }

  // ---- Language Switch ----
  function initLangSwitch() {
    const switches = document.querySelectorAll('.lang-switch a');
    const altUrl = getAlternateLangUrl();

    switches.forEach(function (link) {
      const linkLang = link.getAttribute('data-lang');
      if (linkLang === LANG) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'true');
      } else {
        link.href = altUrl;
        link.classList.remove('active');
      }
    });
  }

  // ---- Scroll Reveal Animations ----
  function initReveal() {
    // Respect reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('.reveal').forEach(function (el) {
      observer.observe(el);
    });
  }

  // ---- FAQ Accordion ----
  function initFaq() {
    document.querySelectorAll('.faq-question').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const item = btn.closest('.faq-item');
        const isOpen = item.classList.contains('is-open');

        // Close all others in same list
        item.parentElement.querySelectorAll('.faq-item').forEach(function (other) {
          other.classList.remove('is-open');
          other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // ---- Contact Form ----
  function initForm() {
    const form = document.getElementById('consultation-form');
    if (!form) return;

    const successEl = form.querySelector('.form-success');
    const pendingEl = form.querySelector('.form-pending');

    // Simple spam check — honeypot
    const honeypot = form.querySelector('[name="website"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Honeypot check
      if (honeypot && honeypot.value) return;

      // Consent check
      const consent = form.querySelector('[name="consent"]');
      if (consent && !consent.checked) {
        const consentGroup = consent.closest('.form-consent');
        if (consentGroup) {
          consentGroup.style.outline = '2px solid var(--error)';
          consentGroup.style.outlineOffset = '4px';
          setTimeout(function() {
            consentGroup.style.outline = '';
            consentGroup.style.outlineOffset = '';
          }, 3000);
        }
        return;
      }

      // Validate required fields
      let isValid = true;
      form.querySelectorAll('[required]').forEach(function (field) {
        const group = field.closest('.form-group');
        if (!field.value.trim()) {
          isValid = false;
          if (group) group.classList.add('has-error');
        } else {
          if (group) group.classList.remove('has-error');
        }
      });

      if (!isValid) return;

      const formData = new FormData(form);
      let message = "Hello Trishool Builders, I would like to request a free consultation.\n\n";
      message += "Name: " + formData.get('name') + "\n";
      message += "Phone: " + formData.get('phone') + "\n";
      if (formData.get('location')) message += "Location: " + formData.get('location') + "\n";
      if (formData.get('service')) message += "Service: " + formData.get('service') + "\n";
      if (formData.get('message')) message += "Details: " + formData.get('message') + "\n";
      
      const encodedMessage = encodeURIComponent(message);
      window.open('https://wa.me/9779801130903?text=' + encodedMessage, '_blank');
      
      if (pendingEl) {
        pendingEl.classList.add('is-visible');
        pendingEl.innerHTML = document.documentElement.lang === 'ne'
          ? '<strong>तपाईंको सन्देश ह्वाट्सएपमा तयार छ।</strong><br>हामीसम्म पुग्न ह्वाट्सएपमा <strong>Send</strong> थिच्नुहोस्।'
          : '<strong>Your message is ready in WhatsApp.</strong><br>Press <strong>Send</strong> in WhatsApp to reach us.';
        pendingEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (successEl) successEl.classList.remove('is-visible');
    });

    // Real-time validation
    form.querySelectorAll('[required]').forEach(function (field) {
      field.addEventListener('blur', function () {
        const group = field.closest('.form-group');
        if (!field.value.trim()) {
          if (group) group.classList.add('has-error');
        } else {
          if (group) group.classList.remove('has-error');
        }
      });
      field.addEventListener('input', function () {
        const group = field.closest('.form-group');
        if (field.value.trim()) {
          if (group) group.classList.remove('has-error');
        }
      });
    });
  }

  // ---- WhatsApp Float ----
  function initWhatsAppFloat() {
    const float = document.querySelector('.whatsapp-float');
    if (!float) return;

    const greeting = LANG === 'ne' ? WHATSAPP_GREETING_NE : WHATSAPP_GREETING_EN;
    float.href = WHATSAPP_URL + greeting;
  }

  // ---- Smooth scroll for anchor links ----
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          target.focus({ preventScroll: true });
        }
      });
    });
  }

  // ---- Active nav highlighting ----
  function initActiveNav() {
    const path = window.location.pathname;
    document.querySelectorAll('.nav-link').forEach(function (link) {
      const href = link.getAttribute('href');
      if (href && path.startsWith(href) && href !== '/' + LANG + '/') {
        link.classList.add('nav-link--active');
      }
    });
  }

  // ---- Initialize all ----
  function init() {
    initHeader();
    initMobileNav();
    initLangSwitch();
    initReveal();
    initFaq();
    initForm();
    initWhatsAppFloat();
    initSmoothScroll();
    initActiveNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
