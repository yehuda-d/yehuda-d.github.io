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

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Hero: the site that builds itself =====
  var builder = document.getElementById('builder');
  var builderWrap = builder && builder.parentElement;
  var STEPS = [
    ['is-s1', 500],   // address types itself, nav wireframe
    ['is-s2', 1100],  // hero wireframe
    ['is-s3', 1700],  // cards wireframe
    ['is-s4', 2700],  // paint
    ['is-s5', 4100],  // cursor moves to the button
    ['is-s6', 5200],  // click
    ['is-s7', 5600]   // new lead!
  ];
  var LOOP_MS = 9500;
  var timers = [];

  function setStep(cls) {
    builder.classList.add(cls);
    if (builderWrap) builderWrap.classList.add(cls);
  }
  function clearSteps() {
    STEPS.forEach(function (s) {
      builder.classList.remove(s[0]);
      if (builderWrap) builderWrap.classList.remove(s[0]);
    });
  }
  function runBuild() {
    timers.forEach(clearTimeout);
    timers = [];
    STEPS.forEach(function (s) {
      timers.push(setTimeout(function () { setStep(s[0]); }, s[1]));
    });
    timers.push(setTimeout(function () {
      builder.classList.add('is-fading');
      timers.push(setTimeout(function () {
        builder.classList.add('no-anim');
        if (builderWrap) builderWrap.classList.add('no-anim');
        clearSteps();
        void builder.offsetWidth; // apply the reset without transitions
        builder.classList.remove('no-anim');
        if (builderWrap) builderWrap.classList.remove('no-anim');
        builder.classList.remove('is-fading');
        runBuild();
      }, 400));
    }, LOOP_MS));
  }
  if (builder) {
    if (reduceMotion) STEPS.forEach(function (s) { setStep(s[0]); });
    else runBuild();
  }

  // ===== Header shadow + process line on scroll =====
  var header = document.querySelector('.site-header');
  var steps = document.getElementById('steps');
  var stepItems = steps ? steps.querySelectorAll('.step') : [];

  function updateSteps() {
    if (!steps) return;
    var rect = steps.getBoundingClientRect();
    var p = (window.innerHeight * 0.65 - rect.top) / rect.height;
    p = Math.max(0, Math.min(1, p));
    if (reduceMotion) p = rect.top < window.innerHeight ? 1 : 0;
    steps.style.setProperty('--p', p.toFixed(3));
    stepItems.forEach(function (li, i) {
      var at = stepItems.length > 1 ? i / (stepItems.length - 1) : 0;
      li.classList.toggle('done', p > 0.02 && p >= at - 0.02);
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
      updateSteps();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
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

  // ===== Wake sleeping portfolio servers =====
  // Free hosts (like Render) put a site to sleep when idle. Once the portfolio
  // comes into view, send it one quiet request so it is awake by the time
  // the visitor clicks.
  var sleepers = document.querySelectorAll('[data-wake]');
  // The response is not needed: the request alone wakes the server. If the other
  // site sends a same-origin resource policy, the browser logs a blocked-response
  // line in the console; that is expected and harmless.
  if (sleepers.length && 'IntersectionObserver' in window && window.fetch) {
    var wakeIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        fetch(entry.target.getAttribute('data-wake'), { mode: 'no-cors', cache: 'no-store' }).catch(function () {});
        wakeIo.unobserve(entry.target);
      });
    }, { rootMargin: '600px 0px' });
    sleepers.forEach(function (el) { wakeIo.observe(el); });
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
