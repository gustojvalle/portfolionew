/**
 * Contact Form Enhancement
 * Handles form validation and submission
 */

import { Utils, onDOMReady } from './utils.js';

interface ContactFormElements {
  form: HTMLFormElement | null;
  nameInput: HTMLInputElement | null;
  emailInput: HTMLInputElement | null;
  subjectInput: HTMLInputElement | null;
  messageInput: HTMLTextAreaElement | null;
  submitButton: HTMLButtonElement | null;
}

class ContactForm {
  private elements: ContactFormElements;
  private isSubmitting: boolean = false;

  constructor() {
    this.elements = {
      form: Utils.querySelector<HTMLFormElement>('.contact-form'),
      nameInput: Utils.getElementById<HTMLInputElement>('name'),
      emailInput: Utils.getElementById<HTMLInputElement>('email'),
      subjectInput: Utils.getElementById<HTMLInputElement>('subject'),
      messageInput: Utils.getElementById<HTMLTextAreaElement>('message'),
      submitButton: Utils.querySelector<HTMLButtonElement>('button[type="submit"]'),
    };

    this.init();
  }

  private init(): void {
    if (!this.elements.form) return;
    
    this.bindEvents();
    this.setupRealTimeValidation();
  }

  private bindEvents(): void {
    // Handle form submission
    Utils.addEventListenerSafe(this.elements.form, 'submit', (e) => {
      this.handleFormSubmit(e);
    });

    // Real-time validation on blur
    [this.elements.nameInput, this.elements.emailInput, this.elements.subjectInput, this.elements.messageInput]
      .forEach(input => {
        if (input) {
          Utils.addEventListenerSafe(input, 'blur', () => {
            this.validateField(input);
          });
        }
      });
  }

  private setupRealTimeValidation(): void {
    // Email validation on input
    if (this.elements.emailInput) {
      const debouncedValidation = Utils.debounce(() => {
        this.validateEmail();
      }, 500);

      Utils.addEventListenerSafe(this.elements.emailInput, 'input', debouncedValidation);
    }

    // Character count for message
    if (this.elements.messageInput) {
      this.setupCharacterCounter();
    }
  }

  private setupCharacterCounter(): void {
    if (!this.elements.messageInput) return;

    const maxLength = 1000;
    const counter = document.createElement('div');
    counter.className = 'character-counter';
    counter.style.cssText = 'text-align: right; font-size: 0.9rem; color: #666; margin-top: 0.5rem;';
    
    this.elements.messageInput.parentNode?.insertBefore(counter, this.elements.messageInput.nextSibling);

    const updateCounter = () => {
      const currentLength = this.elements.messageInput?.value.length || 0;
      counter.textContent = `${currentLength}/${maxLength} characters`;
      
      if (currentLength > maxLength * 0.9) {
        counter.style.color = '#ff6b6b';
      } else {
        counter.style.color = '#666';
      }
    };

    Utils.addEventListenerSafe(this.elements.messageInput, 'input', updateCounter);
    updateCounter(); // Initial count
  }

  private validateField(field: HTMLInputElement | HTMLTextAreaElement): boolean {
    if (!field) return false;

    this.clearFieldError(field);

    // Required field validation
    if (field.hasAttribute('required') && !field.value.trim()) {
      this.showFieldError(field, 'This field is required');
      return false;
    }

    // Email specific validation
    if (field.type === 'email' && field.value.trim()) {
      return this.validateEmail();
    }

    // Subject minimum length
    if (field.id === 'subject' && field.value.trim() && field.value.trim().length < 3) {
      this.showFieldError(field, 'Subject must be at least 3 characters');
      return false;
    }

    // Message minimum length
    if (field.id === 'message' && field.value.trim() && field.value.trim().length < 10) {
      this.showFieldError(field, 'Message must be at least 10 characters');
      return false;
    }

    return true;
  }

  private validateEmail(): boolean {
    if (!this.elements.emailInput) return false;

    const email = this.elements.emailInput.value.trim();
    
    if (email && !Utils.isValidEmail(email)) {
      this.showFieldError(this.elements.emailInput, 'Please enter a valid email address');
      return false;
    }

    this.clearFieldError(this.elements.emailInput);
    return true;
  }

  private showFieldError(field: HTMLElement, message: string): void {
    this.clearFieldError(field);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.cssText = 'color: #ff6b6b; font-size: 0.875rem; margin-top: 0.25rem;';
    
    field.parentNode?.insertBefore(errorDiv, field.nextSibling);
    field.style.borderColor = '#ff6b6b';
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

    // Validate all required fields
    [this.elements.nameInput, this.elements.emailInput, this.elements.subjectInput, this.elements.messageInput]
      .forEach(field => {
        if (field && !this.validateField(field)) {
          isValid = false;
        }
      });

    return isValid;
  }

  private async handleFormSubmit(e: Event): Promise<void> {
    e.preventDefault();

    if (this.isSubmitting) return;

    // Validate form
    if (!this.validateForm()) {
      Utils.showNotification('Please fix the errors before submitting', 'error');
      return;
    }

    this.isSubmitting = true;
    this.setSubmitButtonState(true);

    try {
      // Simulate form submission
      await this.simulateFormSubmission();
      
      Utils.showNotification('Thank you! Your message has been sent successfully.', 'success');
      this.elements.form?.reset();
      
      // Clear any remaining error states
      [this.elements.nameInput, this.elements.emailInput, this.elements.subjectInput, this.elements.messageInput]
        .forEach(field => {
          if (field) this.clearFieldError(field);
        });

    } catch (error) {
      Utils.showNotification('Sorry, there was an error sending your message. Please try again.', 'error');
    } finally {
      this.isSubmitting = false;
      this.setSubmitButtonState(false);
    }
  }

  private setSubmitButtonState(isLoading: boolean): void {
    if (!this.elements.submitButton) return;

    if (isLoading) {
      this.elements.submitButton.disabled = true;
      this.elements.submitButton.textContent = 'Sending...';
    } else {
      this.elements.submitButton.disabled = false;
      this.elements.submitButton.textContent = 'Send Message';
    }
  }

  private async simulateFormSubmission(): Promise<void> {
    // Simulate network delay
    return new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });
  }
}

// Initialize when DOM is loaded
onDOMReady(() => {
  new ContactForm();
}); 