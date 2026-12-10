/* ===== Talleres Vizcaino · Demo · JavaScript común ===== */
(function () {
  'use strict';
  var body = document.body;
  var KEY = 'tv-prefs';

  /* --- Preferencias de accesibilidad (se guardan entre páginas) --- */
  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function savePrefs(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* sin almacenamiento */ }
  }
  var prefs = loadPrefs();
  function applyPrefs() {
    body.classList.toggle('font-large', !!prefs.large);
    body.classList.toggle('hc', !!prefs.hc);
    var f = document.getElementById('btn-font'), c = document.getElementById('btn-contrast');
    if (f) { f.setAttribute('aria-pressed', !!prefs.large); f.textContent = prefs.large ? 'Letra: Grande' : 'Letra: Normal'; }
    if (c) { c.setAttribute('aria-pressed', !!prefs.hc); c.textContent = prefs.hc ? 'Contraste: Reforzado' : 'Contraste: Normal'; }
  }
  applyPrefs();
  var bf = document.getElementById('btn-font'), bc = document.getElementById('btn-contrast');
  if (bf) bf.addEventListener('click', function () { prefs.large = !prefs.large; savePrefs(prefs); applyPrefs(); });
  if (bc) bc.addEventListener('click', function () { prefs.hc = !prefs.hc; savePrefs(prefs); applyPrefs(); });

  /* --- Menú móvil --- */
  var mb = document.getElementById('menu-btn'), ml = document.getElementById('menu-list');
  if (mb && ml) mb.addEventListener('click', function () {
    var open = ml.classList.toggle('open');
    mb.setAttribute('aria-expanded', open);
    mb.textContent = open ? 'Cerrar menú' : 'Menú';
  });

  /* --- Copiar teléfono --- */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var txt = b.getAttribute('data-copy'), msg = document.getElementById('copied');
      function ok() { if (msg) { msg.textContent = '✔ Teléfono copiado: ' + txt; setTimeout(function () { msg.textContent = ''; }, 4000); } }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(txt).then(ok, function () { window.prompt('Copie el número:', txt); });
      } else { window.prompt('Copie el número:', txt); }
    });
  });

  /* --- Filtro de servicios --- */
  var fbtns = document.querySelectorAll('.filters button');
  fbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var cat = b.getAttribute('data-filter'), n = 0;
      fbtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      document.querySelectorAll('[data-cat]').forEach(function (c) {
        var show = cat === 'todos' || c.getAttribute('data-cat') === cat;
        c.hidden = !show; if (show) n++;
      });
      var st = document.getElementById('filter-status');
      if (st) st.textContent = 'Mostrando ' + n + ' servicios.';
    });
  });

  /* --- Horario: resalta hoy y muestra si está abierto --- */
  var rows = document.querySelectorAll('[data-day]');
  if (rows.length) {
    var now = new Date(), d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    var tr = document.querySelector('[data-day~="' + d + '"]'); if (tr) tr.classList.add('today');
    var spans = d >= 1 && d <= 4 ? [[540, 840], [960, 1140]] : d === 5 ? [[420, 900]] : [];
    var open = spans.some(function (s) { return m >= s[0] && m < s[1]; });
    document.querySelectorAll('.status').forEach(function (s) {
      s.textContent = open ? 'Ahora mismo: ABIERTO' : 'Ahora mismo: CERRADO';
      s.classList.add(open ? 'open' : 'shut');
    });
  }

  /* --- Formulario de contacto --- */
  var form = document.getElementById('form-cita');
  if (form) {
    var rules = {
      nombre: function (v) { return v.trim().length >= 2 ? '' : 'Escriba su nombre.'; },
      telefono: function (v) { return /^(\+34)?[6-9]\d{8}$/.test(v.replace(/\s/g, '')) ? '' : 'Escriba un teléfono de 9 cifras, por ejemplo 618 34 89 30.'; },
      tipo: function (v) { return v ? '' : 'Elija qué necesita.'; },
      mensaje: function (v) { return v.trim().length >= 10 ? '' : 'Cuéntenos brevemente el problema (mínimo 10 letras).'; },
      aviso: function (v, el) { return el.checked ? '' : 'Debe aceptar para poder enviar.'; }
    };
    function check(el) {
      var msg = rules[el.name](el.value, el), p = document.getElementById('err-' + el.name);
      if (p) p.textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }
    form.querySelectorAll('input,select,textarea').forEach(function (el) {
      el.addEventListener('blur', function () { check(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null, all = true;
      form.querySelectorAll('input,select,textarea').forEach(function (el) {
        if (!check(el)) { all = false; if (!first) first = el; }
      });
      if (!all) { first.focus(); return; }
      var box = document.getElementById('confirm');
      box.hidden = false;
      document.getElementById('confirm-name').textContent = form.nombre.value.trim();
      box.focus();
      form.reset();
    });
  }

  /* --- Botón volver arriba --- */
  var up = document.getElementById('top');
  if (up) {
    window.addEventListener('scroll', function () { up.classList.toggle('show', window.scrollY > 500); });
    up.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
  }
})();
