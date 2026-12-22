/* ============================================================
   TRISHOOL BUILDERS — Main JavaScript
   Menu, WhatsApp button and form
   ============================================================ */

(function () {
  'use strict';

  // ---- Constants ----
  const WHATSAPP_URL = 'https://wa.me/9779801130903';
  const WHATSAPP_GREETING_EN = '?text=Hello%2C%20I%20am%20interested%20in%20a%20free%20consultation%20with%20Trishool%20Builders.';
  const WHATSAPP_GREETING_NE = '?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%95%E0%A4%BE%E0%A4%B0%2C%20%E0%A4%AE%20%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%BF%E0%A4%B6%E0%A5%82%E0%A4%B2%20%E0%A4%AC%E0%A4%BF%E0%A4%B2%E0%A5%8D%E0%A4%A1%E0%A4%B0%E0%A5%8D%E0%A4%B8%E0%A4%B8%E0%A4%81%E0%A4%97%20%E0%A4%A8%E0%A4%BF%E0%A4%83%E0%A4%B6%E0%A5%81%E0%A4%B2%E0%A5%8D%E0%A4%95%20%E0%A4%AA%E0%A4%B0%E0%A4%BE%E0%A4%AE%E0%A4%B0%E0%A5%8D%E0%A4%B6%20%E0%A4%B2%E0%A4%BF%E0%A4%A8%20%E0%A4%9A%E0%A4%BE%E0%A4%B9%E0%A4%A8%E0%A5%8D%E0%A4%9B%E0%A5%81%E0%A5%A4';

  // Detect language from URL
  function getLang() {
    const path = window.location.pathname;
    if (path.startsWith('/ne/') || path.startsWith('/ne')) return 'ne';
    return 'en';
  }

  const LANG = getLang();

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

  // ---- Contact Form ----
  function initForm() {
    const form = document.getElementById('consultation-form');
    if (!form) return;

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
      const words = document.documentElement.lang === 'ne'
        ? { hello: 'नमस्ते त्रिशूल बिल्डर्स, मलाई निःशुल्क परामर्श चाहिएको छ।', name: 'नाम', phone: 'फोन', location: 'स्थान', service: 'सेवा', message: 'विवरण' }
        : { hello: 'Hello Trishool Builders, I would like to request a free consultation.', name: 'Name', phone: 'Phone', location: 'Location', service: 'Service', message: 'Details' };
      let message = words.hello + "\n\n";
      for (const field of ['name', 'phone', 'location', 'service', 'message']) {
        if (formData.get(field)) message += words[field] + ": " + formData.get(field) + "\n";
      }
      
      const encodedMessage = encodeURIComponent(message);
      window.open('https://wa.me/9779801130903?text=' + encodedMessage, '_blank');
      
      if (pendingEl) {
        pendingEl.classList.add('is-visible');
        pendingEl.innerHTML = document.documentElement.lang === 'ne'
          ? '<strong>तपाईंको सन्देश ह्वाट्सएपमा तयार छ।</strong><br>हामीसम्म पुग्न ह्वाट्सएपमा <strong>Send</strong> थिच्नुहोस्।'
          : '<strong>Your message is ready in WhatsApp.</strong><br>Press <strong>Send</strong> in WhatsApp to reach us.';
        pendingEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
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

  // ---- Initialize all ----
  function init() {
    initMobileNav();
    initForm();
    initWhatsAppFloat();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
