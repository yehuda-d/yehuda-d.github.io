(function () {
  'use strict';

  // ===== Settings =====
  var WA_NUMBER = '972506731792';
  // Optional: paste a Formspree endpoint here (for example https://formspree.io/f/xxxxxx)
  // to receive form submissions by email. Leave it empty and the form sends the details over WhatsApp.
  var FORM_ENDPOINT = '';

  function waLink(text) {
    return 'https://wa.me/' + WA_NUMBER + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  // ===== WhatsApp links with a prefilled message =====
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = waLink(a.getAttribute('data-wa'));
  });

  // ===== Today's date in the masthead =====
  var today = document.querySelector('[data-today]');
  if (today) {
    try {
      today.textContent = new Date().toLocaleDateString('he-IL', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      });
    } catch (e) { /* keep the fallback text */ }
  }

  // ===== Show the name in the sticky strip once the masthead scrolls away =====
  var header = document.querySelector('.site-header');
  var mastTitle = document.querySelector('.mast-title');
  var onScroll = function () {
    var limit = mastTitle ? mastTitle.offsetTop + mastTitle.offsetHeight - header.offsetHeight : 8;
    header.classList.toggle('scrolled', window.scrollY > limit);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ===== Scroll reveal animations =====
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ===== Year in footer =====
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ===== Contact form =====
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = form.querySelector('.form-status');

  function setError(input, msg) {
    var field = input.closest('.field');
    field.classList.toggle('invalid', !!msg);
    field.querySelector('.field-error').textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function normalizePhone(value) {
    var digits = value.replace(/\D/g, '');
    if (digits.indexOf('972') === 0) digits = '0' + digits.slice(3);
    return digits;
  }

  function isValidPhone(value) {
    // Israeli mobile (05X + 7 digits) or landline (0X + 7 digits)
    return /^0(5\d{8}|[2-9]\d{7})$/.test(normalizePhone(value));
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';
    status.className = 'form-status';

    var name = form.elements.name;
    var phone = form.elements.phone;
    var ok = true;

    if (name.value.trim().length < 2) { setError(name, 'נא למלא שם'); ok = false; }
    else setError(name, '');

    if (!isValidPhone(phone.value)) { setError(phone, 'נא למלא מספר טלפון תקין'); ok = false; }
    else setError(phone, '');

    if (!ok) {
      form.querySelector('.invalid input').focus();
      return;
    }
    if (form.elements._gotcha.value) return; // bot

    var message = 'היי יהודה, השארתי פרטים באתר:\nשם: ' + name.value.trim() +
                  '\nטלפון: ' + phone.value.trim() + '\nאשמח שתחזור אליי לגבי בניית אתר.';

    if (FORM_ENDPOINT) {
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      }).then(function (res) {
        if (!res.ok) throw new Error('bad status');
        form.reset();
        status.textContent = 'תודה! הפרטים התקבלו, אחזור אליך בהקדם.';
        status.classList.add('ok');
      }).catch(function () {
        status.innerHTML = 'משהו השתבש. אפשר לשלוח לי <a href="' + waLink(message) + '" target="_blank" rel="noopener">הודעה בוואטסאפ</a>.';
        status.classList.add('err');
      }).finally(function () { btn.disabled = false; });
      return;
    }

    // No endpoint set: send the details over WhatsApp
    window.open(waLink(message), '_blank', 'noopener');
    status.innerHTML = 'פותח את וואטסאפ… אם לא נפתח, <a href="' + waLink(message) + '" target="_blank" rel="noopener">לחץ כאן</a>.';
    status.classList.add('ok');
  });
})();
