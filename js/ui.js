/**
 * UI Manager - Handles toast notifications and UI interactions
 */

import { t } from './i18n/index.js';

export class UIManager {
  constructor(options = {}) {
    this.toastElement = null;
    this.toastTimeout = null;
    this.duration = options.duration || 3000;
  }

  /**
   * Initialize UI manager
   * @param {string} toastId - Toast element ID
   */
  init(toastId) {
    this.toastElement = document.getElementById(toastId);
  }

  /**
   * Show toast notification
   * @param {string} message - Message to display
   * @param {string} type - Toast type (success, error, info)
   */
  showToast(message, type = 'success') {
    if (!this.toastElement) return;

    const toastMessage = this.toastElement.querySelector('.toast-message');
    if (toastMessage) {
      toastMessage.textContent = message;
    }

    this.toastElement.className = `toast ${type} show`;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.toastTimeout = setTimeout(() => {
      this.toastElement.classList.remove('show');
    }, this.duration);
  }

  /**
   * Hide toast notification
   */
  hideToast() {
    if (this.toastElement) {
      this.toastElement.classList.remove('show');
    }
  }

  /**
   * Show loading state
   * @param {HTMLElement} element - Element to show loading on
   */
  showLoading(element) {
    element.classList.add('loading');
    element.style.pointerEvents = 'none';
  }

  /**
   * Hide loading state
   * @param {HTMLElement} element - Element to hide loading on
   */
  hideLoading(element) {
    element.classList.remove('loading');
    element.style.pointerEvents = '';
  }
}

/**
 * Output Manager - Handles output display and actions
 */
export class OutputManager {
  constructor(outputElement) {
    this.outputElement = outputElement;
    this.defaultText = 'Render output will appear here...';
  }

  /**
   * Set output content
   * @param {string} content - Content to display
   */
  setContent(content) {
    if (this.outputElement) {
      this.outputElement.textContent = content;
    }
  }

  /**
   * Get output content
   * @returns {string} Current content
   */
  getContent() {
    return this.outputElement?.textContent || '';
  }

  /**
   * Clear output
   */
  clear() {
    this.setContent(this.defaultText);
  }

  /**
   * Check if output is empty or default
   * @returns {boolean} True if empty
   */
  isEmpty() {
    const content = this.getContent();
    return !content || content === this.defaultText;
  }

  /**
   * Scroll to top
   */
  scrollToTop() {
    if (this.outputElement) {
      this.outputElement.scrollTop = 0;
      this.outputElement.scrollLeft = 0;
    }
  }
}
