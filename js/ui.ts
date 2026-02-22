/**
 * UI Manager - Handles toast notifications and UI interactions
 */

export type ToastType = 'success' | 'error' | 'info';

export interface UIManagerOptions {
  duration?: number;
}

export class UIManager {
  toastElement: HTMLElement | null = null;
  toastTimeout: ReturnType<typeof setTimeout> | null = null;
  duration: number;

  constructor(options: UIManagerOptions = {}) {
    this.duration = options.duration ?? 3000;
  }

  /**
   * Initialize UI manager
   * @param toastId - Toast element ID
   */
  init(toastId: string): void {
    this.toastElement = document.getElementById(toastId);
  }

  /**
   * Show toast notification
   * @param message - Message to display
   * @param type - Toast type (success, error, info)
   */
  showToast(message: string, type: ToastType = 'success'): void {
    if (!this.toastElement) return;

    const toastMessage = this.toastElement.querySelector('.toast-message');
    if (toastMessage) {
      toastMessage.textContent = message;
    }

    this.toastElement.className = `toast ${type} show`;

    if (this.toastTimeout !== null) {
      clearTimeout(this.toastTimeout);
    }

    this.toastTimeout = setTimeout(() => {
      this.toastElement?.classList.remove('show');
    }, this.duration);
  }

  /**
   * Hide toast notification
   */
  hideToast(): void {
    if (this.toastElement) {
      this.toastElement.classList.remove('show');
    }
  }

  /**
   * Show loading state
   * @param element - Element to show loading on
   */
  showLoading(element: HTMLElement): void {
    element.classList.add('loading');
    element.style.pointerEvents = 'none';
  }

  /**
   * Hide loading state
   * @param element - Element to hide loading on
   */
  hideLoading(element: HTMLElement): void {
    element.classList.remove('loading');
    element.style.pointerEvents = '';
  }
}

/**
 * Output Manager - Handles output display and actions
 */
export class OutputManager {
  outputElement: HTMLElement | null;
  defaultText: string;

  constructor(outputElement: HTMLElement | null) {
    this.outputElement = outputElement;
    this.defaultText = 'Render output will appear here...';
  }

  /**
   * Set output content
   * @param content - Content to display
   */
  setContent(content: string): void {
    if (this.outputElement) {
      this.outputElement.textContent = content;
    }
  }

  /**
   * Get output content
   * @returns Current content
   */
  getContent(): string {
    return this.outputElement?.textContent ?? '';
  }

  /**
   * Clear output
   */
  clear(): void {
    this.setContent(this.defaultText);
  }

  /**
   * Check if output is empty or default
   * @returns True if empty
   */
  isEmpty(): boolean {
    const content = this.getContent();
    return !content || content === this.defaultText;
  }

  /**
   * Scroll to top
   */
  scrollToTop(): void {
    if (this.outputElement) {
      this.outputElement.scrollTop = 0;
      this.outputElement.scrollLeft = 0;
    }
  }
}
