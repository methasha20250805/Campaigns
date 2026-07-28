/* =========================================================
   Navigation: mobile toggle + causes dropdown
   ========================================================= */
(function () {
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  document.querySelectorAll('.has-dropdown').forEach((wrapper) => {
    const toggle = wrapper.querySelector('.dropdown-toggle');
    const menu = wrapper.querySelector('.dropdown-menu');
    if (!toggle || !menu) return;

    const close = () => {
      wrapper.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    };
    const open = () => {
      wrapper.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
    };

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      wrapper.classList.contains('open') ? close() : open();
    });

    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) close();
    });

    wrapper.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { close(); toggle.focus(); }
    });

    // Clicking a category link inside the dropdown also drives the
    // homepage campaign filter when present.
    menu.querySelectorAll('a[data-category]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const category = link.getAttribute('data-category');
        const pill = document.querySelector(
          `.filter-pill[data-category="${category}"]`
        );
        if (pill && document.getElementById('campaign-grid')) {
          e.preventDefault();
          pill.click();
          close();
          document.getElementById('campaigns')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  });
})();

/* =========================================================
   Hero river gauge — animates fill level to reflect overall
   campaign progress once campaign data has loaded.
   Listens for a custom event dispatched by campaigns.js.
   ========================================================= */
(function () {
  const fillRect = document.getElementById('gauge-fill');
  const label = document.getElementById('gauge-label');
  if (!fillRect) return;

  const GAUGE_TOP = 18;
  const GAUGE_BOTTOM = 210;
  const GAUGE_HEIGHT = GAUGE_BOTTOM - GAUGE_TOP;

  function setLevel(percent) {
    const clamped = Math.max(4, Math.min(100, percent));
    const height = (clamped / 100) * GAUGE_HEIGHT;
    fillRect.setAttribute('y', GAUGE_BOTTOM - height);
    fillRect.setAttribute('height', height);
    if (label) label.textContent = Math.round(clamped) + '% funded across all campaigns';
  }

  setLevel(28); // sensible default before data arrives

  window.addEventListener('campaigns:loaded', (e) => {
    const { raised, goal } = e.detail || {};
    if (goal > 0) setLevel((raised / goal) * 100);
  });
})();
