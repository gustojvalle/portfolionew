/**
 * Admin Dashboard JavaScript
 * Handles project management functionality
 */

import { Utils, onDOMReady } from './utils.js';

interface ProjectFormElements {
  addProjectBtn: HTMLElement | null;
  projectForm: HTMLElement | null;
  cancelBtn: HTMLElement | null;
  formTitle: HTMLElement | null;
  form: HTMLFormElement | null;
}

interface ProjectData {
  id?: string;
  title: string;
  description: string;
  technologies: string[];
  live_url?: string;
  code_url?: string;
  image_path?: string;
  featured: boolean;
}

class AdminDashboard {
  private elements: ProjectFormElements;

  constructor() {
    this.elements = {
      addProjectBtn: Utils.getElementById('add-project-btn'),
      projectForm: Utils.getElementById('project-form'),
      cancelBtn: Utils.getElementById('cancel-btn'),
      formTitle: Utils.getElementById('form-title'),
      form: Utils.getElementById<HTMLFormElement>('projectForm'),
    };

    this.init();
  }

  private init(): void {
    this.bindEvents();
  }

  private bindEvents(): void {
    // Show form for adding new project
    Utils.addEventListenerSafe(this.elements.addProjectBtn, 'click', () => {
      this.showAddForm();
    });

    // Hide form
    Utils.addEventListenerSafe(this.elements.cancelBtn, 'click', () => {
      this.hideForm();
    });

    // Handle logout
    Utils.addEventListenerSafe(Utils.getElementById('logout-btn'), 'click', () => {
      this.handleLogout();
    });

    // Handle edit buttons
    document.querySelectorAll('.btn-edit').forEach(btn => {
      Utils.addEventListenerSafe(btn as HTMLElement, 'click', (e) => {
        this.handleEditClick(e);
      });
    });

    // Handle delete buttons
    document.querySelectorAll('.btn-delete').forEach(btn => {
      Utils.addEventListenerSafe(btn as HTMLElement, 'click', (e) => {
        this.handleDeleteClick(e);
      });
    });

    // Handle form submission
    Utils.addEventListenerSafe(this.elements.form, 'submit', (e) => {
      this.handleFormSubmit(e);
    });

    // Handle featured projects configuration
    Utils.addEventListenerSafe(Utils.getElementById('save-featured-config'), 'click', () => {
      this.saveFeaturedConfig();
    });

    Utils.addEventListenerSafe(Utils.getElementById('clear-featured-config'), 'click', () => {
      this.clearFeaturedConfig();
    });
  }

  private showAddForm(): void {
    Utils.show(this.elements.projectForm);
    if (this.elements.formTitle) {
      this.elements.formTitle.textContent = 'Add New Project';
    }
    this.elements.form?.reset();
    
    const projectIdInput = Utils.getElementById<HTMLInputElement>('project-id');
    if (projectIdInput) {
      projectIdInput.value = '';
    }

    this.revealForm();
  }

  // The form sits below the featured-projects section, usually off-screen.
  // Scroll it into view and focus the first field so opening it is visible.
  private revealForm(): void {
    this.elements.projectForm?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    Utils.getElementById<HTMLInputElement>('title')?.focus({ preventScroll: true });
  }

  private hideForm(): void {
    Utils.hide(this.elements.projectForm);
    // Clear the form when hiding
    this.elements.form?.reset();
    
    // Clear the hidden project ID field
    const projectIdInput = Utils.getElementById<HTMLInputElement>('project-id');
    if (projectIdInput) {
      projectIdInput.value = '';
    }
    
    // Reset form title
    if (this.elements.formTitle) {
      this.elements.formTitle.textContent = 'Add New Project';
    }
  }

  private handleEditClick(e: Event): void {
    const target = e.target as HTMLButtonElement;
    const projectId = target?.dataset?.id;
    
    if (!projectId) return;

    const projectRow = target.closest('.project-row') as HTMLElement;
    if (!projectRow) return;

    // Get data from data attributes (dataset converts kebab-case to camelCase)
    const projectData = {
      id: projectId,
      title: projectRow.dataset.title || '',
      description: projectRow.dataset.description || '',
      technologies: projectRow.dataset.technologies || '',
      liveUrl: projectRow.dataset.liveUrl || '',
      codeUrl: projectRow.dataset.codeUrl || '',
      imagePath: projectRow.dataset.imagePath || '',
      featured: projectRow.dataset.featured === 'true'
    };

    this.populateEditForm(projectData);
  }

