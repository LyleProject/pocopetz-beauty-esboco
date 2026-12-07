/* Pocopetz Beauty · interações */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Entrada do hero ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { doc.classList.add('is-loaded'); });
  });
  setTimeout(function () { doc.classList.add('is-loaded'); }, 600);

  /* ---------- WhatsApp: todos os botões de agendar ---------- */
  var WA = 'https://wa.me/5511974019033?text=';
  var WA_PADRAO = 'Olá! Vim pelo site e gostaria de agendar uma avaliação com a Dra. Priscila Pocopetz.';
  $$('[data-wa]').forEach(function (a) {
    a.href = WA + encodeURIComponent(a.getAttribute('data-wa') || WA_PADRAO);
  });

  /* ---------- Menu fixo translúcido ---------- */
  var nav = $('.nav');
  var onScrollNav = function () { nav.classList.toggle('is-scrolled', window.scrollY > 24); };
  onScrollNav();

  /* ---------- Menu mobile ---------- */
  var burger = $('.burger'), mmenu = $('#menu-mobile');
  var setMenu = function (open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('menu-open', open);
    if (open) {
      mmenu.hidden = false;
      requestAnimationFrame(function () { mmenu.classList.add('is-open'); });
    } else {
      mmenu.classList.remove('is-open');
      setTimeout(function () { if (!mmenu.classList.contains('is-open')) mmenu.hidden = true; }, 520);
    }
  };
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', mmenu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
  });
  window.matchMedia('(min-width: 1100px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* ---------- Revelar ao rolar ---------- */
  var revealEls = $$('.reveal, .reveal-img');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('is-in');
        io.unobserve(el);
        setTimeout(function () { el.classList.add('is-done'); }, 2200);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in', 'is-done'); });
  }

  /* ---------- Contadores ---------- */
  var fmt = function (v, dec) { return v.toFixed(dec).replace('.', ','); };
  var runCount = function (el) {
    var alvo = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suf = el.getAttribute('data-suffix') || '';
    var dur = 2000, t0 = null;
    var step = function (t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(alvo * e, dec) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    counters.forEach(function (el) {
      el.textContent = fmt(0, parseInt(el.getAttribute('data-decimals') || '0', 10));
    });
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Parallax leve ---------- */
  var pxEls = reduce ? [] : $$('[data-parallax]');
  var ticking = false;

  /* transições entre seções: a curva da próxima seção sobe e o fio dourado se desenha conforme a rolagem */
  var curvas = reduce ? [] : $$('[data-curva]');
  var fios = reduce ? [] : $$('[data-fio]');
  var suave = function (p) { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
  var transicoes = function (vh) {
    curvas.forEach(function (c) {
      var base = c.parentElement.getBoundingClientRect().bottom;
      if (base < -40 || base > vh + 200) return;
      c.style.setProperty('--k', (0.22 + 0.78 * suave((vh - base + 60) / (vh * 0.5))).toFixed(3));
    });
    fios.forEach(function (f) {
      var topo = f.parentElement.getBoundingClientRect().top;
      if (topo < -200 || topo > vh + 200) return;
      f.style.setProperty('--k', suave((vh * 0.92 - topo) / (vh * 0.42)).toFixed(3));
    });
  };
  var parallax = function () {
    var vh = window.innerHeight;
    pxEls.forEach(function (img) {
      var box = img.parentElement.getBoundingClientRect();
      if (box.bottom < -80 || box.top > vh + 80) return;
      var p = (box.top + box.height / 2 - vh / 2) / vh; /* -1 a 1 */
      var forca = parseFloat(img.getAttribute('data-parallax'));
      img.style.setProperty('--py', (-p * forca).toFixed(1) + 'px');
    });
    transicoes(vh);
    ticking = false;
  };
  window.addEventListener('scroll', function () {
    onScrollNav();
    if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
  }, { passive: true });
  window.addEventListener('resize', parallax, { passive: true });
  parallax();

  /* ---------- Slider de antes e depois ---------- */
  var sliders = $$('[data-ba]');
  sliders.forEach(function (ba) {
    var handle = $('.ba__handle', ba);
    var pos = 50, drag = false;
    var set = function (v) {
      pos = Math.max(0, Math.min(100, v));
      ba.style.setProperty('--pos', pos + '%');
      var r = Math.round(pos);
      handle.setAttribute('aria-valuenow', r);
      handle.setAttribute('aria-valuetext', r + '% antes, ' + (100 - r) + '% depois');
      if (pos > 88) ba.setAttribute('data-lado', 'antes');
      else if (pos < 12) ba.setAttribute('data-lado', 'depois');
      else ba.removeAttribute('data-lado');
    };
    var fromEvent = function (e) {
      var r = ba.getBoundingClientRect();
      set((e.clientX - r.left) / r.width * 100);
    };
    ba._set = set;
    ba.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button > 0) return;
      drag = true;
      ba.classList.remove('is-auto');
      ba.classList.add('is-drag');
      ba._tocado = true;
      try { ba.setPointerCapture(e.pointerId); } catch (err) {}
      fromEvent(e);
    });
    ba.addEventListener('pointermove', function (e) { if (drag) fromEvent(e); });
    var fim = function () { drag = false; ba.classList.remove('is-drag'); };
    ba.addEventListener('pointerup', fim);
    ba.addEventListener('pointercancel', fim);
    handle.addEventListener('keydown', function (e) {
      var passo = e.shiftKey ? 10 : 4, k = e.key;
      if (k === 'ArrowLeft' || k === 'ArrowDown') set(pos - passo);
      else if (k === 'ArrowRight' || k === 'ArrowUp') set(pos + passo);
      else if (k === 'Home') set(0);
      else if (k === 'End') set(100);
      else return;
      ba._tocado = true;
      ba.classList.remove('is-auto');
      e.preventDefault();
    });
    set(50);
  });

  /* demonstração: o divisor desliza sozinho uma vez quando o slider aparece */
  var demo = function (ba) {
    if (reduce || ba._tocado || ba._demo) return;
    ba._demo = true;
    ba.classList.add('is-auto');
    ba._set(78);
    setTimeout(function () { if (!ba._tocado) ba._set(24); }, 1350);
    setTimeout(function () { if (!ba._tocado) ba._set(50); }, 2700);
    setTimeout(function () { ba.classList.remove('is-auto'); }, 4100);
  };
  if ('IntersectionObserver' in window && sliders.length) {
    var bio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !en.target.hidden) {
          demo(en.target);
          bio.unobserve(en.target);
          /* já deixa os outros casos carregados para a troca ser instantânea */
          $$('[data-ba][hidden] img').forEach(function (img) { img.loading = 'eager'; });
        }
      });
    }, { threshold: 0.55 });
    sliders.forEach(function (ba) { bio.observe(ba); });
  }

  /* troca de caso */
  var tabs = $$('.ba-tabs button');
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-caso');
      tabs.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      sliders.forEach(function (ba) {
        var on = ba.id === id;
        ba.hidden = !on;
        ba.classList.toggle('is-active', on);
        if (on) { ba._set(50); setTimeout(function () { demo(ba); }, 500); }
      });
    });
  });

  /* ---------- Galeria: arrastar e setas ---------- */
  var strip = $('.strip');
  if (strip) {
    var passoStrip = function () {
      var item = $('.shot', strip);
      return item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(strip).columnGap || 0) : 320;
    };
    $$('[data-strip]').forEach(function (b) {
      b.addEventListener('click', function () {
        strip.scrollBy({ left: parseInt(b.getAttribute('data-strip'), 10) * passoStrip(), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    var sDown = false, sX = 0, sLeft = 0, sMoved = false;
    strip.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      sDown = true; sMoved = false; sX = e.clientX; sLeft = strip.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!sDown) return;
      var dx = e.clientX - sX;
      if (Math.abs(dx) > 4) { sMoved = true; strip.classList.add('is-drag'); }
      if (sMoved) strip.scrollLeft = sLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!sDown) return;
      sDown = false;
      strip.classList.remove('is-drag');
    });
  }

  /* ---------- Carrossel de depoimentos ---------- */
  var car = $('.carousel');
  if (car) {
    var slides = $$('.slide', car), atual = 0, timer = null, pausado = false;
    var elAtual = $('[data-atual]', car);
    $('[data-total]', car).textContent = ('0' + slides.length).slice(-2);
    slides.forEach(function (s, i) { if (i) s.setAttribute('aria-hidden', 'true'); });
    var ir = function (i) {
      slides[atual].classList.remove('is-active');
      slides[atual].setAttribute('aria-hidden', 'true');
      atual = (i + slides.length) % slides.length;
      slides[atual].classList.add('is-active');
      slides[atual].removeAttribute('aria-hidden');
      elAtual.textContent = ('0' + (atual + 1)).slice(-2);
    };
    var parar = function () { clearInterval(timer); timer = null; };
    var tocar = function () {
      parar();
      if (reduce || pausado) return;
      timer = setInterval(function () { ir(atual + 1); }, 6500);
    };
    $$('[data-dir]', car).forEach(function (b) {
      b.addEventListener('click', function () { ir(atual + parseInt(b.getAttribute('data-dir'), 10)); tocar(); });
    });
    car.addEventListener('mouseenter', function () { pausado = true; parar(); });
    car.addEventListener('mouseleave', function () { pausado = false; tocar(); });
    car.addEventListener('focusin', function () { pausado = true; parar(); });
    car.addEventListener('focusout', function () { pausado = false; tocar(); });
    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') ir(atual - 1);
      else if (e.key === 'ArrowRight') ir(atual + 1);
    });
    /* deslizar com o dedo */
    var tx = null;
    car.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    car.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 45) { ir(atual + (dx < 0 ? 1 : -1)); tocar(); }
      tx = null;
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) tocar(); else parar();
      }, { threshold: 0.3 }).observe(car);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) parar(); else tocar(); });
  }

  /* ---------- Versões de época ---------- */
  var agora = new Date();
  var proximoAno = String(agora.getFullYear() + 1);
  $$('[data-proximo-ano]').forEach(function (el) { el.textContent = proximoAno; });
  $$('[data-ano]').forEach(function (el) { el.textContent = String(agora.getFullYear()); });

  var sparkles = $('.sparkles');
  if (sparkles && !reduce) {
    var html = '';
    for (var i = 0; i < 16; i++) {
      html += '<i style="--x:' + (4 + Math.random() * 92).toFixed(1) + '%;--y:' + (6 + Math.random() * 82).toFixed(1) +
        '%;--s:' + (7 + Math.random() * 9).toFixed(1) + 'px;--t:' + (4.5 + Math.random() * 5).toFixed(1) + 's;--dl:-' + (Math.random() * 8).toFixed(1) + 's"></i>';
    }
    sparkles.innerHTML = html;
  }

  var botoesEpoca = $$('[data-epoca-btn]');
  var marcarEpoca = function () {
    var e = doc.getAttribute('data-epoca');
    botoesEpoca.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-epoca-btn') === e ? 'true' : 'false'); });
  };
  botoesEpoca.forEach(function (b) {
    b.addEventListener('click', function () {
      var e = b.getAttribute('data-epoca-btn');
      doc.setAttribute('data-epoca', e);
      marcarEpoca();
      try {
        var u = new URL(location.href);
        u.searchParams.set('epoca', e);
        history.replaceState(null, '', u);
      } catch (err) {}
      $$('.epoca .reveal').forEach(function (el) { el.classList.add('is-in', 'is-done'); });
    });
  });
  marcarEpoca();
})();
