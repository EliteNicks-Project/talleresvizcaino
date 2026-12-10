/* ===== Talleres Vizcaino · Mérida · Lógica y Buscador IA de Recambios ===== */
(function () {
  'use strict';

  var body = document.body;
  var PREF_KEY = 'tv_vizcaino_prefs';
  var WA_PHONE = '34618348930';

  function waLink(message) {
    return 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(message);
  }

  /* --- Tamaño de letra --- */
  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(PREF_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function savePrefs(obj) {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(obj));
    } catch (e) {}
  }

  var prefs = loadPrefs();
  function applyFont() {
    body.classList.toggle('font-large', !!prefs.large);
    var btn = document.getElementById('btn-font');
    if (btn) {
      btn.setAttribute('aria-pressed', String(!!prefs.large));
      btn.textContent = prefs.large ? 'Letra A+' : 'Letra A';
    }
  }
  applyFont();

  var fontBtn = document.getElementById('btn-font');
  if (fontBtn) {
    fontBtn.addEventListener('click', function () {
      prefs.large = !prefs.large;
      savePrefs(prefs);
      applyFont();
    });
  }

  /* --- Menú móvil --- */
  var menuBtn = document.getElementById('menu-btn');
  var navEl = document.getElementById('main-nav');
  if (menuBtn && navEl) {
    menuBtn.addEventListener('click', function () {
      var open = navEl.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? '✕ Cerrar' : '☰ Menú';
    });
  }

  /* --- Copiar teléfono --- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      var out = document.getElementById('copied');
      function ok() {
        if (out) {
          out.textContent = '✓ Teléfono copiado: ' + val;
          setTimeout(function () { out.textContent = ''; }, 4000);
        }
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(val).then(ok, function () {
          window.prompt('Copia el teléfono:', val);
        });
      } else {
        window.prompt('Copia el teléfono:', val);
      }
    });
  });

  /* --- Filtro de servicios --- */
  var filterBtns = document.querySelectorAll('.filters button');
  if (filterBtns.length) {
    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var cat = b.getAttribute('data-filter');
        var visible = 0;
        filterBtns.forEach(function (x) {
          x.setAttribute('aria-pressed', String(x === b));
        });
        document.querySelectorAll('[data-cat]').forEach(function (item) {
          var show = cat === 'todos' || item.getAttribute('data-cat') === cat;
          item.hidden = !show;
          if (show) visible++;
        });
        var st = document.getElementById('filter-status');
        if (st) {
          st.textContent = 'Mostrando ' + visible + (visible === 1 ? ' servicio.' : ' servicios.');
        }
      });
    });
  }

  /* --- Horario en tiempo real --- */
  var dayRows = document.querySelectorAll('[data-day]');
  if (dayRows.length) {
    var now = new Date();
    var day = now.getDay();
    var mins = now.getHours() * 60 + now.getMinutes();

    var rowToday = document.querySelector('[data-day~="' + day + '"]');
    if (rowToday) rowToday.classList.add('today');

    var intervals = (day >= 1 && day <= 4)
      ? [[540, 840], [960, 1140]]
      : (day === 5 ? [[420, 900]] : []);

    var openNow = intervals.some(function (pair) {
      return mins >= pair[0] && mins < pair[1];
    });

    document.querySelectorAll('.status-pill').forEach(function (pill) {
      pill.textContent = openNow ? '● Abierto ahora mismo' : '● Cerrado en este momento';
      pill.classList.remove('open', 'shut');
      pill.classList.add(openNow ? 'open' : 'shut');
    });
  }

  /* --- Buscador IA de piezas baratas y recambios --- */
  var aiForm = document.getElementById('ai-parts-form');
  if (aiForm) {
    var PART_DB = [
      {
        id: 'frenos',
        keywords: ['freno', 'frenos', 'pastilla', 'pastillas', 'disco', 'discos', 'pinza', 'chirria', 'frenar'],
        name: 'Pastillas / discos de freno',
        cheap: [32, 75],
        mid: [70, 145],
        oem: [130, 240],
        labor: '45 € – 90 € aprox.',
        tips: [
          'Para ahorrar sin perder seguridad, busca marcas alternativas homologadas (Bosch, Brembo, TRW, ATE, Ferodo).',
          'Si solo están gastadas las pastillas y el disco está sano y con grosor suficiente, no hace falta cambiar ambos.',
          'Indica si es eje delantero o trasero y si lleva sensor de desgaste.'
        ]
      },
      {
        id: 'aceite',
        keywords: ['aceite', 'filtro', 'filtros', 'revision', 'mantenimiento', '5w30', '5w-30', '0w20', '0w-20'],
        name: 'Aceite de motor y kit de filtros',
        cheap: [45, 75],
        mid: [75, 120],
        oem: [115, 185],
        labor: '35 € – 65 € aprox.',
        tips: [
          'Comprar el kit completo (aceite + filtro de aceite + aire + habitáculo) suele salir más barato que sueltos.',
          'Verifica siempre la viscosidad y normativa exacta del motor (ACEA / norma fabricante) para cuidar FAP o catalizador.'
        ]
      },
      {
        id: 'bateria',
        keywords: ['bateria', 'batería', 'arranca', 'arrancar', 'start stop', 'start-stop', 'agm', 'efb'],
        name: 'Batería de arranque (estándar / AGM / EFB)',
        cheap: [65, 105],
        mid: [105, 165],
        oem: [160, 250],
        labor: '20 € – 45 € (incluye comprobación y registro si aplica)',
        tips: [
          'Si el coche tiene Start-Stop, no montes una batería convencional barata: se descarga o deteriora rápido.',
          'En modelos con BMS/centralita conviene codificar o registrar la batería nueva para evitar fallos eléctricos.'
        ]
      },
      {
        id: 'embrague',
        keywords: ['embrague', 'bimasa', 'volante motor', 'patina', 'marchas', 'cojinete'],
        name: 'Kit de embrague (y bimasa si procede)',
        cheap: [145, 290],
        mid: [260, 480],
        oem: [450, 850],
        labor: '180 € – 380 € según modelo y acceso',
        tips: [
          'Un kit de marca fabricante (LuK, Valeo, Sachs) o reconstruido de calidad suele ofrecer la mejor relación ahorro/durabilidad.',
          'Pregunta si tu motor lleva volante bimasa antes de pedir recambio: cambia mucho el presupuesto.'
        ]
      },
      {
        id: 'distribucion',
        keywords: ['distribucion', 'distribución', 'correa', 'cadena', 'bomba de agua', 'tensor'],
        name: 'Kit de distribución + bomba de agua',
        cheap: [110, 210],
        mid: [190, 340],
        oem: [320, 560],
        labor: '160 € – 340 € según espacio en vano motor',
        tips: [
          'Es una pieza crítica: prioriza kits completos con bomba de agua y tensores de marcas reconocidas (Gates, INA, Contitech).',
          'Con el código de motor o bastidor (VIN) confirmamos exactamente qué kit corresponde.'
        ]
      },
      {
        id: 'alternador',
        keywords: ['alternador', 'arranque', 'motor de arranque', 'carga', 'polea libre'],
        name: 'Alternador / motor de arranque',
        cheap: [75, 150],
        mid: [145, 250],
        oem: [240, 430],
        labor: '60 € – 140 € aprox.',
        tips: [
          'Las piezas reconstruidas certificadas y los desguaces revisados con garantía son la vía más barata en alternadores y arranques.',
          'Comprueba siempre batería y masas antes de sustituir la pieza.'
        ]
      },
      {
        id: 'suspension',
        keywords: ['amortiguador', 'amortiguadores', 'suspension', 'suspensión', 'copela', 'brazo', 'rotula', 'rótula', 'silentblock', 'bieleta'],
        name: 'Amortiguadores, brazos o elementos de suspensión',
        cheap: [45, 110],
        mid: [105, 210],
        oem: [195, 360],
        labor: '60 € – 150 € + alineado si procede',
        tips: [
          'Para ruidos secos en baches o badenes, revisa bieletas, copelas y silentblocks antes de cambiar piezas mayores.',
          'Los amortiguadores y muelles se cambian por eje para mantener la estabilidad.'
        ]
      },
      {
        id: 'escape_fap',
        keywords: ['fap', 'filtro particulas', 'partículas', 'escape', 'silencioso', 'catalizador', 'egr', 'sonda lambda', 'adblue'],
        name: 'Escape, EGR, sonda o filtro de partículas (FAP)',
        cheap: [55, 160],
        mid: [150, 340],
        oem: [320, 750],
        labor: '55 € – 170 € según pieza',
        tips: [
          'En válvulas EGR, sensores o sondas, compara alternativas fiables o recambio revisado antes de ir a recambio oficial.',
          'Una diagnosis previa evita cambiar piezas caras por un fallo de sensor o manguito.'
        ]
      },
      {
        id: 'iluminacion_carroceria',
        keywords: ['faro', 'faros', 'piloto', 'retrovisor', 'espejo', 'elevalunas', 'cerradura', 'maneta', 'parachoques', 'pulido'],
        name: 'Faros, retrovisores, elevalunas o cerraduras',
        cheap: [28, 85],
        mid: [80, 175],
        oem: [165, 340],
        labor: '35 € – 95 € aprox.',
        tips: [
          'En espejos, pilotos, elevalunas o cerraduras, el desguace o recambio alternativo ahorra bastante dinero.',
          'Revisa si el faro es halógeno, xenón, LED o adaptativo antes de pedirlo.'
        ]
      }
    ];

    function detectPart(queryText) {
      var q = (queryText || '').toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      var bestMatch = null;
      var bestScore = 0;

      PART_DB.forEach(function (entry) {
        var score = 0;
        entry.keywords.forEach(function (kw) {
          var kwNorm = kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          if (q.indexOf(kwNorm) !== -1) {
            score += kwNorm.length >= 6 ? 3 : 2;
          }
        });
        if (score > bestScore) {
          bestScore = score;
          bestMatch = entry;
        }
      });

      if (bestMatch) return bestMatch;

      return {
        id: 'general',
        keywords: [],
        name: queryText.trim() || 'Recambio o pieza a consultar',
        cheap: [35, 110],
        mid: [95, 210],
        oem: [190, 390],
        labor: 'Según tiempo de taller y acceso',
        tips: [
          'Cuantos más datos pongas (marca, modelo, año, motorización o referencia), más fácil es encontrar el recambio exacto y económico.',
          'Podemos revisar si conviene pieza nueva alternativa, reconstruida o de desguace con garantía.'
        ]
      };
    }

    function runAiSearch(e) {
      if (e) e.preventDefault();

      var vehiculo = (document.getElementById('ai-vehiculo').value || '').trim();
      var consulta = (document.getElementById('ai-consulta').value || '').trim();
      var prioridad = document.getElementById('ai-prioridad').value;

      if (!consulta && !vehiculo) {
        consulta = 'recambio económico para coche';
      }

      var combinedText = (consulta + ' ' + vehiculo).trim();
      var matched = detectPart(combinedText);
      var searchTerms = encodeURIComponent((vehiculo ? vehiculo + ' ' : '') + (consulta || matched.name));

      var outBox = document.getElementById('ai-resultado');
      var titleEl = document.getElementById('ai-res-titulo');
      var summaryEl = document.getElementById('ai-res-resumen');
      var cheapEl = document.getElementById('ai-price-cheap');
      var midEl = document.getElementById('ai-price-mid');
      var oemEl = document.getElementById('ai-price-oem');
      var laborEl = document.getElementById('ai-labor-info');
      var linksEl = document.getElementById('ai-store-links');
      var tipsEl = document.getElementById('ai-tips-list');
      var waBtn = document.getElementById('ai-wa-btn');
      var formBtn = document.getElementById('ai-fill-form');

      if (!outBox) return;

      titleEl.textContent = matched.name + (vehiculo ? ' · ' + vehiculo : '');

      var prioText = prioridad === 'barato'
        ? 'Prioridad: encontrar la opción más barata posible (alternativa económica, reconstruido o desguace).'
        : prioridad === 'calidad-precio'
          ? 'Prioridad: buen equilibrio entre precio ajustado y durabilidad.'
          : 'Prioridad: recambio de primera marca / equivalente al original.';

      summaryEl.textContent =
        'Análisis rápido para "' + (consulta || matched.name) + '". ' + prioText +
        ' Los importes son orientativos de pieza antes de confirmar referencia exacta por bastidor.';

      cheapEl.textContent = matched.cheap[0] + ' € – ' + matched.cheap[1] + ' €';
      midEl.textContent = matched.mid[0] + ' € – ' + matched.mid[1] + ' €';
      oemEl.textContent = matched.oem[0] + ' € – ' + matched.oem[1] + ' €';
      laborEl.textContent = 'Mano de obra orientativa en taller: ' + matched.labor;

      if (linksEl) {
        linksEl.innerHTML = '';
        var stores = [
          { label: 'Buscar en Oscaro', url: 'https://www.oscaro.es/es/search?q=' + searchTerms },
          { label: 'Buscar en AUTODOC', url: 'https://www.autodoc.es/search?keyword=' + searchTerms },
          { label: 'Buscar en RecambiosCoches', url: 'https://www.recambioscoches.es/search?keyword=' + searchTerms },
          { label: 'Desguaces / Piezas usadas', url: 'https://www.google.com/search?q=' + encodeURIComponent('desguace pieza ' + combinedText) }
        ];

        stores.forEach(function (st) {
          var a = document.createElement('a');
          a.className = 'store-link';
          a.href = st.url;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = '↗ ' + st.label;
          linksEl.appendChild(a);
        });
      }

      if (tipsEl) {
        tipsEl.innerHTML = '';
        matched.tips.forEach(function (t) {
          var li = document.createElement('li');
          li.textContent = t;
          tipsEl.appendChild(li);
        });
      }

      var waMsg =
        'Hola Talleres Vizcaino, he buscado recambio en la web:\n' +
        '• Vehículo: ' + (vehiculo || 'Por indicar') + '\n' +
        '• Pieza / consulta: ' + (consulta || matched.name) + '\n' +
        '• Enfoque: ' + (prioridad === 'barato' ? 'Precio más económico / alternativa o desguace' : prioridad === 'calidad-precio' ? 'Calidad-precio' : 'Primera marca / OEM') + '\n' +
        '¿Me podéis dar disponibilidad y precio cerrado?';

      if (waBtn) {
        waBtn.href = waLink(waMsg);
      }

      if (formBtn) {
        formBtn.onclick = function () {
          var tipoSel = document.getElementById('tipo');
          var msgArea = document.getElementById('mensaje');
          if (tipoSel) tipoSel.value = 'Presupuesto';
          if (msgArea) {
            msgArea.value =
              'Consulta de pieza barata: ' + (consulta || matched.name) +
              (vehiculo ? ' | Vehículo: ' + vehiculo : '') +
              ' | Enfoque: ' + prioridad;
            msgArea.focus();
          }
        };
      }

      outBox.hidden = false;
    }

    aiForm.addEventListener('submit', runAiSearch);

    // Chips rápidos para probar al instante
    document.querySelectorAll('[data-preset-query]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var inp = document.getElementById('ai-consulta');
        if (inp) {
          inp.value = chip.getAttribute('data-preset-query');
          runAiSearch(null);
        }
      });
    });
  }

  /* --- Formulario de contacto / dudas --- */
  var contactForm = document.getElementById('form-cita');
  if (contactForm) {
    var rules = {
      nombre: function (v) {
        return v.trim().length >= 2 ? '' : 'Escribe tu nombre.';
      },
      telefono: function (v) {
        return /^(\+34)?[6-9]\d{8}$/.test(v.replace(/\s+/g, ''))
          ? ''
          : 'Escribe un teléfono válido de 9 cifras (ej. 618 34 89 30).';
      },
      tipo: function (v) {
        return v ? '' : 'Selecciona qué necesitas.';
      },
      mensaje: function (v) {
        return v.trim().length >= 6
          ? ''
          : 'Cuéntanos brevemente tu duda o qué le pasa al coche.';
      },
      aviso: function (v, el) {
        return el.checked ? '' : 'Debes marcar la casilla para continuar.';
      }
    };

    function validateField(el) {
      if (!rules[el.name]) return true;
      var msg = rules[el.name](el.value, el);
      var errEl = document.getElementById('err-' + el.name);
      if (errEl) errEl.textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    contactForm.querySelectorAll('input, select, textarea').forEach(function (el) {
      el.addEventListener('blur', function () { validateField(el); });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstErr = null;
      var valid = true;

      contactForm.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (!validateField(el)) {
          valid = false;
          if (!firstErr) firstErr = el;
        }
      });

      if (!valid && firstErr) {
        firstErr.focus();
        return;
      }

      var n = contactForm.nombre.value.trim();
      var t = contactForm.telefono.value.trim();
      var tp = contactForm.tipo.value;
      var m = contactForm.mensaje.value.trim();

      var box = document.getElementById('confirm');
      var nameEl = document.getElementById('confirm-name');
      var waSend = document.getElementById('confirm-wa');

      if (box && nameEl) {
        nameEl.textContent = n;
        if (waSend) {
          waSend.href = waLink(
            'Hola Talleres Vizcaino, soy ' + n + ' (' + t + ').\n' +
            'Asunto: ' + tp + '\n' +
            'Mensaje: ' + m
          );
        }
        box.hidden = false;
        box.focus();
      }
    });
  }

  /* --- Botón volver arriba --- */
  var topBtn = document.getElementById('top');
  if (topBtn) {
    window.addEventListener('scroll', function () {
      topBtn.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });

    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
