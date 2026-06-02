/* =============================================
   SÉRÉNITÉ — Interactive Behaviors
   ============================================= */

(function () {
  'use strict';

  let abortController = null;

  function init() {
    if (abortController) abortController.abort();
    abortController = new AbortController();
    const { signal } = abortController;

    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    // ── Navbar: scroll state ──────────────────────
    function updateNavbar() {
      if (window.scrollY > 60) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }
    window.addEventListener('scroll', updateNavbar, { passive: true, signal });
    updateNavbar();

    // ── Hamburger / Mobile Menu ───────────────────
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = document.querySelectorAll('.mobile-link, .btn-mobile');

    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
      });
    });

    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target)) {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
      }
    }, { signal });

    // ── Smooth scroll for anchor links ───────────
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const id = anchor.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement)
          .getPropertyValue('--nav-h')) || 76;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });

    // ── Intersection Observer: fade-in animations ──
    const animatedEls = document.querySelectorAll('.fade-up, .fade-left, .fade-right');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || 0);
        setTimeout(() => el.classList.add('visible'), delay);
        observer.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    animatedEls.forEach(el => observer.observe(el));

    // ── Active nav link highlight on scroll ──────
    const sections = document.querySelectorAll('section[id], div[id]');
    const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

    function setActiveNav() {
      let current = '';
      sections.forEach(section => {
        const sectionTop = section.offsetTop - 120;
        if (window.scrollY >= sectionTop) {
          current = section.getAttribute('id');
        }
      });
      navAnchors.forEach(a => {
        a.style.color = '';
        if (a.getAttribute('href') === '#' + current) {
          a.style.color = navbar.classList.contains('scrolled')
            ? 'var(--bark)'
            : 'var(--cream)';
        }
      });
    }
    window.addEventListener('scroll', setActiveNav, { passive: true, signal });

    // ── Subtle parallax on hero bg ────────────────
    const heroBg = document.querySelector('.hero-bg');
    if (heroBg && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (y < window.innerHeight) {
          heroBg.style.transform = `translateY(${y * 0.28}px)`;
        }
      }, { passive: true, signal });
    }
  }

  window.addEventListener('content-ready', init);
})();
