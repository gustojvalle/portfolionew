/**
 * Navigation Enhancement
 * Handles smooth scrolling, active states, and mobile menu
 */

import { Utils, onDOMReady } from './utils.js';

class Navigation {
  private nav: HTMLElement | null;
  private navLinks: NodeListOf<HTMLAnchorElement>;
  private mobileMenuButton: HTMLElement | null;
  private mobileMenu: HTMLElement | null;

  constructor() {
    this.nav = Utils.querySelector<HTMLElement>('nav');
    this.navLinks = document.querySelectorAll('nav a[href^="#"]');
    this.mobileMenuButton = Utils.querySelector<HTMLElement>('.mobile-menu-button');
    this.mobileMenu = Utils.querySelector<HTMLElement>('.mobile-menu');

    this.init();
  }

  private init(): void {
    this.setupSmoothScrolling();
    this.setupActiveStates();
    this.setupMobileMenu();
    this.setupScrollSpy();
    this.setupLogout();
  }

  private setupSmoothScrolling(): void {
    this.navLinks.forEach(link => {
      Utils.addEventListenerSafe(link, 'click', (e) => {
        e.preventDefault();
        
        const targetId = link.getAttribute('href')?.substring(1);
        if (!targetId) return;

        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          Utils.scrollToElement(targetElement, 80); // 80px offset for fixed header
          
          // Close mobile menu if open
          this.closeMobileMenu();
        }
      });
    });
  }

  private setupActiveStates(): void {
    // Update active state based on current page
    const currentPath = window.location.pathname;
    
    document.querySelectorAll('nav a').forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPath || (currentPath === '/' && href === '/')) {
        Utils.addClass(link as HTMLElement, 'active');
      } else {
        Utils.removeClass(link as HTMLElement, 'active');
      }
    });
  }

  private setupMobileMenu(): void {
    if (!this.mobileMenuButton || !this.mobileMenu) return;

    Utils.addEventListenerSafe(this.mobileMenuButton, 'click', () => {
      this.toggleMobileMenu();
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (!this.nav?.contains(target)) {
        this.closeMobileMenu();
      }
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeMobileMenu();
      }
    });
  }

  private setupScrollSpy(): void {
    // Only for pages with sections to spy on
    const sections = document.querySelectorAll<HTMLElement>('section[id]');
    if (sections.length === 0) return;

    const scrollHandler = Utils.throttle(() => {
      this.updateScrollSpy(sections);
    }, 100);

    window.addEventListener('scroll', scrollHandler);
  }

  private updateScrollSpy(sections: NodeListOf<HTMLElement>): void {
    const scrollPosition = window.scrollY + 100; // Offset for header

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        // Update active nav link
        this.navLinks.forEach(link => {
          Utils.removeClass(link, 'active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            Utils.addClass(link, 'active');
          }
        });
      }
    });
  }

  private toggleMobileMenu(): void {
    if (!this.mobileMenu) return;

    if (this.mobileMenu.classList.contains('open')) {
      this.closeMobileMenu();
    } else {
      this.openMobileMenu();
    }
  }

  private openMobileMenu(): void {
    if (!this.mobileMenu || !this.mobileMenuButton) return;

    Utils.addClass(this.mobileMenu, 'open');
    Utils.addClass(this.mobileMenuButton, 'open');
    
    // Prevent body scroll
    Utils.addClass(document.body, 'menu-open');
  }

  private closeMobileMenu(): void {
    if (!this.mobileMenu || !this.mobileMenuButton) return;

    Utils.removeClass(this.mobileMenu, 'open');
    Utils.removeClass(this.mobileMenuButton, 'open');
    
    // Restore body scroll
    Utils.removeClass(document.body, 'menu-open');
  }

  private setupLogout(): void {
    const logoutBtn = Utils.getElementById('nav-logout');
    if (logoutBtn) {
      Utils.addEventListenerSafe(logoutBtn, 'click', (e) => {
        this.handleLogout(e);
      });
    }
  }

  private async handleLogout(e: Event): Promise<void> {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST'
      });

      const result = await response.json();

      if (result.success) {
        Utils.showNotification('Logged out successfully', 'success');
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      } else {
        Utils.showNotification('Logout failed', 'error');
      }
    } catch (error) {
      console.error('Logout error:', error);
      Utils.showNotification('Network error during logout', 'error');
    }
  }
}

/**
 * Scroll-to-top functionality
 */
class ScrollToTop {
  private button: HTMLElement | null = null;
  private threshold: number = 300;

  constructor() {
    this.createButton();
    this.init();
  }

  private createButton(): void {
    this.button = document.createElement('button');
    this.button.innerHTML = '↑';
    this.button.className = 'scroll-to-top';
    this.button.setAttribute('aria-label', 'Scroll to top');
    
    // Styles
    this.button.style.cssText = `
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      width: 3rem;
      height: 3rem;
      border-radius: 0;
      background: var(--c-surface);
      color: var(--c-accent);
      border: 3px solid var(--c-accent);
      font-family: inherit;
      font-size: 1.2rem;
      cursor: pointer;
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s ease;
      z-index: 1000;
      box-shadow: 3px 3px 0 #000000;
    `;

    document.body.appendChild(this.button);
  }

  private init(): void {
    if (!this.button) return;

    // Show/hide button based on scroll position
    const scrollHandler = Utils.throttle(() => {
      this.toggleVisibility();
    }, 100);

    window.addEventListener('scroll', scrollHandler);

    // Handle click
    Utils.addEventListenerSafe(this.button, 'click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    // Hover effects
    Utils.addEventListenerSafe(this.button, 'mouseenter', () => {
      if (this.button) {
        this.button.style.transform = 'translateY(-2px)';
        this.button.style.boxShadow = '0 6px 20px rgba(0, 102, 204, 0.4)';
      }
    });

    Utils.addEventListenerSafe(this.button, 'mouseleave', () => {
      if (this.button) {
        this.button.style.transform = 'translateY(0)';
        this.button.style.boxShadow = '0 4px 12px rgba(0, 102, 204, 0.3)';
      }
    });
  }

  private toggleVisibility(): void {
    if (!this.button) return;

    if (window.scrollY > this.threshold) {
      this.button.style.opacity = '1';
      this.button.style.visibility = 'visible';
    } else {
      this.button.style.opacity = '0';
      this.button.style.visibility = 'hidden';
    }
  }
}

// Initialize when DOM is loaded
onDOMReady(() => {
  new Navigation();
  new ScrollToTop();
}); 