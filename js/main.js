/* ===== Talleres Vizcaino · Mérida · Animaciones Scroll, IA Piezas y Formularios ===== */
(function () {
  'use strict';

  var body = document.body;
  var PREF_KEY = 'tv_vizcaino_font';
  var WA_PHONE = '34618348930';

  function buildWa(msg) {
    return 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(msg);
  }

  /* --- Tamaño de letra --- */
  function loadFontPref() {
    try {
      return JSON.parse(localStorage.getItem(PREF_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveFontPref(p) {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(p));
    } catch (e) {}
  }

  var fontPref = loadFontPref();
  function applyFont() {
    body.classList.toggle('font-large', !!fontPref.large);
    var btn = document.getElementById('btn-font');
    if (btn) {
      btn.setAttribute('aria-pressed', String(!!fontPref.large));
      btn.textContent = fontPref.large ? 'Letra A+' : 'Letra A';
    }
  }
  applyFont();

  var fontBtn = document.getElementById('btn-font');
  if (fontBtn) {
    fontBtn.addEventListener('click', function () {
      fontPref.large = !fontPref.large;
      saveFontPref(fontPref);
      applyFont();
    });
  }

  /* --- Menú móvil --- */
  var menuBtn = document.getElementById('menu-toggle');
  var navEl = document.getElementById('main-nav');
  if (menuBtn && navEl) {
    menuBtn.addEventListener('click', function () {
      var isOpen = navEl.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.textContent = isOpen ? '✕ Cerrar' : '☰ Menú';
    });
  }

  /* --- Animaciones suaves al hacer scroll --- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

      revealEls.forEach(function (el) {
        io.observe(el);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
    }
  }

  /* --- Copiar teléfono --- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      var msgEl = document.getElementById('copy-status');
      function ok() {
        if (msgEl) {
          msgEl.textContent = '✓ Copiado: ' + val;
          setTimeout(function () { msgEl.textContent = ''; }, 4000);
        }
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(val).then(ok, function () {
          window.prompt('Copia el número:', val);
        });
      } else {
        window.prompt('Copia el número:', val);
      }
    });
  });

  /* --- Filtro de servicios --- */
  var filterBtns = document.querySelectorAll('.filter-pills button');
  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        var shown = 0;
        filterBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        document.querySelectorAll('[data-cat]').forEach(function (card) {
          var visible = cat === 'todos' || card.getAttribute('data-cat') === cat;
          card.hidden = !visible;
          if (visible) shown++;
        });
        var st = document.getElementById('filter-count');
        if (st) {
          st.textContent = 'Mostrando ' + shown + (shown === 1 ? ' servicio.' : ' servicios.');
        }
      });
    });
  }

  /* --- Horario en tiempo real --- */
  var rows = document.querySelectorAll('[data-day]');
  if (rows.length) {
    var now = new Date();
    var d = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();

    var todayTr = document.querySelector('[data-day~="' + d + '"]');
    if (todayTr) todayTr.classList.add('today');

    var spans = (d >= 1 && d <= 4)
      ? [[540, 840], [960, 1140]]
      : (d === 5 ? [[420, 900]] : []);

    var open = spans.some(function (pair) {
      return mins >= pair[0] && mins < pair[1];
    });

    document.querySelectorAll('.live-badge').forEach(function (el) {
      el.textContent = open ? '● Abierto ahora' : '● Cerrado ahora';
      el.classList.remove('open', 'shut');
      el.classList.add(open ? 'open' : 'shut');
    });
  }

  /* --- Buscador IA de piezas baratas y recambios --- */
  var aiForm = document.getElementById('ai-parts-form');
  if (aiForm) {
    var DB = [
      {
        keys: ['freno', 'frenos', 'pastilla', 'pastillas', 'disco', 'discos', 'pinza', 'chirria', 'frenar'],
        label: 'Pastillas / discos de freno',
        cheap: [32, 75],
        mid: [72, 145],
        oem: [135, 240],
        labor: '45 € – 90 € aprox.',
        tips: [
          'Para bajar precio sin perder seguridad, mira marcas alternativas homologadas (Bosch, Brembo, TRW, ATE, Ferodo).',
          'Si los discos tienen buen grosor y no están alabeados, cambiar solo pastillas ahorra bastante.'
        ]
      },
      {
        keys: ['aceite', 'filtro', 'filtros', 'revision', 'mantenimiento', '5w30', '5w-30', '0w20', '0w-20'],
        label: 'Aceite de motor y kit de filtros',
        cheap: [45, 75],
        mid: [75, 120],
        oem: [115, 185],
        labor: '35 € – 65 € aprox.',
        tips: [
          'Pedir pack de aceite + filtros juntos suele ser más económico que comprar cada recambio suelto.',
          'Respeta siempre la viscosidad y norma exigida por el fabricante del motor.'
        ]
      },
      {
        keys: ['bateria', 'batería', 'arranca', 'arrancar', 'start stop', 'start-stop', 'agm', 'efb'],
        label: 'Batería de arranque (estándar / EFB / AGM)',
        cheap: [65, 105],
        mid: [105, 165],
        oem: [160, 250],
        labor: '20 € – 45 € (comprobación y registro si aplica)',
        tips: [
          'En vehículos con Start-Stop, montar una batería EFB o AGM adecuada evita fallos de carga y descargas prematuras.',
          'Si el coche tiene sensor BMS, conviene registrar la batería nueva en centralita.'
        ]
      },
      {
        keys: ['embrague', 'bimasa', 'volante motor', 'patina', 'marchas', 'cojinete'],
        label: 'Kit de embrague (y bimasa si procede)',
        cheap: [145, 290],
        mid: [260, 480],
        oem: [450, 850],
        labor: '180 € – 380 € según modelo',
        tips: [
          'Kits de marcas como LuK, Valeo o Sachs (o reconstruidos garantizados) suelen ofrecer el mejor ahorro real.',
          'Confirma si tu motor lleva volante bimasa antes de cerrar presupuesto.'
        ]
      },
      {
        keys: ['distribucion', 'distribución', 'correa', 'cadena', 'bomba de agua', 'tensor'],
        label: 'Kit de distribución + bomba de agua',
        cheap: [110, 210],
        mid: [190, 340],
        oem: [320, 560],
        labor: '160 € – 340 € según acceso',
        tips: [
          'En distribución no conviene escatimar en marcas críticas: revisa kits completos con bomba y tensores.',
          'Con el código de motor o bastidor (VIN) confirmamos la referencia exacta.'
        ]
      },
      {
        keys: ['alternador', 'arranque', 'motor de arranque', 'carga', 'polea libre'],
        label: 'Alternador / motor de arranque',
        cheap: [75, 150],
        mid: [145, 250],
        oem: [240, 430],
        labor: '60 € – 140 € aprox.',
        tips: [
          'Los alternadores y arranques reconstruidos o de desguace revisado con garantía son la opción más económica.',
          'Comprueba siempre batería y masas antes de cambiar pieza.'
        ]
      },
      {
        keys: ['amortiguador', 'amortiguadores', 'suspension', 'suspensión', 'copela', 'brazo', 'rotula', 'rótula', 'silentblock', 'bieleta'],
        label: 'Suspensión, amortiguadores o brazos',
        cheap: [45, 110],
        mid: [105, 210],
        oem: [195, 360],
        labor: '60 € – 150 € + alineado si procede',
        tips: [
          'Si hay ruidos secos en badenes, revisa copelas, bieletas y silentblocks antes de cambiar piezas mayores.',
          'Los amortiguadores se sustituyen por eje para mantener el comportamiento del coche.'
        ]
      }
    ];

    function matchPart(text) {
      var norm = (text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      var best = null;
      var bestScore = 0;

      DB.forEach(function (item) {
        var score = 0;
        item.keys.forEach(function (k) {
          var kn = k.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          if (norm.indexOf(kn) !== -1) score += kn.length >= 6 ? 3 : 2;
        });
        if (score > bestScore) {
          bestScore = score;
          best = item;
        }
      });

      return best || {
        label: text.trim() || 'Pieza o recambio a consultar',
        cheap: [35, 110],
        mid: [95, 210],
        oem: [190, 390],
        labor: 'Según modelo y tiempo de taller',
        tips: [
          'Añade marca, modelo, año o código de pieza para afinar la búsqueda de precio económico.',
          'Podemos comparar recambio alternativo, reconstruido o desguace con garantía.'
        ]
      };
    }

    function runSearch(e) {
      if (e) e.preventDefault();
      var veh = (document.getElementById('ai-veh').value || '').trim();
      var q = (document.getElementById('ai-q').value || '').trim();
      var prio = document.getElementById('ai-prio').value;

      var queryText = (q + ' ' + veh).trim() || 'recambio coche';
      var item = matchPart(queryText);
      var enc = encodeURIComponent(queryText);

      var out = document.getElementById('ai-out');
      if (!out) return;

      document.getElementById('ai-title').textContent = item.label + (veh ? ' · ' + veh : '');
      document.getElementById('ai-desc').textContent =
        'Búsqueda para "' + (q || item.label) + '". ' +
        (prio === 'barato' ? 'Enfoque: máximo ahorro (alternativa barata / desguace).' : prio === 'oem' ? 'Enfoque: primera marca / tipo original.' : 'Enfoque: equilibrio calidad-precio.') +
        ' Precios orientativos de pieza antes de validar referencia por bastidor.';

      document.getElementById('p-cheap').textContent = item.cheap[0] + ' € – ' + item.cheap[1] + ' €';
      document.getElementById('p-mid').textContent = item.mid[0] + ' € – ' + item.mid[1] + ' €';
      document.getElementById('p-oem').textContent = item.oem[0] + ' € – ' + item.oem[1] + ' €';
      document.getElementById('p-labor').textContent = 'Mano de obra orientativa: ' + item.labor;

      var linksWrap = document.getElementById('ai-links');
      linksWrap.innerHTML = '';
      var portals = [
        { name: 'Oscaro', url: 'https://www.oscaro.es/es/search?q=' + enc },
        { name: 'AUTODOC', url: 'https://www.autodoc.es/search?keyword=' + enc },
        { name: 'RecambiosCoches', url: 'https://www.recambioscoches.es/search?keyword=' + enc },
        { name: 'Desguaces', url: 'https://www.google.com/search?q=' + encodeURIComponent('desguace ' + queryText) }
      ];
      portals.forEach(function (p) {
        var a = document.createElement('a');
        a.className = 'ext-pill';
        a.href = p.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = '↗ ' + p.name;
        linksWrap.appendChild(a);
      });

      var tipsList = document.getElementById('ai-tips');
      tipsList.innerHTML = '';
      item.tips.forEach(function (t) {
        var li = document.createElement('li');
        li.textContent = t;
        tipsList.appendChild(li);
      });

      var waMsg =
        'Hola Talleres Vizcaino, quiero consultar precio y disponibilidad de pieza:\n' +
        '• Vehículo: ' + (veh || 'Por indicar') + '\n' +
        '• Pieza / consulta: ' + (q || item.label) + '\n' +
        '• Prioridad: ' + prio;

      var waAction = document.getElementById('ai-wa-send');
      if (waAction) waAction.href = buildWa(waMsg);

      out.hidden = false;
    }

    aiForm.addEventListener('submit', runSearch);

    document.querySelectorAll('[data-q]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var inp = document.getElementById('ai-q');
        if (inp) {
          inp.value = chip.getAttribute('data-q');
          runSearch(null);
        }
      });
    });
  }

  /* --- Formularios de duda / cita (válido tanto para hero como contacto.html) --- */
  document.querySelectorAll('.js-lead-form').forEach(function (form) {
    var rules = {
      nombre: function (v) { return v.trim().length >= 2 ? '' : 'Escribe tu nombre.'; },
      telefono: function (v) {
        return /^(\+34)?[6-9]\d{8}$/.test(v.replace(/\s+/g, ''))
          ? ''
          : 'Teléfono de 9 cifras (ej. 618 34 89 30).';
      },
      tipo: function (v) { return v ? '' : 'Selecciona una opción.'; },
      mensaje: function (v) { return v.trim().length >= 5 ? '' : 'Cuéntanos brevemente qué necesitas.'; },
      aviso: function (v, el) { return el.checked ? '' : 'Acepta para continuar.'; }
    };

    function check(el) {
      if (!rules[el.name]) return true;
      var msg = rules[el.name](el.value, el);
      var err = form.querySelector('[data-err-for="' + el.name + '"]');
      if (err) err.textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      el.addEventListener('blur', function () { check(el); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstErr = null;
      var allOk = true;
      form.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (!check(el)) {
          allOk = false;
          if (!firstErr) firstErr = el;
        }
      });
      if (!allOk && firstErr) {
        firstErr.focus();
        return;
      }

      var n = form.nombre.value.trim();
      var t = form.telefono.value.trim();
      var tp = form.tipo.value;
      var m = form.mensaje.value.trim();
      var coche = form.coche ? form.coche.value.trim() : '';

      var box = form.parentElement.querySelector('.js-confirm');
      if (box) {
        var nameSpan = box.querySelector('.js-c-name');
        var waLink = box.querySelector('.js-c-wa');
        if (nameSpan) nameSpan.textContent = n;
        if (waLink) {
          waLink.href = buildWa(
            'Hola Talleres Vizcaino, soy ' + n + ' (' + t + ').\n' +
            (coche ? 'Vehículo: ' + coche + '\n' : '') +
            'Motivo: ' + tp + '\n' +
            'Consulta: ' + m
          );
        }
        box.hidden = false;
        box.focus();
      }
    });
  });

  /* --- Botón subir arriba --- */
  var upBtn = document.getElementById('scroll-top');
  if (upBtn) {
    window.addEventListener('scroll', function () {
      upBtn.classList.toggle('show', window.scrollY > 420);
    }, { passive: true });
    upBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
