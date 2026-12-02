/* Wysheid — Shared JavaScript */

// Global state
const Wysheid = {
  // Initialize all components
  init() {
    this.initNavigation();
    this.initSmoothScroll();
    this.initScrollEffects();
    this.initMobileMenu();
    this.initLazyLoad();
    console.log('Wysheid initialized');
  },

  // Mobile navigation toggle
  initNavigation() {
    const navToggle = document.querySelector('[data-nav-toggle]');
    const navMenu = document.querySelector('[data-nav-menu]');
    
    if (navToggle && navMenu) {
      navToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', isOpen);
        document.body.classList.toggle('nav-open', isOpen);
      });

      // Close on link click
      navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          navMenu.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
          document.body.classList.remove('nav-open');
        });
      });

      // Close on escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
          navMenu.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
          document.body.classList.remove('nav-open');
          navToggle.focus();
        }
      });
    }
  },

  // Smooth scroll for anchor links
  initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;
        
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          const headerHeight = document.querySelector('header')?.offsetHeight || 0;
          const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
          
          // Focus target for accessibility
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      });
    });
  },

  // Scroll effects (header, reveal animations)
  initScrollEffects() {
    const header = document.querySelector('header');
    const revealElements = document.querySelectorAll('[data-reveal]');
    
    let lastScrollY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Header hide/show
      if (header) {
        if (currentScrollY > lastScrollY && currentScrollY > 100) {
          header.classList.add('header-hidden');
        } else {
          header.classList.remove('header-hidden');
        }
        if (currentScrollY > 50) {
          header.classList.add('header-scrolled');
        } else {
          header.classList.remove('header-scrolled');
        }
      }

      // Reveal animations
      if (revealElements.length) {
        revealElements.forEach(el => {
          const rect = el.getBoundingClientRect();
          const isVisible = rect.top < window.innerHeight * 0.85 && rect.bottom > 0;
          if (isVisible) {
            el.classList.add('revealed');
          }
        });
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });

    // Initial check
    onScroll();
  },

  // Mobile menu styles (injected)
  initMobileMenu() {
    const style = document.createElement('style');
    style.textContent = `
      @media (max-width: 768px) {
        [data-nav-menu] {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 80%;
          max-width: 320px;
          background: var(--bg-elevated);
          border-left: 1px solid var(--border);
          padding: calc(var(--header-height) + var(--space-lg)) var(--space-lg) var(--space-lg);
          transform: translateX(100%);
          transition: transform var(--transition-base) ease-out;
          z-index: 1000;
          overflow-y: auto;
        }
        [data-nav-menu].is-open {
          transform: translateX(0);
        }
        body.nav-open {
          overflow: hidden;
        }
        [data-nav-menu] nav {
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
        }
        [data-nav-menu] a {
          padding: var(--space-md);
          border-radius: var(--radius-md);
          font-size: 1.125rem;
        }
        [data-nav-menu] a:hover {
          background: var(--bg-card);
        }
      }
    `;
    document.head.appendChild(style);
  },

  // Lazy load images
  initLazyLoad() {
    if (!('IntersectionObserver' in window)) return;

    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            img.classList.add('loaded');
          }
          imageObserver.unobserve(img);
        }
      });
    }, { rootMargin: '50px' });

    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  },

  // Utility: Format number with commas
  formatNumber(num) {
    return new Intl.NumberFormat().format(num);
  },

  // Utility: Format multiplier
  formatMultiplier(value) {
    return value.toFixed(2) + 'x';
  },

  // Utility: Debounce
  debounce(fn, delay) {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  // Utility: Throttle
  throttle(fn, limit) {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Utility: Get CSS variable
  getCSSVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  },

  // Utility: Set CSS variable
  setCSSVar(name, value) {
    document.documentElement.style.setProperty(name, value);
  }
};

// Auto-init when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => Wysheid.init());
} else {
  Wysheid.init();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Wysheid;
}