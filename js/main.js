/**
 * main.js — Глобальный JS: Header scroll, Burger menu, Fade-in animations
 */

// ─── Header sticky scroll ─────────────────────────────────
function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const isTransparent = header.classList.contains('header-transparent');

  function updateHeader() {
    if (!isTransparent) return;
    if (window.scrollY > 60) {
      header.classList.add('header-scrolled');
    } else {
      header.classList.remove('header-scrolled');
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
}

// ─── Mobile burger menu ───────────────────────────────────
function initBurger() {
  const burger = document.querySelector('.header-burger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!burger || !mobileNav) return;

  burger.addEventListener('click', () => {
    const isOpen = burger.classList.toggle('is-active');
    if (isOpen) {
      mobileNav.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    } else {
      closeMobileNav();
    }
  });

  // Close on nav link click
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  function closeMobileNav() {
    burger.classList.remove('is-active');
    mobileNav.classList.remove('is-open');
    document.body.style.overflow = '';
  }
}

// ─── Fade-in on scroll (IntersectionObserver) ────────────
function initFadeIn() {
  const elements = document.querySelectorAll('.fade-up');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

// ─── Smooth anchor scroll ─────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const headerHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--header-height')
      ) || 90;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

// ─── Active nav highlight ─────────────────────────────────
function initActiveNav() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.header-nav a, .mobile-nav a').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === currentPath || (currentPath === 'index.html' && href === 'index.html')) {
      link.classList.add('nav-active');
    }
  });
}

// ─── Init all ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initBurger();
  initFadeIn();
  initSmoothScroll();
  initActiveNav();
});
