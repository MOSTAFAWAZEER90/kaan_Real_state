/* KAAN — Landing page interactions */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  /* ---------- Navbar ---------- */
  const nav = $('#nav');
  const toggle = $('#navToggle');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'فتح القائمة');
  };
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  });
  $$('#navLinks a').forEach((a) => a.addEventListener('click', closeMenu));

  // الرابط النشط أثناء التمرير
  const links = $$('.nav__links a[href^="#"]:not(.btn)');
  const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => spy.observe(s));

  /* ---------- ظهور هادي للعناصر ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  /* ---------- زر "استفسر" في كروت الوحدات يختار النوع في الفورم ---------- */
  const unitSelect = $('#unitSelect');
  $$('[data-unit]').forEach((a) => a.addEventListener('click', () => {
    unitSelect.value = a.dataset.unit;
  }));

  /* ---------- حاسبة التقسيط ---------- */
  const price = $('#price'), down = $('#down'), years = $('#years');
  const setFill = (input) => {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty('--p', p + '%');
  };
  const yearsLabel = (y) => (y === 1 ? 'سنة واحدة' : y === 2 ? 'سنتان' : y <= 10 ? `${y} سنوات` : `${y} سنة`);
  const calc = () => {
    const P = +price.value, d = +down.value, y = +years.value;
    const downVal = P * d / 100;
    const rest = P - downVal;
    $('#priceOut').textContent = fmt(P) + ' ج.م';
    $('#downOut').textContent = d + '%';
    $('#yearsOut').textContent = yearsLabel(y);
    $('#monthly').textContent = fmt(rest / (y * 12));
    $('#downVal').textContent = fmt(downVal) + ' ج.م';
    $('#restVal').textContent = fmt(rest) + ' ج.م';
    [price, down, years].forEach(setFill);
  };
  [price, down, years].forEach((i) => i.addEventListener('input', calc));
  calc();

  /* ---------- فورم التواصل → واتساب ---------- */
  // ملحوظة: الفورم بيفتح واتساب برسالة جاهزة (مفيش سيرفر). ممكن بعدين نربطه بـ Formspree أو Google Sheets.
  const WHATSAPP = '201064559606';
  const form = $('#leadForm');
  const msg = $('#formMsg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = (data.get('name') || '').trim();
    const phone = (data.get('phone') || '').replace(/[\s-]/g, '');
    const nameOk = name.length >= 2;
    const phoneOk = /^(\+?20|0)?1[0125]\d{8}$/.test(phone);
    form.elements.name.closest('.form__field').classList.toggle('is-invalid', !nameOk);
    form.elements.phone.closest('.form__field').classList.toggle('is-invalid', !phoneOk);

    msg.className = 'form__msg';
    if (!nameOk || !phoneOk) {
      msg.textContent = 'من فضلك اكتب الاسم ورقم موبايل صحيح.';
      msg.classList.add('is-err');
      return;
    }
    const unit = data.get('unit') || 'غير محدد';
    const text = `مرحبًا كان للتطوير والتسويق العقاري\nالاسم: ${name}\nالموبايل: ${phone}\nمهتم بـ: ${unit}`;
    msg.textContent = 'شكرًا لك! سيتم تحويلك إلى واتساب لإرسال طلبك.';
    msg.classList.add('is-ok');
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    form.reset();
  });

  /* ---------- السنة ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