  private populateEditForm(data: any): void {
    // Show and update form title
    Utils.show(this.elements.projectForm);
    if (this.elements.formTitle) {
      this.elements.formTitle.textContent = 'Edit Project';
    }

    // Get form elements
    const elements = {
      projectId: Utils.getElementById<HTMLInputElement>('project-id'),
      title: Utils.getElementById<HTMLInputElement>('title'),
      description: Utils.getElementById<HTMLTextAreaElement>('description'),
      featured: Utils.getElementById<HTMLInputElement>('featured'),
      technologies: Utils.getElementById<HTMLInputElement>('technologies'),
      live_url: Utils.getElementById<HTMLInputElement>('live_url'),
      code_url: Utils.getElementById<HTMLInputElement>('code_url'),
      image_path: Utils.getElementById<HTMLInputElement>('image_path'),
    };

    // Populate form fields
    if (elements.projectId) elements.projectId.value = data.id;
    if (elements.title) elements.title.value = data.title;
    if (elements.description) elements.description.value = data.description;
    if (elements.featured) elements.featured.checked = data.featured;
    if (elements.technologies) elements.technologies.value = data.technologies;
    if (elements.live_url) elements.live_url.value = data.liveUrl;
    if (elements.code_url) elements.code_url.value = data.codeUrl;
    if (elements.image_path) elements.image_path.value = data.imagePath;

    this.revealForm();
  }

  private async handleDeleteClick(e: Event): Promise<void> {
    const target = e.target as HTMLButtonElement;
    const projectId = target?.dataset?.id;
    
    if (!projectId) return;

    if (confirm('Are you sure you want to delete this project?')) {
      try {
        const response = await fetch(`/api/projects?id=${projectId}`, {
          method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
          Utils.flashNotification('Project deleted successfully!', 'success');
          // Reload the page to refresh the project list
          window.location.reload();
        } else {
          Utils.showNotification(result.error || 'Failed to delete project', 'error');
        }
      } catch (error) {
        console.error('Delete error:', error);
        Utils.showNotification('Network error. Please try again.', 'error');
      }
    }
  }

  private async handleFormSubmit(e: Event): Promise<void> {
    e.preventDefault();
    
    if (!this.elements.form) return;

    const formData = Utils.getFormData(this.elements.form);
    const isEdit = !!(formData.id as string);
    
    try {
      const url = '/api/projects';
      const method = isEdit ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        Utils.flashNotification(
          isEdit ? 'Project updated successfully!' : 'Project created successfully!',
          'success'
        );
        
        // Hide and clear the form
        this.hideForm();
        
        // Reload the page to refresh the project list
        window.location.reload();
      } else {
        Utils.showNotification(result.error || 'Failed to save project', 'error');
      }
    } catch (error) {
      console.error('Form submission error:', error);
      Utils.showNotification('Network error. Please try again.', 'error');
    }
  }

  private async handleLogout(): Promise<void> {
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

  private async saveFeaturedConfig(): Promise<void> {
    const checkboxes = document.querySelectorAll('input[name="featured-projects"]:checked') as NodeListOf<HTMLInputElement>;
    const selectedIds = Array.from(checkboxes).map(cb => parseInt(cb.value, 10));
    
    try {
      const response = await fetch('/api/config/featured-projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ projectIds: selectedIds })
      });

      const result = await response.json();

      if (result.success) {
        const message = selectedIds.length > 0 
          ? `Featured projects updated! IDs: ${selectedIds.join(', ')}`
          : 'Featured projects cleared. Using featured flag instead.';
        
        Utils.showNotification(message, 'success');
      } else {
        Utils.showNotification(`Failed to update configuration: ${result.error}`, 'error');
      }
    } catch (error) {
      console.error('Error saving featured config:', error);
      Utils.showNotification('Network error while saving configuration', 'error');
    }
  }

  private clearFeaturedConfig(): void {
    const checkboxes = document.querySelectorAll('input[name="featured-projects"]') as NodeListOf<HTMLInputElement>;
    checkboxes.forEach(cb => cb.checked = false);
    
    Utils.showNotification('Featured project selection cleared. The system will use the "Featured" flag instead.', 'info');
  }
}

// Initialize when DOM is loaded
onDOMReady(() => {
  new AdminDashboard();
}); 