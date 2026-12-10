/* ===== Talleres Vizcaino · Mérida · JavaScript ===== */
(function () {
  'use strict';

  var body = document.body;
  var KEY = 'tv-prefs';
  var WA_NUMBER = '34618348930'; // Cambia aquí el número de WhatsApp del taller si es distinto

  function buildWaUrl(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  /* --- Preferencias de lectura --- */
  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function savePrefs(p) {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch (e) {}
  }

  var prefs = loadPrefs();

  function applyPrefs() {
    body.classList.toggle('font-large', !!prefs.large);
    body.classList.toggle('hc', !!prefs.hc);

    var f = document.getElementById('btn-font');
    var c = document.getElementById('btn-contrast');

    if (f) {
      f.setAttribute('aria-pressed', String(!!prefs.large));
      f.textContent = prefs.large ? 'Letra A+' : 'Letra A';
    }
    if (c) {
      c.setAttribute('aria-pressed', String(!!prefs.hc));
      c.textContent = prefs.hc ? 'Contraste+' : 'Contraste';
    }
  }

  applyPrefs();

  var bf = document.getElementById('btn-font');
  var bc = document.getElementById('btn-contrast');
  if (bf) {
    bf.addEventListener('click', function () {
      prefs.large = !prefs.large;
      savePrefs(prefs);
      applyPrefs();
    });
  }
  if (bc) {
    bc.addEventListener('click', function () {
      prefs.hc = !prefs.hc;
      savePrefs(prefs);
      applyPrefs();
    });
  }

  /* --- Menú móvil --- */
  var mb = document.getElementById('menu-btn');
  var ml = document.getElementById('main-nav');
  if (mb && ml) {
    mb.addEventListener('click', function () {
      var open = ml.classList.toggle('open');
      mb.setAttribute('aria-expanded', String(open));
      mb.textContent = open ? '✕ Cerrar' : '☰ Menú';
    });
  }

  /* --- Copiar teléfono --- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var txt = btn.getAttribute('data-copy');
      var msg = document.getElementById('copied');

      function done() {
        if (msg) {
          msg.textContent = '✓ Número copiado: ' + txt;
          setTimeout(function () { msg.textContent = ''; }, 4000);
        }
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(txt).then(done, function () {
          window.prompt('Copia el teléfono:', txt);
        });
      } else {
        window.prompt('Copia el teléfono:', txt);
      }
    });
  });

  /* --- Filtro de servicios --- */
  var fbtns = document.querySelectorAll('.filters button');
  if (fbtns.length) {
    fbtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var cat = b.getAttribute('data-filter');
        var count = 0;
        fbtns.forEach(function (x) {
          x.setAttribute('aria-pressed', String(x === b));
        });
        document.querySelectorAll('[data-cat]').forEach(function (card) {
          var show = cat === 'todos' || card.getAttribute('data-cat') === cat;
          card.hidden = !show;
          if (show) count++;
        });
        var st = document.getElementById('filter-status');
        if (st) {
          st.textContent = 'Mostrando ' + count + (count === 1 ? ' servicio.' : ' servicios.');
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

    var todayRow = document.querySelector('[data-day~="' + d + '"]');
    if (todayRow) todayRow.classList.add('today');

    // Lun-Jue: 09:00-14:00 (540-840) y 16:00-19:00 (960-1140)
    // Vie: 07:00-15:00 (420-900)
    var spans = (d >= 1 && d <= 4) ? [[540, 840], [960, 1140]] : (d === 5 ? [[420, 900]] : []);
    var isOpen = spans.some(function (s) { return mins >= s[0] && mins < s[1]; });

    document.querySelectorAll('.status').forEach(function (el) {
      el.textContent = isOpen ? '● Abierto ahora mismo' : '● Cerrado en este momento';
      el.classList.remove('open', 'shut');
      el.classList.add(isOpen ? 'open' : 'shut');
    });
  }

  /* --- Asistente inteligente de piezas y recambios --- */
  var partForm = document.getElementById('form-piezas');
  if (partForm) {
    var catalog = {
      frenos: {
        label: 'Pastillas y discos de freno',
        baseLow: 65,
        baseHigh: 210,
        tips: [
          'Comprueba si el chirrido aparece al frenar o si vibra el volante (señal típica de disco alabeado).',
          'Las marcas alternativas de primer equipo (Brembo, Bosch, TRW, ATE) suelen ofrecer mejor relación calidad-precio que el recambio oficial.'
        ]
      },
      aceite: {
        label: 'Aceite de motor y filtros',
        baseLow: 75,
        baseHigh: 165,
        tips: [
          'Revisa la norma exacta del aceite (por ejemplo 5W-30 C3 o 0W-20) según el motor y si lleva FAP/AdBlue.',
          'Cambiar filtro de aire y habitáculo a la vez evita forzar el caudalímetro y mejora el flujo en el interior.'
        ]
      },
      bateria: {
        label: 'Batería de arranque / Start-Stop',
        baseLow: 85,
        baseHigh: 230,
        tips: [
          'Si el coche tiene sistema Start-Stop, necesita batería EFB o AGM; poner una normal reduce su vida útil drásticamente.',
          'En muchos coches modernos conviene registrar la batería nueva en centralita para que el alternador cargue bien.'
        ]
      },
      embrague: {
        label: 'Kit de embrague (y bimasa si aplica)',
        baseLow: 240,
        baseHigh: 780,
        tips: [
          'El rango varía mucho según si el volante motor es monomasa o bimasa y si el coche es turismo o furgoneta.',
          'Un kit reconstruido o de marca fabricante (LuK, Valeo, Sachs) puede ahorrar bastante frente a recambio de concesionario.'
        ]
      },
      distribucion: {
        label: 'Kit de distribución + bomba de agua',
        baseLow: 210,
        baseHigh: 560,
        tips: [
          'Siempre que se cambia correa/cadena, se recomienda revisar o sustituir bomba de agua y tensores.',
          'Si tienes el código de motor o bastidor (VIN), podemos mirar la referencia exacta antes de pedirla.'
        ]
      },
      alternador: {
        label: 'Alternador o motor de arranque',
        baseLow: 110,
        baseHigh: 340,
        tips: [
          'En alternadores y arranques, la opción reconstruida certificada suele salir muy bien de precio con garantía.',
          'Antes de cambiar pieza, conviene comprobar tensión de batería, masa y caída de tensión.'
        ]
      },
      suspension: {
        label: 'Amortiguadores, copelas o brazos de suspensión',
        baseLow: 95,
        baseHigh: 360,
        tips: [
          'Los amortiguadores y silentblocks se suelen revisar por eje para mantener el coche equilibrado y alinear bien después.',
          'Los ruidos secos en badenes suelen venir de copelas, bieletas o tacos de estabilizadora.'
        ]
      },
      otra: {
        label: 'Otra pieza o avería a consultar',
        baseLow: 50,
        baseHigh: 320,
        tips: [
          'Indícanos el nombre exacto de la pieza o el código de avería (OBD) si lo tienes.',
          'Podemos comparar opciones económicas (recambio alternativo o desguace/reconstruido) según la urgencia y el uso del coche.'
        ]
      }
    };

    var tierFactor = {
      economica: { name: 'Opción económica (alternativa / desguace)', mult: 0.78 },
      equilibrada: { name: 'Calidad equilibrada (marca recambista)', mult: 1.0 },
      oem: { name: 'Tipo original / primera marca', mult: 1.25 }
    };

    partForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var coche = (document.getElementById('pz-coche').value || '').trim();
      var piezaKey = document.getElementById('pz-pieza').value;
      var detalle = (document.getElementById('pz-detalle').value || '').trim();
      var gamaKey = document.getElementById('pz-gama').value;

      var item = catalog[piezaKey] || catalog.otra;
      var tier = tierFactor[gamaKey] || tierFactor.equilibrada;

      var low = Math.round((item.baseLow * tier.mult) / 5) * 5;
      var high = Math.round((item.baseHigh * tier.mult) / 5) * 5;

      var resultBox = document.getElementById('pz-resultado');
      var titleEl = document.getElementById('pz-res-titulo');
      var priceEl = document.getElementById('pz-res-precio');
      var noteEl = document.getElementById('pz-res-nota');
      var tipsEl = document.getElementById('pz-res-tips');
      var waLink = document.getElementById('pz-wa-link');
      var fillFormBtn = document.getElementById('pz-pasar-form');

      if (resultBox && titleEl && priceEl && noteEl && tipsEl) {
        titleEl.textContent = item.label + (coche ? ' · ' + coche : '');
        priceEl.textContent = 'Orientación orientativa de pieza/kit: ~' + low + ' € – ' + high + ' €';
        noteEl.textContent =
          'Enfoque seleccionado: ' + tier.name +
          '. Es una estimación orientativa (sin mano de obra ni IVA) hasta confirmar referencia exacta por bastidor o matrícula.';

        tipsEl.innerHTML = '';
        item.tips.forEach(function (t) {
          var li = document.createElement('li');
          li.textContent = t;
          tipsEl.appendChild(li);
        });
        if (detalle) {
          var extraLi = document.createElement('li');
          extraLi.textContent = 'Nota añadida: "' + detalle + '".';
          tipsEl.appendChild(extraLi);
        }

        var msgText =
          'Hola Talleres Vizcaino, quiero consultar precio y disponibilidad de pieza:\n' +
          '• Vehículo: ' + (coche || 'Por indicar') + '\n' +
          '• Pieza: ' + item.label + (detalle ? ' (' + detalle + ')' : '') + '\n' +
          '• Preferencia: ' + tier.name;

        if (waLink) {
          waLink.href = buildWaUrl(msgText);
        }

        if (fillFormBtn) {
          fillFormBtn.onclick = function () {
            var tipoSel = document.getElementById('tipo');
            var msgArea = document.getElementById('mensaje');
            if (tipoSel) tipoSel.value = 'Presupuesto';
            if (msgArea) {
              msgArea.value =
                'Consulta de pieza: ' + item.label +
                (coche ? ' | Vehículo: ' + coche : '') +
                (detalle ? ' | Detalle: ' + detalle : '') +
                ' | Preferencia: ' + tier.name + '.';
              msgArea.focus();
            }
          };
        }

        resultBox.hidden = false;
      }
    });
  }

  /* --- Formulario de contacto / dudas --- */
  var form = document.getElementById('form-cita');
  if (form) {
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
        return v ? '' : 'Selecciona el motivo de tu consulta.';
      },
      mensaje: function (v) {
        return v.trim().length >= 8
          ? ''
          : 'Cuéntanos brevemente qué necesitas o qué le pasa al coche.';
      },
      aviso: function (v, el) {
        return el.checked ? '' : 'Debes marcar la casilla para poder enviar.';
      }
    };

    function checkField(el) {
      if (!rules[el.name]) return true;
      var msg = rules[el.name](el.value, el);
      var errEl = document.getElementById('err-' + el.name);
      if (errEl) errEl.textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      el.addEventListener('blur', function () { checkField(el); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      var ok = true;

      form.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (!checkField(el)) {
          ok = false;
          if (!firstInvalid) firstInvalid = el;
        }
      });

      if (!ok && firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var nombreVal = form.nombre.value.trim();
      var telVal = form.telefono.value.trim();
      var tipoVal = form.tipo.value;
      var msgVal = form.mensaje.value.trim();

      var box = document.getElementById('confirm');
      var nameSpan = document.getElementById('confirm-name');
      var waSend = document.getElementById('confirm-wa');

      if (box && nameSpan) {
        nameSpan.textContent = nombreVal;
        if (waSend) {
          waSend.href = buildWaUrl(
            'Hola Talleres Vizcaino, soy ' + nombreVal + ' (' + telVal + ').\n' +
            'Motivo: ' + tipoVal + '\n' +
            'Consulta: ' + msgVal
          );
        }
        box.hidden = false;
        box.focus();
      }
    });
  }

  /* --- Botón volver arriba --- */
  var up = document.getElementById('top');
  if (up) {
    window.addEventListener('scroll', function () {
      up.classList.toggle('show', window.scrollY > 420);
    }, { passive: true });

    up.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
