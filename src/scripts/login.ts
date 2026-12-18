/**
 * Login Form with API Integration
 * Handles login form validation and API communication
 */

import { Utils, onDOMReady } from './utils.js';

class LoginForm {
  private form: HTMLFormElement | null;
  private usernameInput: HTMLInputElement | null;
  private passwordInput: HTMLInputElement | null;
  private submitButton: HTMLButtonElement | null;
  private errorMessage: HTMLElement | null;
  private isSubmitting: boolean = false;

  constructor() {
    this.form = Utils.getElementById<HTMLFormElement>('login-form');
    this.usernameInput = Utils.getElementById<HTMLInputElement>('username');
    this.passwordInput = Utils.getElementById<HTMLInputElement>('password');
    this.submitButton = Utils.querySelector<HTMLButtonElement>('button[type="submit"]');
    this.errorMessage = Utils.getElementById<HTMLElement>('error-message');

    this.init();
  }

  private init(): void {
    if (!this.form) return;

    this.bindEvents();
    this.setupValidation();
    this.focusFirstField();
  }

  private bindEvents(): void {
    // Handle form submission
    Utils.addEventListenerSafe(this.form, 'submit', (e) => {
      this.handleFormSubmit(e);
    });

    // Handle Enter key in password field
    Utils.addEventListenerSafe(this.passwordInput, 'keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter') {
        this.form?.requestSubmit();
      }
    });

    // Real-time validation
    [this.usernameInput, this.passwordInput].forEach(input => {
      if (input) {
        Utils.addEventListenerSafe(input, 'blur', () => {
          this.validateField(input);
        });

        Utils.addEventListenerSafe(input, 'input', () => {
          this.clearFieldError(input);
        });
      }
    });
  }

  private setupValidation(): void {
    // Add visual feedback for required fields
    [this.usernameInput, this.passwordInput].forEach(input => {
      if (input) {
        input.style.transition = 'border-color 0.3s ease';
      }
    });
  }

  private focusFirstField(): void {
    // Focus the first empty field
    if (this.usernameInput && !this.usernameInput.value) {
      this.usernameInput.focus();
    } else if (this.passwordInput && !this.passwordInput.value) {
      this.passwordInput.focus();
    }
  }

  private validateField(field: HTMLInputElement): boolean {
    if (!field) return false;

    this.clearFieldError(field);

    // Required field validation
    if (field.hasAttribute('required') && !field.value.trim()) {
      this.showFieldError(field, 'This field is required');
      return false;
    }

    // Username minimum length
    if (field.id === 'username' && field.value.trim() && field.value.trim().length < 3) {
      this.showFieldError(field, 'Username must be at least 3 characters');
      return false;
    }

    // Password minimum length
    if (field.id === 'password' && field.value.trim() && field.value.trim().length < 6) {
      this.showFieldError(field, 'Password must be at least 6 characters');
      return false;
    }

    return true;
  }

  private showFieldError(field: HTMLElement, message: string): void {
    this.clearFieldError(field);

    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.cssText = 'color: #c33; font-size: 0.875rem; margin-top: 0.25rem;';

    field.parentNode?.insertBefore(errorDiv, field.nextSibling);
    field.style.borderColor = '#c33';
  }

  private clearFieldError(field: HTMLElement): void {
    const existingError = field.parentNode?.querySelector('.field-error');
    if (existingError) {
      existingError.remove();
    }
    field.style.borderColor = '';
  }

  private validateForm(): boolean {
    let isValid = true;

    [this.usernameInput, this.passwordInput].forEach(field => {
      if (field && !this.validateField(field)) {
        isValid = false;
      }
    });

    return isValid;
  }

  private async handleFormSubmit(e: Event): Promise<void> {
    e.preventDefault(); // Always prevent default form submission

    if (this.isSubmitting) {
      return;
    }

    // Validate form before submission
    if (!this.validateForm()) {
      Utils.showNotification('Please fix the errors before submitting', 'error');
      return;
    }

    // Show loading state
    this.isSubmitting = true;
    this.setSubmitButtonState(true);
    this.hideErrorMessage();

    try {
      const formData = new FormData(this.form!);

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        Utils.showNotification('Login successful! Redirecting...', 'success');
        // Redirect to admin page
        setTimeout(() => {
          window.location.href = '/admin';
        }, 1000);
      } else {
        this.showErrorMessage(result.error || 'Login failed');
        // Record failed attempt for security
        const security = new LoginSecurity();
        security.recordFailedAttempt();
      }
    } catch (error) {
      console.error('Login error:', error);
      this.showErrorMessage('Network error. Please try again.');
    } finally {
      this.isSubmitting = false;
      this.setSubmitButtonState(false);
    }
  }

  private setSubmitButtonState(isLoading: boolean): void {
    if (!this.submitButton) return;

    if (isLoading) {
      this.submitButton.disabled = true;
      this.submitButton.textContent = 'Logging in...';
    } else {
      this.submitButton.disabled = false;
      this.submitButton.textContent = 'Login';
    }
  }

  private showErrorMessage(message: string): void {
    if (this.errorMessage) {
      this.errorMessage.style.display = 'block';
      const p = this.errorMessage.querySelector('p');
      if (p) {
        p.textContent = message;
      }
    }
  }

  private hideErrorMessage(): void {
    if (this.errorMessage) {
      this.errorMessage.style.display = 'none';
    }
  }
}

/**
 * Security features
 */
class LoginSecurity {
  private maxAttempts: number = 5;
  private lockoutDuration: number = 15 * 60 * 1000; // 15 minutes
  private storageKey: string = 'login_attempts';

  constructor() {
    this.checkLockout();
  }

  private checkLockout(): void {
    const attempts = this.getAttempts();
    if (this.isLockedOut(attempts)) {
      this.showLockoutMessage();
      this.disableForm();
    }
  }

  private getAttempts(): { count: number; lastAttempt: number } {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) return { count: 0, lastAttempt: 0 };

    try {
      return JSON.parse(stored);
    } catch {
      return { count: 0, lastAttempt: 0 };
    }
  }

  private isLockedOut(attempts: { count: number; lastAttempt: number }): boolean {
    // if (attempts.count < this.maxAttempts) return false;
    //
    // const timeSinceLastAttempt = Date.now() - attempts.lastAttempt;
    // return timeSinceLastAttempt < this.lockoutDuration;
    return false
  }

  private showLockoutMessage(): void {
    const attempts = this.getAttempts();
    const timeRemaining = this.lockoutDuration - (Date.now() - attempts.lastAttempt);
    const minutesRemaining = Math.ceil(timeRemaining / (60 * 1000));

    Utils.showNotification(
      `Too many failed attempts. Please try again in ${minutesRemaining} minutes.`,
      'error'
    );
  }

  private disableForm(): void {
    const form = Utils.getElementById<HTMLFormElement>('login-form');
    if (form) {
      const inputs = form.querySelectorAll('input, button');
      inputs.forEach(input => {
        (input as HTMLInputElement | HTMLButtonElement).disabled = true;
      });
    }
  }

  public recordFailedAttempt(): void {
    const attempts = this.getAttempts();
    const newAttempts = {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    };

    localStorage.setItem(this.storageKey, JSON.stringify(newAttempts));
  }

  public clearAttempts(): void {
    localStorage.removeItem(this.storageKey);
  }
}

// Initialize when DOM is loaded
onDOMReady(() => {
  new LoginForm();
  new LoginSecurity();
}); 
