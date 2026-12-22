/* ============================================================
   biosainfo - Interactive JavaScript
   ============================================================ */

(function() {
  'use strict';

  // ============================================================
  // DOM Elements
  // ============================================================
  const nav = document.querySelector('.nav');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const heroStats = document.querySelectorAll('.stat-value[data-count]');
  const revealElements = document.querySelectorAll('.reveal');
  const contactForm = document.querySelector('.contact-form');

  // ============================================================
  // Mobile Navigation Toggle
  // ============================================================
  function initMobileNav() {
    if (!navToggle || !navLinks) return;

    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  // ============================================================
  // Nav Scroll Effect
  // ============================================================
  function initNavScroll() {
    if (!nav) return;

    let lastScroll = 0;
    const threshold = 50;

    window.addEventListener('scroll', () => {
      const currentScroll = window.scrollY;

      if (currentScroll > threshold) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }

      lastScroll = currentScroll;
    }, { passive: true });
  }

  // ============================================================
  // Counter Animation for Hero Stats
  // ============================================================
  function animateCounter(element) {
    const target = parseInt(element.dataset.count, 10);
    const duration = 2000;
    const startTime = performance.now();
    const startValue = 0;

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing: easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.floor(eased * target);

      element.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      }
    }

    requestAnimationFrame(updateCounter);
  }

  function initCounterObserver() {
    if (!heroStats.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5, rootMargin: '0px 0px -50px 0px' });

    heroStats.forEach(stat => observer.observe(stat));
  }

  // ============================================================
  // Scroll Reveal Animations
  // ============================================================
  function initScrollReveal() {
    if (!revealElements.length) return;

    // Add reveal classes to elements that should animate
    const animatedElements = document.querySelectorAll(
      '.section-header, .project-card, .idea-card, .about-content, .about-visual, .contact-item, .contact-form'
    );

    animatedElements.forEach((el, index) => {
      el.classList.add('reveal');
      // Stagger delays
      const delayClass = `reveal-delay-${Math.min((index % 6) + 1, 6)}`;
      el.classList.add(delayClass);
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  // ============================================================
  // Smooth Scroll for Anchor Links
  // ============================================================
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          const navHeight = nav?.offsetHeight || 72;
          const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          // Update URL without scrolling
          history.pushState(null, '', targetId);
        }
      });
    });
  }

  // ============================================================
  // Active Nav Link on Scroll
  // ============================================================
  function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinksList = document.querySelectorAll('.nav-links a[href^="#"]');

    if (!sections.length || !navLinksList.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinksList.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, {
      rootMargin: '-80px 0px -60% 0px',
      threshold: 0.1
    });

    sections.forEach(section => observer.observe(section));
  }

  // ============================================================
  // Contact Form Handling
  // ============================================================
  function initContactForm() {
    if (!contactForm) return;

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalContent = submitBtn.innerHTML;

      // Show loading state
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
          <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round">
            <animateTransform attributeName="transform" type="rotate" dur="1s" from="0 12 12" to="360 12 12" repeatCount="indefinite"/>
          </path>
        </svg>
        Sending...
      `;

      try {
        const formData = new FormData(contactForm);
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          submitBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Sent!
          `;
          submitBtn.style.background = 'var(--gradient-primary)';
          contactForm.reset();

          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalContent;
            submitBtn.style.background = '';
          }, 3000);
        } else {
          throw new Error('Form submission failed');
        }
      } catch (error) {
        submitBtn.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          Error - Try Again
        `;
        submitBtn.style.background = 'var(--error)';

        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalContent;
          submitBtn.style.background = '';
        }, 3000);
      }
    });
  }

  // ============================================================
  // Parallax Effect for Hero DNA Animation
  // ============================================================
  function initParallax() {
    const heroVisual = document.querySelector('.hero-visual');
    if (!heroVisual) return;

    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrolled = window.scrollY;
          const rate = scrolled * 0.15;
          heroVisual.style.transform = `translateY(${rate}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // ============================================================
  // Tech Tag Hover Effect
  // ============================================================
  function initTechTags() {
    document.querySelectorAll('.tech-tag, .idea-tag, .skill-pill').forEach(tag => {
      tag.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px)';
      });
      tag.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
      });
    });
  }

  // ============================================================
  // Logo Animation on Hover
  // ============================================================
  function initLogoAnimation() {
    const logos = document.querySelectorAll('.nav-logo, .footer-logo');

    logos.forEach(logo => {
      const svg = logo.querySelector('.logo-mark');
      if (!svg) return;

      logo.addEventListener('mouseenter', () => {
        svg.style.animation = 'logoSpin 0.6s ease';
      });

      logo.addEventListener('animationend', () => {
        svg.style.animation = '';
      });
    });
  }

  // ============================================================
  // Keyboard Navigation Enhancement
  // ============================================================
  function initKeyboardNav() {
    // Skip link for accessibility
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.className = 'skip-link sr-only';
    skipLink.textContent = 'Skip to main content';
    skipLink.style.cssText = `
      position: absolute;
      top: -100%;
      left: 50%;
      transform: translateX(-50%);
      padding: var(--space-md) var(--space-lg);
      background: var(--accent-primary);
      color: var(--text-inverse);
      border-radius: var(--radius-md);
      z-index: 1000;
      transition: top var(--transition-fast);
    `;
    skipLink.addEventListener('focus', () => {
      skipLink.style.top = 'var(--space-md)';
    });
    skipLink.addEventListener('blur', () => {
      skipLink.style.top = '-100%';
    });
    document.body.insertBefore(skipLink, document.body.firstChild);

    // Add main content ID
    const main = document.querySelector('main');
    if (main) main.id = 'main-content';
  }

  // ============================================================
  // Theme Toggle (Optional - for future)
  // ============================================================
  function initThemeToggle() {
    // Placeholder for future dark/light theme toggle
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  }

  // ============================================================
  // Performance: Debounce Helper
  // ============================================================
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // ============================================================
  // Initialize All
  // ============================================================
  function init() {
    // Wait for DOM
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    initMobileNav();
    initNavScroll();
    initCounterObserver();
    initScrollReveal();
    initSmoothScroll();
    initActiveNav();
    initContactForm();
    initParallax();
    initTechTags();
    initLogoAnimation();
    initKeyboardNav();
    initThemeToggle();

    // Add CSS for spinner animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes logoSpin {
        0% { transform: rotate(0deg) scale(1); }
        50% { transform: rotate(180deg) scale(1.1); }
        100% { transform: rotate(360deg) scale(1); }
      }
      .spinner { animation: spin 1s linear infinite; }
      @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      .nav-links a.active { color: var(--accent-primary); }
      .nav-links a.active::after { width: 100%; }
    `;
    document.head.appendChild(style);

    console.log('%cbiosainfo', 'font-size: 24px; font-weight: 700; background: linear-gradient(135deg, #00d4aa, #6366f1); -webkit-background-clip: text; -webkit-text-fill-color: transparent;', 'Bioinformatics Portfolio initialized');
  }

  // Start
  init();
})();