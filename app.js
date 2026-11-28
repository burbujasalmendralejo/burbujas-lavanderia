/**
 * BURBUJAS LAVANDERÍA — Interacciones ligeras, accesibles y sin dependencias
 * 100 % compatible con alojamiento estático en GitHub Pages.
 */
(() => {
  'use strict';

  // Configuración centralizada (fácil de actualizar con teléfono/WhatsApp definitivos)
  const CONFIG = {
    email: 'burbujasalmendralejo@gmail.com',
    formEndpoint: 'https://formsubmit.co/ajax/burbujasalmendralejo@gmail.com',
    phone: '',      // Ejemplo: '+34 924 00 00 00' (dejar vacío '' para mantener oculto)
    whatsapp: '',   // Ejemplo: '34600000000' (solo dígitos con prefijo país; dejar '' para ocultar)
    timezone: 'Europe/Madrid'
  };

  const SECTOR_PLACEHOLDERS = {
    'Hotel o alojamiento': 'Ej. Sábanas, fundas nórdicas y toallas para 25 habitaciones con rotación cada 2 días.',
    'Clínica o centro sanitario': 'Ej. Uniformes, batas y ropa de camilla para clínica con recogida 2 veces por semana.',
    'Restaurante u hostelería': 'Ej. Mantelería, servilletas y textiles de cocina para servicios de fin de semana.',
    'Otro negocio': 'Ej. Toallas o uniformidad corporativa indicando cantidad aproximada y frecuencia.'
  };

  document.documentElement.classList.add('js-ready');

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

  // Anunciador discreto accesible (screen readers)
  const statusAnnouncer = document.getElementById('anuncio-estado');
  const announce = (message) => {
    if (!statusAnnouncer) return;
    statusAnnouncer.textContent = '';
    window.requestAnimationFrame(() => {
      statusAnnouncer.textContent = message;
    });
  };

  /* ------------------------------------------------------------------------
     1. Cabecera con borde sutil al hacer scroll + menú móvil accesible
     ------------------------------------------------------------------------ */
  const header = document.getElementById('cabecera');
  const navToggle = document.querySelector('.nav-toggle');
  const mobileNav = document.getElementById('menu-movil');

  const updateHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  if (navToggle && mobileNav) {
    const closeMobileNav = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Abrir menú de navegación');
      mobileNav.hidden = true;
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Abrir menú de navegación' : 'Cerrar menú de navegación');
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeMobileNav();
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Revelado sutil de secciones e indicador activo en navegación
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  const navLinks = Array.from(document.querySelectorAll('.nav-list a'));
  const observedSections = Array.from(document.querySelectorAll('main > section[id]'));

  if ('IntersectionObserver' in window && observedSections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === activeId);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    observedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Estado del horario en hora local de Almendralejo (Europe/Madrid)
     ------------------------------------------------------------------------ */
  const updateScheduleStatus = () => {
    const statusPill = document.getElementById('estado-horario');
    const scheduleRows = document.querySelectorAll('#lista-horario .schedule-row');
    if (!statusPill) return;

    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('es-ES', {
        timeZone: CONFIG.timezone,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(now);

      const weekdayMap = { lun: 1, mar: 2, mié: 3, mie: 3, jue: 4, vie: 5, sáb: 6, sab: 6, dom: 0 };
      const rawDay = (parts.find((p) => p.type === 'weekday')?.value || '').toLowerCase().replace('.', '');
      const dayNum = weekdayMap[rawDay] ?? now.getDay();
      const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
      const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
      const totalMinutes = hour * 60 + minute;

      scheduleRows.forEach((row) => {
        const rowDay = Number(row.dataset.day);
        const isToday = dayNum === rowDay || (rowDay === 6 && (dayNum === 6 || dayNum === 0));
        row.classList.toggle('is-today', isToday);
      });

      const isWeekday = dayNum >= 1 && dayNum <= 5;
      const inMorning = totalMinutes >= 8 * 60 && totalMinutes < 14 * 60;
      const inAfternoon = totalMinutes >= 16 * 60 && totalMinutes < 18 * 60;

      if (isWeekday && (inMorning || inAfternoon)) {
        statusPill.textContent = 'Abierto ahora';
        statusPill.classList.add('is-open');
        statusPill.classList.remove('is-closed');
        return;
      }

      let closedText = 'Cerrado · Abre lunes 08:00';
      if (isWeekday) {
        if (totalMinutes < 8 * 60) {
          closedText = 'Cerrado · Abre hoy 08:00';
        } else if (totalMinutes >= 14 * 60 && totalMinutes < 16 * 60) {
          closedText = 'Cerrado · Abre 16:00';
        } else if (dayNum < 5) {
          closedText = 'Cerrado · Abre mañana 08:00';
        }
      }

      statusPill.textContent = closedText;
      statusPill.classList.add('is-closed');
      statusPill.classList.remove('is-open');
    } catch {
      statusPill.textContent = 'Lunes a viernes';
    }
  };

  updateScheduleStatus();

  /* ------------------------------------------------------------------------
     4. Activación segura de Teléfono / WhatsApp solo si existen en CONFIG
     ------------------------------------------------------------------------ */
  const phoneRow = document.getElementById('fila-telefono');
  const phoneEl = document.getElementById('dato-telefono');
  if (phoneRow && phoneEl && CONFIG.phone.trim()) {
    const cleanPhone = CONFIG.phone.trim();
    const telLink = document.createElement('a');
    telLink.href = `tel:${cleanPhone.replace(/\s+/g, '')}`;
    telLink.textContent = cleanPhone;
    phoneEl.replaceChildren(telLink);
    phoneRow.hidden = false;
  }

  const whatsappRow = document.getElementById('fila-whatsapp');
  const whatsappEl = document.getElementById('dato-whatsapp');
  const cleanWhatsapp = CONFIG.whatsapp.replace(/\D+/g, '');
  if (whatsappRow && whatsappEl && cleanWhatsapp) {
    const waLink = document.createElement('a');
    waLink.href = `https://wa.me/${cleanWhatsapp}`;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.textContent = `+${cleanWhatsapp}`;
    whatsappEl.replaceChildren(waLink);
    whatsappRow.hidden = false;
  }

  /* ------------------------------------------------------------------------
     5. Copiar correo electrónico con micro-feedback robusto
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('btn-copiar-email');
  if (copyEmailBtn) {
    const baseLabel = 'Copiar';
    let copyTimer = null;

    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || CONFIG.email;
      try {
        await navigator.clipboard.writeText(email);
        if (copyTimer) window.clearTimeout(copyTimer);
        copyEmailBtn.textContent = 'Copiado';
        copyEmailBtn.classList.add('is-copied');
        announce('Correo electrónico copiado al portapapeles.');
        copyTimer = window.setTimeout(() => {
          copyEmailBtn.textContent = baseLabel;
          copyEmailBtn.classList.remove('is-copied');
          copyTimer = null;
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Conexión inteligente de sectores -> preselección en formulario
     ------------------------------------------------------------------------ */
  const quoteForm = document.getElementById('form-presupuesto');
  const sectorSelect = document.getElementById('sector');
  const notesField = document.getElementById('notas');
  const confirmationBox = document.getElementById('confirmacion-presupuesto');

  const updateNotesPlaceholder = (sectorValue) => {
    if (!notesField) return;
    notesField.placeholder =
      SECTOR_PLACEHOLDERS[sectorValue] ||
      'Ej. Sábanas y toallas para 20 habitaciones, o mantelería para servicio de fin de semana.';
  };

  if (sectorSelect) {
    sectorSelect.addEventListener('change', () => {
      updateNotesPlaceholder(sectorSelect.value);
    });
  }

  let highlightTimer = null;
  document.querySelectorAll('.sector-action[data-sector]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!sectorSelect || !quoteForm) return;
      event.preventDefault();

      const targetSector = link.dataset.sector || '';
      if (confirmationBox && !confirmationBox.hidden) {
        confirmationBox.hidden = true;
        quoteForm.hidden = false;
      }

      sectorSelect.value = targetSector;
      sectorSelect.removeAttribute('aria-invalid');
      updateNotesPlaceholder(targetSector);

      const quoteSection = document.getElementById('presupuestos');
      if (quoteSection) {
        quoteSection.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      }

      if (highlightTimer) window.clearTimeout(highlightTimer);
      sectorSelect.classList.add('is-highlighted');
      highlightTimer = window.setTimeout(() => {
        sectorSelect.classList.remove('is-highlighted');
        highlightTimer = null;
      }, 1500);

      announce(`Sector ${targetSector} preseleccionado en el formulario de presupuesto.`);
    });
  });

  /* ------------------------------------------------------------------------
     7. Formulario de solicitud de presupuesto (envío automático real + respaldo)
     ------------------------------------------------------------------------ */
  const formError = document.getElementById('form-error');
  const submitBtn = document.getElementById('btn-enviar-formulario');
  const confirmBadge = document.getElementById('confirmacion-etiqueta');
  const confirmTitle = document.getElementById('confirmacion-titulo');
  const confirmMessage = document.getElementById('confirmacion-mensaje');
  const fallbackActions = document.getElementById('acciones-respaldo');
  const summaryBox = document.getElementById('resumen-presupuesto');
  const mailtoBtn = document.getElementById('btn-enviar-correo');
  const gmailBtn = document.getElementById('btn-enviar-gmail');
  const whatsappBtn = document.getElementById('btn-enviar-whatsapp');
  const copySummaryBtn = document.getElementById('btn-copiar-resumen');
  const editRequestBtn = document.getElementById('btn-editar-solicitud');

  let lastSummaryText = '';
  let summaryCopyTimer = null;

  if (quoteForm && confirmationBox && summaryBox) {
    const requiredFields = [quoteForm.empresa, quoteForm.sector, quoteForm.contacto];

    requiredFields.forEach((field) => {
      const clearInvalid = () => {
        if (field.value.trim()) {
          field.removeAttribute('aria-invalid');
          field.removeAttribute('aria-describedby');
          const stillInvalid = requiredFields.some((f) => f.getAttribute('aria-invalid') === 'true');
          if (!stillInvalid && formError) {
            formError.hidden = true;
          }
        }
      };
      field.addEventListener('input', clearInvalid);
      field.addEventListener('change', clearInvalid);
    });

    quoteForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const empresa = quoteForm.empresa.value.trim();
      const sector = quoteForm.sector.value.trim();
      const contacto = quoteForm.contacto.value.trim();
      const frecuencia = quoteForm.frecuencia.value.trim();
      const notas = quoteForm.notas.value.trim();
      const honeypot = quoteForm._honey ? quoteForm._honey.value.trim() : '';
      const servicios = Array.from(quoteForm.querySelectorAll('input[name="servicios"]:checked'))
        .map((input) => input.value);

      if (honeypot) return;

      const missing = requiredFields.filter((f) => !f.value.trim());
      if (missing.length) {
        requiredFields.forEach((f) => {
          if (!f.value.trim()) {
            f.setAttribute('aria-invalid', 'true');
            f.setAttribute('aria-describedby', 'form-error');
          } else {
            f.removeAttribute('aria-invalid');
            f.removeAttribute('aria-describedby');
          }
        });
        if (formError) {
          formError.textContent = 'Por favor, completa el nombre de la empresa, el sector y un dato de contacto.';
          formError.hidden = false;
        }
        missing[0].focus();
        return;
      }

      if (formError) formError.hidden = true;
      requiredFields.forEach((f) => {
        f.removeAttribute('aria-invalid');
        f.removeAttribute('aria-describedby');
      });

      const servicesLabel = servicios.length ? servicios.join(', ') : 'A consultar';
      lastSummaryText = [
        'Solicitud de presupuesto — BURBUJAS LAVANDERÍA',
        `Empresa: ${empresa}`,
        `Sector: ${sector}`,
        `Servicios: ${servicesLabel}`,
        `Frecuencia estimada: ${frecuencia}`,
        `Contacto: ${contacto}`,
        notas ? `Detalles: ${notas}` : null
      ]
        .filter(Boolean)
        .join('\n');

      summaryBox.textContent = lastSummaryText;

      const subjectText = `Nuevo presupuesto — ${empresa} (${sector})`;
      const bodyText = `Hola equipo de Burbujas Lavandería,\n\nMe gustaría solicitar un presupuesto sin compromiso con los siguientes datos:\n\n${lastSummaryText}\n\nMuchas gracias.`;

      if (mailtoBtn) {
        mailtoBtn.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
      }
      if (gmailBtn) {
        gmailBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONFIG.email)}&su=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
      }
      if (whatsappBtn && cleanWhatsapp) {
        whatsappBtn.href = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(bodyText)}`;
        whatsappBtn.hidden = false;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando solicitud...';
      }

      const payload = {
        Empresa: empresa,
        Sector: sector,
        Servicios: servicesLabel,
        'Frecuencia estimada': frecuencia,
        Contacto: contacto,
        Detalles: notas || 'Sin detalles adicionales',
        _subject: subjectText,
        _template: 'table',
        _captcha: 'false'
      };

      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto)) {
        payload._replyto = contacto;
      }

      let deliveredAutomatically = false;
      const isPublicOrigin = window.location.protocol === 'https:' || window.location.protocol === 'http:';

      if (isPublicOrigin && CONFIG.formEndpoint) {
        try {
          const response = await fetch(CONFIG.formEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify(payload)
          });
          const data = await response.json().catch(() => ({}));
          if (response.ok && (data.success === 'true' || data.success === true)) {
            deliveredAutomatically = true;
          }
        } catch {
          deliveredAutomatically = false;
        }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar solicitud de presupuesto';
      }

      if (deliveredAutomatically) {
        if (confirmBadge) confirmBadge.textContent = 'Enviado automáticamente';
        if (confirmTitle) confirmTitle.textContent = 'Solicitud enviada correctamente';
        if (confirmMessage) {
          confirmMessage.textContent = `Hemos recibido tu solicitud en ${CONFIG.email}. Te responderemos con tu presupuesto personalizado en horario laboral de lunes a viernes.`;
        }
        if (fallbackActions) fallbackActions.hidden = true;
        announce('Solicitud de presupuesto enviada correctamente a Burbujas Lavandería.');
      } else {
        if (confirmBadge) confirmBadge.textContent = 'Envío alternativo rápido';
        if (confirmTitle) confirmTitle.textContent = 'Solicitud preparada para enviar';
        if (confirmMessage) {
          confirmMessage.textContent = `No se pudo completar el envío automático en este momento. Puedes remitirla al instante a ${CONFIG.email} desde cualquiera de estas opciones:`;
        }
        if (fallbackActions) fallbackActions.hidden = false;
        announce('Solicitud preparada. Elige cómo deseas enviarla.');
      }

      quoteForm.hidden = true;
      confirmationBox.hidden = false;
      confirmationBox.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' });
      confirmationBox.focus({ preventScroll: true });
    });

    if (copySummaryBtn) {
      const baseSummaryLabel = 'Copiar resumen de solicitud';
      copySummaryBtn.addEventListener('click', async () => {
        if (!lastSummaryText) return;
        try {
          await navigator.clipboard.writeText(lastSummaryText);
          if (summaryCopyTimer) window.clearTimeout(summaryCopyTimer);
          copySummaryBtn.textContent = 'Resumen copiado al portapapeles';
          announce('Resumen de solicitud copiado al portapapeles.');
          summaryCopyTimer = window.setTimeout(() => {
            copySummaryBtn.textContent = baseSummaryLabel;
            summaryCopyTimer = null;
          }, 2200);
        } catch {
          copySummaryBtn.textContent = 'No se pudo copiar automáticamente';
        }
      });
    }

    if (editRequestBtn) {
      editRequestBtn.addEventListener('click', () => {
        confirmationBox.hidden = true;
        quoteForm.hidden = false;
        quoteForm.empresa.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Diálogo nativo de Aviso legal y privacidad
     ------------------------------------------------------------------------ */
  const legalDialog = document.getElementById('modal-legal');
  const openLegalBtn = document.getElementById('btn-abrir-legal');
  const closeLegalBtn = document.getElementById('btn-cerrar-legal');

  if (legalDialog && openLegalBtn && closeLegalBtn && typeof legalDialog.showModal === 'function') {
    openLegalBtn.addEventListener('click', () => {
      legalDialog.showModal();
    });

    closeLegalBtn.addEventListener('click', () => {
      legalDialog.close();
    });

    legalDialog.addEventListener('click', (event) => {
      if (event.target === legalDialog) {
        legalDialog.close();
      }
    });

    legalDialog.addEventListener('close', () => {
      openLegalBtn.focus();
    });
  }

  /* ------------------------------------------------------------------------
     9. Año dinámico en el pie de página
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('anio-actual');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
