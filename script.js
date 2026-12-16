/* Babylon Archive — language, theme, animations, gallery, quiz, form */
(function () {
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lang() { return root.lang === 'ar' ? 'ar' : 'en'; }

  /* ---------- Theme ---------- */
  var themeBtn = $('#themeBtn');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    if (themeBtn) themeBtn.textContent = t === 'dark' ? '☀️' : '🌙';
    set('theme', t);
  }
  setTheme(root.getAttribute('data-theme') || 'light');
  if (themeBtn) themeBtn.onclick = function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };

  /* ---------- Language (EN / AR + RTL) ---------- */
  var langBtn = $('#langBtn');
  function setLang(l) {
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    if (langBtn) langBtn.textContent = l === 'ar' ? 'EN' : 'عربي';
    $$('[data-ph-en]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('[data-label-en]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-label-' + l)); });
    var t = document.body.getAttribute('data-title-' + l); if (t) document.title = t;
    set('lang', l);
    if (window.renderQuiz) window.renderQuiz();
    updateCaption();
  }
  if (langBtn) langBtn.onclick = function () { setLang(lang() === 'ar' ? 'en' : 'ar'); };

  /* ---------- Header, progress, back-to-top, mobile menu ---------- */
  var header = $('.site-header'), prog = $('#progress'), toTop = $('#toTop');
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', y > 30);
    if (prog) prog.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (toTop) toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (toTop) toTop.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
  var burger = $('#burger'), menu = $('.menu');
  if (burger) {
    burger.onclick = function () {
      var o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
      burger.textContent = o ? '✕' : '☰';
    };
    $$('.menu a').forEach(function (a) { a.addEventListener('click', function () {
      menu.classList.remove('open'); burger.textContent = '☰'; burger.setAttribute('aria-expanded', false);
    }); });
  }

  /* ---------- Scroll reveal + counters ---------- */
  function count(el) {
    var end = +el.getAttribute('data-count'), plus = el.getAttribute('data-plus') || '', t0 = null;
    function step(t) {
      if (!t0) t0 = t; var p = Math.min((t - t0) / 1500, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e).toLocaleString('en-US') + (p === 1 ? plus : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        $$('[data-count]', e.target).forEach(count);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
    $$('[data-count]').forEach(function (el) { el.textContent = (+el.getAttribute('data-count')).toLocaleString('en-US') + (el.getAttribute('data-plus') || ''); });
  }

  /* ---------- Discover: expand / collapse ---------- */
  $$('.toggle').forEach(function (b) {
    b.onclick = function () {
      var box = document.getElementById(b.getAttribute('aria-controls'));
      var open = box.classList.toggle('open'); b.setAttribute('aria-expanded', open);
      $$('.en,.ar', b).forEach(function (s) {
        s.textContent = s.classList.contains('en') ? (open ? 'Show less' : 'Learn more') : (open ? 'إخفاء' : 'اعرف المزيد');
      });
    };
  });

  /* ---------- Gallery lightbox ---------- */
  var items = $$('.g-item'), lb = $('#lightbox'), cur = 0, sx = 0;
  function updateCaption() {
    if (lb && items[cur]) $('#lbCap').textContent = items[cur].getAttribute('data-cap-' + lang());
  }
  function show(i) {
    cur = (i + items.length) % items.length;
    var img = $('img', items[cur]);
    $('#lbImg').src = img.currentSrc || img.src; $('#lbImg').alt = img.alt; updateCaption();
  }
  function openLb(i) { show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; $('#lbClose').focus(); }
  function closeLb() { lb.classList.remove('open'); document.body.style.overflow = ''; items[cur].focus(); }
  if (lb) {
    items.forEach(function (it, i) { it.onclick = function () { openLb(i); }; });
    $('#lbClose').onclick = closeLb;
    $('#lbPrev').onclick = function () { show(cur - 1); };
    $('#lbNext').onclick = function () { show(cur + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1));
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') show(cur + (root.dir === 'rtl' ? -1 : 1));
      if (e.key === 'ArrowLeft') show(cur + (root.dir === 'rtl' ? 1 : -1));
    });
  }

  /* ---------- Quiz ---------- */
  var quizBox = $('#quizBox');
  if (quizBox) {
    var Q = [
      { q: ['Where was ancient Babylon located?', 'أين كانت تقع بابل القديمة؟'], a: 1,
        o: [['Egypt', 'مصر'], ['Mesopotamia', 'بلاد الرافدين'], ['Greece', 'اليونان']] },
      { q: ['What is the famous blue gate of Babylon called?', 'ما اسم بوابة بابل الزرقاء الشهيرة؟'], a: 0,
        o: [['Ishtar Gate', 'بوابة عشتار'], ['Lion Gate', 'بوابة الأسد'], ['Royal Gate', 'البوابة الملكية']] },
      { q: ['Which writing system was used in ancient Mesopotamia?', 'أي نظام كتابة استُخدم في بلاد الرافدين القديمة؟'], a: 1,
        o: [['Latin', 'اللاتينية'], ['Cuneiform', 'المسمارية'], ['Greek', 'اليونانية']] },
      { q: ['Which river flowed beside ancient Babylon?', 'أي نهر كان يجري بجانب بابل القديمة؟'], a: 0,
        o: [['Euphrates', 'الفرات'], ['Nile', 'النيل'], ['Amazon', 'الأمازون']] },
      { q: ['Which king is famous for his code of laws?', 'أي ملك اشتهر بمدوّنته القانونية؟'], a: 2,
        o: [['Cyrus II', 'كورش الثاني'], ['Ramesses II', 'رمسيس الثاني'], ['Hammurabi', 'حمورابي']] },
      { q: ['In which year was Babylon listed as a UNESCO World Heritage Site?', 'في أي عام أُدرجت بابل على قائمة التراث العالمي لليونسكو؟'], a: 1,
        o: [['1985', '1985'], ['2019', '2019'], ['2005', '2005']] }
    ];
    var checked = false;
    window.renderQuiz = function () {
      var l = lang() === 'ar' ? 1 : 0, saved = {};
      $$('input:checked', quizBox).forEach(function (i) { saved[i.name] = i.value; });
      quizBox.innerHTML = '';
      Q.forEach(function (it, n) {
        var d = document.createElement('div'); d.className = 'q';
        var h = '<h3>' + (n + 1) + '. ' + it.q[l] + '</h3>';
        it.o.forEach(function (o, k) {
          h += '<label class="opt" data-k="' + k + '"><input type="radio" name="q' + n + '" value="' + k + '"' +
            (saved['q' + n] == k ? ' checked' : '') + (checked ? ' disabled' : '') + '> <span>' + o[l] + '</span></label>';
        });
        d.innerHTML = h; quizBox.appendChild(d);
        if (checked) $$('.opt', d).forEach(function (lab) {
          var k = +lab.getAttribute('data-k');
          if (k === it.a) lab.classList.add('right');
          else if (saved['q' + n] == k) lab.classList.add('wrong');
        });
      });
      $$('input', quizBox).forEach(function (i) { i.onchange = progress; });
      progress();
      if (checked) showScore();
    };
    function answered() { return $$('input:checked', quizBox).length; }
    function progress() { $('#quizBar').style.width = (answered() / Q.length * 100) + '%'; }
    function score() { var s = 0; Q.forEach(function (it, n) { var c = $('input[name=q' + n + ']:checked', quizBox); if (c && +c.value === it.a) s++; }); return s; }
    function showScore() {
      var s = score(), l = lang() === 'ar' ? 1 : 0, r = $('#quizResult');
      var msg = s === Q.length ? ['Perfect! A true Babylonian scholar 🏆', 'ممتاز! أنت عالِم بابلي حقيقي 🏆']
        : s >= 4 ? ['Great job! Almost perfect 👏', 'أحسنت! قريب جداً من العلامة الكاملة 👏']
        : s >= 2 ? ['Good start — explore the site and try again 📜', 'بداية جيدة — تصفّح الموقع وجرّب مرة أخرى 📜']
        : ['Keep exploring Babylon and try again 🏺', 'واصل استكشاف بابل وحاول مجدداً 🏺'];
      r.textContent = (l ? 'نتيجتك: ' + s + ' / ' + Q.length : 'Your score: ' + s + ' / ' + Q.length) + ' — ' + msg[l];
    }
    $('#quizCheck').onclick = function () {
      var r = $('#quizResult');
      if (answered() < Q.length) { r.textContent = lang() === 'ar' ? 'يرجى الإجابة عن جميع الأسئلة.' : 'Please answer all questions.'; return; }
      checked = true; window.renderQuiz();
    };
    $('#quizReset').onclick = function () { checked = false; $('#quizResult').textContent = ''; quizBox.innerHTML = ''; window.renderQuiz(); };
  }

  /* ---------- Contact form ---------- */
  var form = $('#contactForm');
  if (form) {
    var L = {
      req: ['This field is required.', 'هذا الحقل مطلوب.'],
      mail: ['Please enter a valid email.', 'يرجى إدخال بريد إلكتروني صحيح.'],
      ok: ['Thank you! Your message has been received.', 'شكراً لك! تم استلام رسالتك.'],
      fail: ['Please fix the highlighted fields.', 'يرجى تصحيح الحقول المحددة.']
    };
    form.setAttribute('novalidate', '');
    form.onsubmit = function (e) {
      e.preventDefault(); var l = lang() === 'ar' ? 1 : 0, bad = 0, msg = $('#formMessage');
      $$('[data-req]', form).forEach(function (f) {
        var v = f.value.trim(), err = f.parentNode.querySelector('.err'), m = '';
        if (!v) m = L.req[l];
        else if (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) m = L.mail[l];
        f.classList.toggle('bad', !!m); err.textContent = m; if (m) bad++;
      });
      msg.className = bad ? 'fail' : 'ok'; msg.textContent = bad ? L.fail[l] : L.ok[l];
      if (!bad) form.reset();
    };
  }

  setLang(get('lang') === 'ar' ? 'ar' : 'en');
})();
