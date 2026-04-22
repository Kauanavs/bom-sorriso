/**
 * CLÍNICA BOM SORRISO — script.js
 * Versão 2.0 | Produção
 *
 * Módulos:
 *  1. ScrollProgress    — barra de progresso de leitura
 *  2. Header            — efeito scroll + link ativo
 *  3. MobileNav         — toggle do menu mobile
 *  4. ScrollAnimations  — IntersectionObserver para data-animate
 *  5. PhoneMask         — máscara de telefone
 *  6. FormValidation    — validação e envio do formulário
 *  7. SmoothScroll      — scroll suave polyfill
 *  8. CountUp           — anima números no Hero ao entrar na tela
 *  9. Init              — inicializa tudo após DOM pronto
 */

'use strict';

/* ============================================================
   UTILITÁRIOS
   ============================================================ */

const $ = (selector, ctx = document) => ctx.querySelector(selector);
const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

/** Throttle simples para eventos de scroll/resize */
function throttle(fn, wait = 16) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= wait) {
      last = now;
      fn(...args);
    }
  };
}


/* ============================================================
   1. SCROLL PROGRESS BAR
   ============================================================ */
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  document.body.prepend(bar);

  const update = throttle(() => {
    const scrolled  = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct       = maxScroll > 0 ? (scrolled / maxScroll) * 100 : 0;
    bar.style.width = pct.toFixed(2) + '%';
    bar.setAttribute('aria-valuenow', Math.round(pct));
  });

  window.addEventListener('scroll', update, { passive: true });
}


/* ============================================================
   2. HEADER — scroll state + active link
   ============================================================ */
function initHeader() {
  const header = $('#header');
  if (!header) return;

  /* Scroll state */
  const onScroll = throttle(() => {
    header.classList.toggle('scrolled', window.scrollY > 48);
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Executa imediatamente caso a página já esteja com scroll

  /* Link ativo baseado em seção visível */
  const navLinks = $$('.nav__link[href^="#"]');
  if (!navLinks.length) return;

  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === id);
        });
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach(s => sectionObserver.observe(s));
}


/* ============================================================
   3. MOBILE NAV — toggle com animação clip-path
   ============================================================ */
function initMobileNav() {
  const hamburger = $('#hamburger');
  const mobileNav = $('#mobileNav');
  if (!hamburger || !mobileNav) return;

  const closeLinks = $$('[data-mobile-close]');
  let isOpen = false;

  function toggle(open) {
    isOpen = open;
    hamburger.classList.toggle('is-open', open);
    mobileNav.classList.toggle('is-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    mobileNav.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => toggle(!isOpen));

  closeLinks.forEach(link => {
    link.addEventListener('click', () => toggle(false));
  });

  /* Fechar com ESC */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) toggle(false);
  });
}


/* ============================================================
   4. SCROLL ANIMATIONS — IntersectionObserver
   ============================================================ */
function initScrollAnimations() {
  const elements = $$('[data-animate]');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const el    = entry.target;
        const delay = el.dataset.delay || 0;

        setTimeout(() => {
          el.classList.add('is-visible');
        }, Number(delay));

        observer.unobserve(el);
      });
    },
    {
      threshold:  0.1,
      rootMargin: '0px 0px -50px 0px',
    }
  );

  elements.forEach(el => observer.observe(el));
}


/* ============================================================
   5. PHONE MASK
   ============================================================ */
function initPhoneMask() {
  const input = $('#tel');
  if (!input) return;

  input.addEventListener('input', e => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 11);

    if (raw.length <= 10) {
      raw = raw.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3');
    } else {
      raw = raw.replace(/^(\d{2})(\d{5})(\d{0,4})$/, '($1) $2-$3');
    }

    e.target.value = raw.replace(/-$/, '');
  });
}


/* ============================================================
   6. FORM VALIDATION
   ============================================================ */
function initFormValidation() {
  const submitBtn   = $('#formSubmit');
  const formWrap    = $('#formWrap');
  const formSuccess = $('#formSuccess');
  if (!submitBtn) return;

  function setError(groupId, msg, hasError) {
    const group = $(`#group-${groupId}`);
    if (!group) return;
    group.classList.toggle('has-error', hasError);
    const errEl = group.querySelector('.form__error-msg');
    if (errEl) errEl.textContent = hasError ? msg : '';
    return hasError;
  }

  function clearError(groupId) {
    setError(groupId, '', false);
  }

  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function isValidPhone(v) {
    return v.replace(/\D/g, '').length >= 10;
  }

  /* Limpar erro ao digitar */
  [['nome', 'nome'], ['tel', 'telefone'], ['email', 'email']].forEach(([inputId, groupId]) => {
    const el = $(`#${inputId}`);
    if (el) el.addEventListener('input', () => clearError(groupId));
  });

  submitBtn.addEventListener('click', () => {
    const nome  = ($('#nome')?.value || '').trim();
    const tel   = ($('#tel')?.value  || '').trim();
    const email = ($('#email')?.value || '').trim();

    const erros = [
      setError('nome',     'Por favor, informe seu nome completo.', nome.length < 2),
      setError('telefone', 'Informe um telefone com DDD válido.',   !isValidPhone(tel)),
      setError('email',    'Informe um e-mail válido.',             !isValidEmail(email)),
    ];

    if (erros.some(Boolean)) return;

    /* UI loading */
    submitBtn.textContent = '⏳ Enviando...';
    submitBtn.disabled    = true;

    /*
     * Aqui você conecta ao backend real:
     *
     * fetch('/api/agendamento', {
     *   method: 'POST',
     *   headers: { 'Content-Type': 'application/json' },
     *   body: JSON.stringify({ nome, tel, email }),
     * })
     * .then(r => r.json())
     * .then(() => showSuccess())
     * .catch(() => { submitBtn.textContent = 'Tentar novamente'; submitBtn.disabled = false; });
     */

    /* Simulação de envio (remova no backend real) */
    setTimeout(showSuccess, 1400);
  });

  function showSuccess() {
    if (formWrap)    formWrap.style.display    = 'none';
    if (formSuccess) formSuccess.style.display = 'block';
  }
}


/* ============================================================
   7. SMOOTH SCROLL — polyfill para hrefs âncora
   ============================================================ */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const headerH = $('#header')?.offsetHeight ?? 80;
      const top     = target.getBoundingClientRect().top + window.scrollY - headerH - 8;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}


/* ============================================================
   8. COUNT-UP — anima os números do Hero
   ============================================================ */
function initCountUp() {
  const counters = $$('[data-countup]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const el      = entry.target;
        const target  = parseFloat(el.dataset.countup);
        const suffix  = el.dataset.suffix || '';
        const prefix  = el.dataset.prefix || '';
        const decimals = String(target).includes('.') ? 1 : 0;
        const duration = 1800; // ms
        const start    = performance.now();

        function step(now) {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          /* Easing out quart */
          const ease = 1 - Math.pow(1 - progress, 4);
          const value = (target * ease).toFixed(decimals);
          el.textContent = prefix + value + suffix;
          if (progress < 1) requestAnimationFrame(step);
        }

        requestAnimationFrame(step);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(el => observer.observe(el));
}


/* ============================================================
   9. INIT — ponto de entrada
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initHeader();
  initMobileNav();
  initScrollAnimations();
  initPhoneMask();
  initFormValidation();
  initSmoothScroll();
  initCountUp();

  console.log('%c✅ Bom Sorriso — scripts carregados', 'color:#1a6ebd;font-weight:bold;font-size:13px');
});
