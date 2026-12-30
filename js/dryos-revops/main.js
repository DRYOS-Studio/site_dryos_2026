(() => {
  'use strict';

  // Mobile menu drawer
  const toggle = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (toggle && drawer) {
    const closeDrawer = () => {
      drawer.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    const openDrawer = () => {
      drawer.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      if (expanded) closeDrawer();
      else openDrawer();
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) {
        closeDrawer();
        toggle.focus();
      }
    });
  }

  // Accessible FAQ accordion
  document.querySelectorAll('[data-faq-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isOpen));
      panel.hidden = isOpen;
      const icon = btn.querySelector('.faq-icon');
      if (icon) icon.textContent = isOpen ? '+' : '−';
    });
  });

  // Prevent scroll-to-top jump on prototype placeholder links (e.g., data-href="/operacao")
  document.querySelectorAll('a[data-href]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (a.getAttribute('href') === '#') {
        e.preventDefault();
      }
    });
  });

  // Mobile sticky WhatsApp bar (/clinicas): show ONLY when no in-page WA CTA is visible
  const sticky = document.querySelector('[data-wa-sticky]');
  const ctas = Array.from(document.querySelectorAll('[data-wa-cta]'));
  if (sticky && ctas.length > 0 && 'IntersectionObserver' in window) {
    const visibleSet = new Set();
    const updateSticky = () => {
      const shouldShow = visibleSet.size === 0 && window.scrollY > 120;
      sticky.classList.toggle('is-visible', shouldShow);
      sticky.setAttribute('aria-hidden', String(!shouldShow));
    };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleSet.add(entry.target);
          else visibleSet.delete(entry.target);
        });
        updateSticky();
      },
      { threshold: 0.05 }
    );
    ctas.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', updateSticky, { passive: true });
    updateSticky();
  }
})();
