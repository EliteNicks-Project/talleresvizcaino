/* ==========================================================================
   TALLERES VIZCAÍNO - MÉRIDA | JAVASCRIPT & ANIMACIONES SCROLL
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Barra de progreso de scroll y sombra en Header
  const progressBar = document.getElementById('scrollProgress');
  const mainHeader = document.querySelector('.header');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (progressBar && docHeight > 0) {
      const scrollPercent = (scrollTop / docHeight) * 100;
      progressBar.style.width = `${scrollPercent}%`;
    }
    if (mainHeader) {
      if (scrollTop > 30) {
        mainHeader.classList.add('scrolled');
      } else {
        mainHeader.classList.remove('scrolled');
      }
    }
  }, { passive: true });

  // 2. Sistema de Animaciones al hacer Scroll (Scroll Reveal)
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  // 3. Menú Hamburguesa Responsive
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = mobileToggle.querySelector('i');
      if (navMenu.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-xmark');
      } else {
        icon.classList.remove('fa-xmark');
        icon.classList.add('fa-bars');
      }
    });
  }

  // 4. Carga diferida (Lazy Load) del Mapa de Google Maps en Mérida
  const lazyMapContainer = document.getElementById('lazyMap');
  const loadMapBtn = document.getElementById('loadMapBtn');

  function injectGoogleMap(container) {
    if (!container || container.dataset.loaded === 'true') return;
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.google.com/maps?q=Talleres+Vizcaino,+Av.+de+Felipe+VI,+70,+06800+Mérida,+Badajoz&output=embed';
    iframe.title = 'Ubicación de Talleres Vizcaíno en Av. de Felipe VI, 70, Mérida';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    container.innerHTML = '';
    container.appendChild(iframe);
    container.dataset.loaded = 'true';
  }

  if (lazyMapContainer) {
    if (loadMapBtn) {
      loadMapBtn.addEventListener('click', () => injectGoogleMap(lazyMapContainer));
    }

    if ('IntersectionObserver' in window) {
      const mapObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            injectGoogleMap(lazyMapContainer);
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '200px' });

      mapObserver.observe(lazyMapContainer);
    }
  }

  // 5. Envío de Formularios sin backend (Web3Forms)
  const contactForms = document.querySelectorAll('.vizcaino-form');

  contactForms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const statusBox = form.querySelector('.form-status');
      const originalBtnHTML = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando solicitud...';

      const formData = new FormData(form);

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        const data = await response.json();

        if (response.ok && (data.success || response.status === 200)) {
          statusBox.className = 'form-status success';
          statusBox.innerHTML = '<i class="fa-solid fa-circle-check"></i> <strong>¡Solicitud enviada!</strong> Nos pondremos en contacto contigo lo antes posible. Si es urgente, llámanos o escríbenos por WhatsApp al <strong>618 34 89 30</strong>.';
          form.reset();
        } else {
          throw new Error(data.message || 'Error al procesar el envío.');
        }
      } catch (error) {
        statusBox.className = 'form-status error';
        statusBox.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> No se pudo enviar automáticamente (revisa la clave de Web3Forms). Puedes llamarnos o escribirnos por WhatsApp directamente al <strong>618 34 89 30</strong>.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    });
  });

  // 6. Año actual automático en el Footer
  const yearSpan = document.getElementById('currentYear');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});
