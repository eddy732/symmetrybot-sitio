(() => {
  'use strict';
  const transparencyPreference = document.querySelector('#reduce-transparency');
  const systemTransparency = matchMedia('(prefers-reduced-transparency: reduce)');
  let savedTransparency = null;
  try { savedTransparency = localStorage.getItem('symmetrybot-transparency'); } catch (_) { /* The visual control also works without storage. */ }
  function setTransparency(reduced) {
    document.documentElement.dataset.transparency = reduced ? 'reduced' : 'full';
    transparencyPreference.checked = reduced;
  }
  setTransparency(savedTransparency ? savedTransparency === 'reduced' : systemTransparency.matches);
  transparencyPreference.addEventListener('change', () => {
    savedTransparency = transparencyPreference.checked ? 'reduced' : 'full';
    setTransparency(transparencyPreference.checked);
    try { localStorage.setItem('symmetrybot-transparency', savedTransparency); } catch (_) { /* Keep the choice for this page. */ }
  });
  systemTransparency.addEventListener('change', event => {
    if (!savedTransparency) setTransparency(event.matches);
  });
  const conversation = document.querySelector('#demo-conversation');
  const nextButton = document.querySelector('#demo-next');
  const scene = document.querySelector('.product-scene');
  const stepButtons = [...document.querySelectorAll('[data-step]')];
  const steps = [
    {
      visitor: 'Quiero conocer los planes para mi negocio.',
      assistant: 'Puedo mostrarte el catálogo y ayudarte a preparar una cotización. ¿Quieres ver los planes?',
      action: 'Ver planes'
    },
    {
      visitor: 'Me interesa el plan Plus.',
      assistant: 'Plus incluye 2,000 respuestas, 120 minutos de audio y CRM. La mensualidad es RD$5,990 y la implementación RD$6,500. Puedo preparar un resumen para cotizar.',
      action: 'Revisar cotización'
    },
    {
      visitor: 'Quiero revisar la cotización antes de recibirla.',
      assistant: 'En el prototipo de WhatsApp se solicitan nombre y negocio, se muestra el resumen y se pide pulsar «Enviar PDF». Ese paso confirma el envío del documento.',
      action: 'Ver intervención humana'
    },
    {
      visitor: 'Prefiero hablar con un asesor.',
      assistant: 'La conversación automática se pausa cuando solicitas un asesor o responde el propietario. El equipo puede continuar desde WhatsApp Business y reactivar el asistente cuando corresponda.',
      action: 'Volver al inicio'
    }
  ];
  let activeStep = 0;
  function showStep(index) {
    activeStep = index;
    const step = steps[index];
    const visitor = document.createElement('p');
    visitor.className = 'bubble visitor';
    visitor.textContent = step.visitor;
    const assistant = document.createElement('p');
    assistant.className = 'bubble assistant';
    assistant.textContent = step.assistant;
    conversation.replaceChildren(visitor, assistant);
    nextButton.textContent = step.action;
    scene.dataset.stage = String(index);
    stepButtons.forEach((button, stepIndex) => button.setAttribute('aria-pressed', String(index === stepIndex)));
  }
  stepButtons.forEach(button => button.addEventListener('click', () => showStep(Number(button.dataset.step))));
  nextButton.addEventListener('click', () => showStep((activeStep + 1) % steps.length));
  document.querySelector('#demo-reset').addEventListener('click', () => showStep(0));
  const dock = document.querySelector('.dock');
  const dockSelection = dock.querySelector('.dock-selection');
  const dockLinks = [...dock.querySelectorAll('a[href^="#"]')];
  let highlightedLink = null;
  function highlightDock(link) {
    highlightedLink = link;
    if (!link) {
      dockSelection.style.opacity = '0';
      return;
    }
    dockSelection.style.width = `${link.offsetWidth}px`;
    dockSelection.style.height = `${link.offsetHeight}px`;
    dockSelection.style.transform = `translate(${link.offsetLeft}px, ${link.offsetTop}px)`;
    dockSelection.style.opacity = '1';
  }
  function restoreDock() {
    highlightDock(dock.querySelector('a[aria-current="location"]'));
  }
  dockLinks.forEach(link => {
    link.addEventListener('pointerenter', () => highlightDock(link));
    link.addEventListener('focus', () => highlightDock(link));
    link.addEventListener('click', () => {
      dockLinks.forEach(item => item.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'location');
      highlightDock(link);
    });
  });
  dock.addEventListener('pointerleave', restoreDock);
  dock.addEventListener('focusout', event => {
    if (!dock.contains(event.relatedTarget)) restoreDock();
  });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => highlightDock(highlightedLink)).observe(dock);
  }
  document.fonts.ready.then(() => {
    highlightDock(highlightedLink);
    dock.dataset.ready = '';
  });
  document.querySelectorAll('.glass').forEach(surface => {
    let frame = 0;
    surface.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty('--glass-x', `${(event.clientX - rect.left) / rect.width * 100}%`);
        surface.style.setProperty('--glass-y', `${(event.clientY - rect.top) / rect.height * 100}%`);
      });
    });
    surface.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      surface.style.removeProperty('--glass-x');
      surface.style.removeProperty('--glass-y');
    });
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of dockLinks) {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
        restoreDock();
      }
    }, { rootMargin: '-10% 0px -55% 0px' });
    dockLinks.forEach(link => observer.observe(document.querySelector(link.hash)));
    observer.observe(document.querySelector('#inicio'));
  }
  // Keep previously shared links usable after the update.
  const aliases = {
    '#demo': '#inicio',
    '#soluciones': '#prototipo',
    '#como-funciona': '#arquitectura',
    '#caso-practico': '#prototipo'
  };
  function resolveLegacyLink() {
    if (location.hash.startsWith('#privacidad')) {
      location.replace('privacidad.html');
      return;
    }
    const target = aliases[location.hash];
    if (target) {
      history.replaceState(null, '', target);
      document.querySelector(target).scrollIntoView();
    }
  }
  window.addEventListener('hashchange', resolveLegacyLink);
  resolveLegacyLink();
})();
