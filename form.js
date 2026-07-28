/* =========================================================
   Donate / Volunteer form
   - toggles between "Donate" and "Volunteer" modes
   - custom amount pills
   - accessible inline validation (no page reload)
   ========================================================= */
(function () {
  const form = document.getElementById('support-form');
  if (!form) return;

  const modeButtons = document.querySelectorAll('.form-toggle button');
  const donateFields = document.getElementById('donate-fields');
  const volunteerFields = document.getElementById('volunteer-fields');
  const submitBtn = document.getElementById('form-submit');
  const successPanel = document.getElementById('form-success');
  const amountPills = document.querySelectorAll('.amount-pill');
  const customAmountInput = document.getElementById('custom-amount');

  let mode = 'donate';

  // Pre-select a campaign from the query string, if arriving from a card.
  const params = new URLSearchParams(window.location.search);
  const campaignField = document.getElementById('campaign');
  if (campaignField && params.get('campaign')) {
    const opt = campaignField.querySelector(`option[value="${params.get('campaign')}"]`);
    if (opt) opt.selected = true;
  }

  function setMode(next) {
    mode = next;
    modeButtons.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode)));
    const isDonate = mode === 'donate';
    donateFields.hidden = !isDonate;
    volunteerFields.hidden = isDonate;
    donateFields.querySelectorAll('[data-required]').forEach((el) => el.required = isDonate);
    volunteerFields.querySelectorAll('[data-required]').forEach((el) => el.required = !isDonate);
    submitBtn.textContent = isDonate ? 'Donate now' : 'Sign up to volunteer';
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  amountPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      amountPills.forEach((p) => p.setAttribute('aria-pressed', 'false'));
      pill.setAttribute('aria-pressed', 'true');
      customAmountInput.value = pill.dataset.amount;
      clearFieldError(customAmountInput);
    });
  });

  if (customAmountInput) {
    customAmountInput.addEventListener('input', () => {
      amountPills.forEach((p) => p.setAttribute('aria-pressed', 'false'));
    });
  }

  /* ---------------- validation ---------------- */

  const validators = {
    name: (v) => v.trim().length >= 2 || 'Enter your full name.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Enter a valid email address.',
    phone: (v) => v.trim() === '' || /^[\d\s()+-]{7,}$/.test(v.trim()) || 'Enter a valid phone number, or leave this blank.',
    'custom-amount': (v) => {
      if (mode !== 'donate') return true;
      const n = Number(v);
      return (v.trim() !== '' && n >= 5) || 'Choose or enter an amount of at least $5.';
    },
    interest: (v) => {
      if (mode !== 'volunteer') return true;
      return v !== '' || 'Let us know which cause interests you.';
    },
    availability: (v) => {
      if (mode !== 'volunteer') return true;
      return v.trim().length > 0 || 'Tell us a bit about your availability.';
    },
    agree: (checked) => checked || 'Please confirm before submitting.',
  };

  function fieldWrap(el) {
    return el.closest('.field');
  }

  function showFieldError(el, message) {
    const wrap = fieldWrap(el);
    if (!wrap) return;
    wrap.classList.add('has-error');
    const msg = wrap.querySelector('.error-msg');
    if (msg) msg.textContent = message;
    el.setAttribute('aria-invalid', 'true');
  }

  function clearFieldError(el) {
    const wrap = fieldWrap(el);
    if (!wrap) return;
    wrap.classList.remove('has-error');
    el.removeAttribute('aria-invalid');
  }

  function validateField(el) {
    const rule = validators[el.id];
    if (!rule) return true;
    const value = el.type === 'checkbox' ? el.checked : el.value;
    // skip validation for fields hidden by the current mode
    if (fieldWrap(el)?.closest('[hidden]')) {
      clearFieldError(el);
      return true;
    }
    const result = rule(value);
    if (result === true) {
      clearFieldError(el);
      return true;
    }
    showFieldError(el, result);
    return false;
  }

  form.querySelectorAll('input, select, textarea').forEach((el) => {
    el.addEventListener('blur', () => validateField(el));
    el.addEventListener('input', () => {
      if (fieldWrap(el)?.classList.contains('has-error')) validateField(el);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fieldsToCheck = Array.from(form.querySelectorAll('input, select, textarea'))
      .filter((el) => validators[el.id]);

    let allValid = true;
    let firstInvalid = null;
    fieldsToCheck.forEach((el) => {
      const ok = validateField(el);
      if (!ok && !firstInvalid) firstInvalid = el;
      allValid = allValid && ok;
    });

    if (!allValid) {
      firstInvalid?.focus();
      return;
    }

    // Simulate a successful submission (no backend in this demo build).
    form.hidden = true;
    successPanel.classList.add('visible');
    successPanel.querySelector('.success-heading').textContent =
      mode === 'donate' ? 'Thank you for your gift.' : "You're on the list.";
    successPanel.focus();
  });

  setMode('donate');
})();
