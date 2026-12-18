/**
 * Utility functions for the portfolio website
 * Common JavaScript functionality that can be reused across pages
 */

export class Utils {
  /**
   * Safely get an element by ID with type assertion
   */
  static getElementById<T extends HTMLElement>(id: string): T | null {
    return document.getElementById(id) as T | null;
  }

  /**
   * Safely query selector with type assertion
   */
  static querySelector<T extends HTMLElement>(selector: string): T | null {
    return document.querySelector(selector) as T | null;
  }

  /**
   * Add event listener with error handling
   */
  static addEventListenerSafe(
    element: HTMLElement | null,
    event: string,
    handler: (e: Event) => void
  ): void {
    if (element) {
      element.addEventListener(event, handler);
    }
  }

  /**
   * Toggle class on element
   */
  static toggleClass(element: HTMLElement | null, className: string): void {
    if (element) {
      element.classList.toggle(className);
    }
  }

  /**
   * Add class to element
   */
  static addClass(element: HTMLElement | null, className: string): void {
    if (element) {
      element.classList.add(className);
    }
  }

  /**
   * Remove class from element
   */
  static removeClass(element: HTMLElement | null, className: string): void {
    if (element) {
      element.classList.remove(className);
    }
  }

  /**
   * Show element (remove hidden class)
   */
  static show(element: HTMLElement | null): void {
    this.removeClass(element, 'hidden');
  }

  /**
   * Hide element (add hidden class)
   */
  static hide(element: HTMLElement | null): void {
    this.addClass(element, 'hidden');
  }

  /**
   * Debounce function calls
   */
  static debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  /**
   * Throttle function calls
   */
  static throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  /**
   * Smooth scroll to element
   */
  static scrollToElement(element: HTMLElement | null, offset: number = 0): void {
    if (element) {
      const elementPosition = element.offsetTop - offset;
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
    }
  }

  /**
   * Format date to readable string
   */
  static formatDate(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Validate email format
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate URL format
   */
  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Copy text to clipboard
   */
  static async copyToClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.error('Failed to copy text: ', err);
      return false;
    }
  }

  /**
   * Get form data as object
   */
  static getFormData(form: HTMLFormElement): Record<string, any> {
    const formData = new FormData(form);
    return Object.fromEntries(formData);
  }

  /**
   * Show notification/toast message
   */
  static showNotification(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    // Simple alert for now - can be enhanced with custom toast component
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    alert(`${icon} ${message}`);
  }
}

/**
 * DOM Ready utility
 */
export function onDOMReady(callback: () => void): void {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', callback);
  } else {
    callback();
  }
}

/**
 * Animation utilities
 */
export class AnimationUtils {
  /**
   * Fade in element
   */
  static fadeIn(element: HTMLElement, duration: number = 300): void {
    element.style.opacity = '0';
    element.style.display = 'block';
    
    const start = performance.now();
    
    function animate(currentTime: number) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      
      element.style.opacity = progress.toString();
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }
    
    requestAnimationFrame(animate);
  }

  /**
   * Fade out element
   */
  static fadeOut(element: HTMLElement, duration: number = 300): void {
    const start = performance.now();
    const initialOpacity = parseFloat(getComputedStyle(element).opacity);
    
    function animate(currentTime: number) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      
      element.style.opacity = (initialOpacity * (1 - progress)).toString();
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        element.style.display = 'none';
      }
    }
    
    requestAnimationFrame(animate);
  }
}

// Export for global access if needed
declare global {
  interface Window {
    PortfolioUtils: typeof Utils;
  }
}

if (typeof window !== 'undefined') {
  window.PortfolioUtils = Utils;
} 