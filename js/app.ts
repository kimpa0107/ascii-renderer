/**
 * Demo Application for ASCII Renderer
 */

import { AsciiRenderer } from './ascii-renderer.js';
import { CONFIG, RENDER_MODES, RenderMode } from './config.js';
import { containsCJK, downloadText, copyToClipboard } from './utils.js';
import { UIManager, OutputManager } from './ui.js';
import { ImageHandler } from './image-handler.js';
import { initDropdowns, Dropdown } from './dropdown.js';
import { initI18n, setLanguage, getLanguage, translatePage, t } from './i18n/index.js';

interface AppElements {
  [key: string]: HTMLElement | HTMLInputElement | HTMLSelectElement | NodeList | NodeListOf<Element> | undefined | null;
  exampleButtons?: NodeListOf<Element>;
}

/**
 * Main Application Class
 */
class ASCIIApp {
  renderer: AsciiRenderer | null = null;
  uiManager: UIManager | null = null;
  outputManager: OutputManager | null = null;
  imageHandler: ImageHandler | null = null;

  // DOM elements
  elements: AppElements = {};

  // State
  currentMode: RenderMode = RENDER_MODES.AUTO;
  languageDropdown: Dropdown | null = null;
  dropdowns: Dropdown[] = [];
  isMarqueePlaying: boolean = false;
  marqueeInterval: ReturnType<typeof setInterval> | null = null;

  /**
   * Initialize application
   */
  async init(): Promise<void> {
    await this._initElements();
    this._initRenderer();
    this._initManagers();
    this._initImageHandler();
    this._bindEvents();
    this._render();

    // Translate page after initialization
    translatePage();
    this._updateDropdownLabels();
  }

  /**
   * Initialize DOM element references
   */
  async _initElements(): Promise<void> {
    const ids = [
      'text-input',
      'font-select',
      'render-mode',
      'cjk-quality',
      'width-input',
      'height-input',
      'render-btn',
      'image-btn',
      'image-upload',
      'ascii-output',
      'play-btn',
      'copy-btn',
      'download-btn',
      'clear-btn',
      'toast',
      'language-select',
    ];

    this.elements = {};
    for (const id of ids) {
      this.elements[id] = document.getElementById(id);
    }

    this.elements.exampleButtons = document.querySelectorAll('.example-btn');

    // Initialize i18n first (before dropdowns)
    await initI18n();

    // Set language selector value
    const langSelect = this.elements['language-select'] as HTMLSelectElement | null;
    if (langSelect) {
      langSelect.value = getLanguage();
    }

    // Initialize language dropdown first (separately)
    if (langSelect) {
      // Create language dropdown directly
      this.languageDropdown = new Dropdown(langSelect);
    }

    // Initialize other custom dropdowns (exclude language selector)
    const otherDropdowns = initDropdowns('select.custom-select:not(#language-select)');
    this.dropdowns = otherDropdowns;

    // Marquee animation state
    this.isMarqueePlaying = false;
    this.marqueeInterval = null;
  }

  /**
   * Change language
   */
  async _changeLanguage(lang: string): Promise<void> {
    await setLanguage(lang);
    translatePage();
    this._updateDropdownLabels();
  }

  /**
   * Initialize ASCII renderer
   */
  _initRenderer(): void {
    this.renderer = new AsciiRenderer(CONFIG.renderer);
  }

  /**
   * Initialize UI and Output managers
   */
  _initManagers(): void {
    this.uiManager = new UIManager(CONFIG.toast);
    this.uiManager.init('toast');

    const outputElement = this.elements['ascii-output'] as HTMLElement | null;
    this.outputManager = new OutputManager(outputElement);
  }

  /**
   * Initialize image handler
   */
  _initImageHandler(): void {
    if (this.renderer && this.outputManager) {
      this.imageHandler = new ImageHandler(
        this.renderer,
        (asciiArt: string) => this.outputManager?.setContent(asciiArt)
      );
    }
  }

  /**
   * Bind event listeners
   */
  _bindEvents(): void {
    // Main action buttons
    const renderBtn = this.elements['render-btn'] as HTMLElement | null;
    const imageBtn = this.elements['image-btn'] as HTMLElement | null;
    const imageUpload = this.elements['image-upload'] as HTMLInputElement | null;

    renderBtn?.addEventListener('click', () => this._render());
    imageBtn?.addEventListener('click', () => this._handleImageClick());
    imageUpload?.addEventListener('change', (e) => this._handleImageUpload(e));

    // Output actions
    const playBtn = this.elements['play-btn'] as HTMLElement | null;
    const copyBtn = this.elements['copy-btn'] as HTMLElement | null;
    const downloadBtn = this.elements['download-btn'] as HTMLElement | null;
    const clearBtn = this.elements['clear-btn'] as HTMLElement | null;

    playBtn?.addEventListener('click', () => this._toggleMarquee());
    copyBtn?.addEventListener('click', () => this._copyOutput());
    downloadBtn?.addEventListener('click', () => this._downloadOutput());
    clearBtn?.addEventListener('click', () => this._clearOutput());

    // Language switcher
    const langSelect = this.elements['language-select'] as HTMLSelectElement | null;
    if (langSelect) {
      langSelect.addEventListener('change', async (e) => {
        await this._changeLanguage((e.target as HTMLSelectElement).value);
      });
    }

    // Input events
    const textInput = this.elements['text-input'] as HTMLTextAreaElement | null;
    const fontSelect = this.elements['font-select'] as HTMLSelectElement | null;
    const modeSelect = this.elements['render-mode'] as HTMLSelectElement | null;
    const qualitySelect = this.elements['cjk-quality'] as HTMLSelectElement | null;
    const widthInput = this.elements['width-input'] as HTMLInputElement | null;
    const heightInput = this.elements['height-input'] as HTMLInputElement | null;

    textInput?.addEventListener('keydown', (e) => this._handleKeydown(e));
    fontSelect?.addEventListener('change', () => this._render());
    modeSelect?.addEventListener('change', () => this._render());
    qualitySelect?.addEventListener('change', () => this._render());
    widthInput?.addEventListener('change', () => this._render());
    heightInput?.addEventListener('input', () => this._render());

    // Example buttons
    this.elements.exampleButtons?.forEach((button) => {
      button.addEventListener('click', () => this._loadExample(button));
    });
  }

  /**
   * Update dropdown labels after language change
   */
  _updateDropdownLabels(): void {
    // Destroy existing dropdowns (exclude language dropdown)
    if (this.dropdowns && this.dropdowns.length > 0) {
      this.dropdowns.forEach(dropdown => dropdown.destroy());
    }

    // Update font select dropdown options
    const fontSelect = this.elements['font-select'] as HTMLSelectElement | null;
    if (fontSelect) {
      const fontOptions = fontSelect.querySelectorAll('option');
      fontOptions.forEach(opt => {
        const key = `input.font.${opt.value}`;
        const translated = t(key);
        if (translated && translated !== key) {
          opt.textContent = translated;
        }
      });
    }

    // Update render mode dropdown options
    const modeSelect = this.elements['render-mode'] as HTMLSelectElement | null;
    if (modeSelect) {
      const modeOptions = modeSelect.querySelectorAll('option');
      modeOptions.forEach(opt => {
        const key = `input.mode.${opt.value}`;
        const translated = t(key);
        if (translated && translated !== key) {
          opt.textContent = translated;
        }
      });
    }

    // Update CJK quality dropdown options
    const qualitySelect = this.elements['cjk-quality'] as HTMLSelectElement | null;
    if (qualitySelect) {
      const qualityOptions = qualitySelect.querySelectorAll('option');
      qualityOptions.forEach(opt => {
        const key = `input.cjk.quality.${opt.value}`;
        const translated = t(key);
        if (translated && translated !== key) {
          opt.textContent = translated;
        }
      });
    }

    // Re-initialize other dropdowns (exclude language selector)
    this.dropdowns = initDropdowns('select.custom-select:not(#language-select)');
  }

  /**
   * Update renderer configuration from UI
   */
  _updateRendererConfig(): void {
    const widthInput = this.elements['width-input'] as HTMLInputElement | null;
    const heightInput = this.elements['height-input'] as HTMLInputElement | null;
    const fontSelect = this.elements['font-select'] as HTMLSelectElement | null;
    const qualitySelect = this.elements['cjk-quality'] as HTMLSelectElement | null;

    const width = parseInt(widthInput?.value || '') || 80;
    const height = parseInt(heightInput?.value || '') || 24;
    const font = fontSelect?.value || 'simple';
    const quality = qualitySelect?.value || 'high';

    this.renderer?.setDimensions(width, height);
    this.renderer?.setFont(font);
    this.renderer?.setCJKConfig({ renderQuality: quality });
  }

  /**
   * Render text
   */
  _render(): void {
    this._updateRendererConfig();

    // Stop marquee animation if playing
    if (this.isMarqueePlaying) {
      this._stopMarquee();
    }

    const textInput = this.elements['text-input'] as HTMLTextAreaElement | null;
    const text = textInput?.value.trim() || '';
    if (!text) {
      this.outputManager?.setContent(t('toast.enter.text'));
      return;
    }

    try {
      const modeSelect = this.elements['render-mode'] as HTMLSelectElement | null;
      const mode = (modeSelect?.value || 'auto') as RenderMode;
      this.currentMode = mode;

      // Log CJK detection
      if (containsCJK(text, CONFIG.cjkRanges) && mode !== RENDER_MODES.CJK) {
        console.log('Text contains CJK characters. Consider using "CJK" mode.');
      }

      const asciiArt = this.renderer?.renderText(text, mode) || '';
      this.outputManager?.setContent(asciiArt);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.outputManager?.setContent(`${t('error.render')}${errorMessage}`);
      console.error('Render error:', error);
    }
  }

  /**
   * Handle image button click
   */
  _handleImageClick(): void {
    const imageUpload = this.elements['image-upload'] as HTMLInputElement | null;
    if (this.imageHandler && imageUpload) {
      this.imageHandler.selectFile(imageUpload);
    }
  }

  /**
   * Handle image upload
   * @param event - File input change event
   */
  async _handleImageUpload(event: Event): Promise<void> {
    try {
      const target = event.target as HTMLInputElement | null;
      const file = target?.files?.[0];
      if (!file) {
        return;
      }

      const asciiArt = await this.imageHandler?.handleFileChange(event) || '';

      if (asciiArt && asciiArt.length > 0) {
        this.outputManager?.setContent(asciiArt);
        this.uiManager?.showToast(t('toast.rendered'));
      } else {
        this.uiManager?.showToast(t('toast.render.failed'), 'error');
      }
    } catch (error) {
      console.error('Image upload error:', error);
      const errorMessage = error instanceof Error ? error.message : t('toast.processing.error');
      this.uiManager?.showToast(errorMessage, 'error');
    }
  }

  /**
   * Copy output to clipboard
   */
  async _copyOutput(): Promise<void> {
    const content = this.outputManager?.getContent() || '';
    if (!this.outputManager || this.outputManager.isEmpty()) {
      this.uiManager?.showToast(t('toast.nothing.copy'), 'error');
      return;
    }

    const success = await copyToClipboard(content);
    if (success) {
      this.uiManager?.showToast(t('toast.copied'));
    }
  }

  /**
   * Download output as text file
   */
  _downloadOutput(): void {
    const content = this.outputManager?.getContent() || '';
    if (!this.outputManager || this.outputManager.isEmpty()) {
      this.uiManager?.showToast(t('toast.nothing.download'), 'error');
      return;
    }

    const filename = `ascii-art-${Date.now()}.txt`;
    downloadText(content, filename);
    this.uiManager?.showToast(t('toast.downloaded'));
  }

  /**
   * Clear output
   */
  _clearOutput(): void {
    // Stop marquee animation if playing
    if (this.isMarqueePlaying) {
      this._stopMarquee();
    }

    this.outputManager?.clear();
    const textInput = this.elements['text-input'] as HTMLTextAreaElement | null;
    if (textInput) {
      textInput.value = '';
    }
    this.uiManager?.showToast(t('toast.cleared'));
  }

  /**
   * Handle textarea keydown
   * @param e - Keyboard event
   */
  _handleKeydown(e: KeyboardEvent): void {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this._render();
    }
  }

  /**
   * Load example text
   * @param button - Example button
   */
  _loadExample(button: Element): void {
    // Stop marquee animation if playing
    if (this.isMarqueePlaying) {
      this._stopMarquee();
    }

    const text = button.getAttribute('data-text') || '';
    const textInput = this.elements['text-input'] as HTMLTextAreaElement | null;
    if (textInput) {
      textInput.value = text;
    }
    this._render();
  }

  /**
   * Toggle marquee animation
   */
  _toggleMarquee(): void {
    if (this.isMarqueePlaying) {
      this._stopMarquee();
    } else {
      this._startMarquee();
    }
  }

  /**
   * Start marquee animation
   */
  _startMarquee(): void {
    const output = this.elements['ascii-output'] as HTMLElement | null;
    const playBtn = this.elements['play-btn'] as HTMLElement | null;

    if (!output || !playBtn) return;

    const wrapper = output.parentElement;
    if (!wrapper) return;

    const content = output.textContent || '';
    const defaultText = t('output.empty');
    if (!content || content === defaultText) {
      this.uiManager?.showToast(t('output.placeholder'), 'error');
      return;
    }

    this.isMarqueePlaying = true;
    playBtn.classList.add('playing');
    playBtn.setAttribute('title', t('output.stop'));

    // Update play button icon to pause
    playBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
        <rect x="6" y="4" width="4" height="16"></rect>
        <rect x="14" y="4" width="4" height="16"></rect>
      </svg>
    `;

    // Save original content and create marquee structure
    const originalContent = output.innerHTML;
    output.setAttribute('data-original-content', originalContent);

    // Create marquee content wrapper with single content (no duplication)
    output.innerHTML = `<div class="marquee-content">${originalContent}</div>`;

    // Calculate animation speed based on content width
    const lines = content.split('\n');
    const maxLineWidth = Math.max(...lines.map(line => line.length));

    const baseSpeed = 8;
    const widthFactor = Math.max(0, (maxLineWidth - 50) * 0.05);
    const speed = Math.max(3, Math.min(20, baseSpeed + widthFactor));

    output.style.setProperty('--marquee-speed', `${speed}s`);

    // First scroll: from current position to left (one time)
    const marqueeContent = output.querySelector('.marquee-content') as HTMLElement | null;
    if (marqueeContent) {
      // First animation: scroll from current position
      marqueeContent.style.animation = `marquee-scroll ${speed}s linear forwards`;

      // After first scroll completes, switch to enter animation with a small delay
      marqueeContent.addEventListener('animationend', () => {
        if (this.isMarqueePlaying) {
          // Reset position briefly before entering from right
          marqueeContent.style.animation = 'none';
          marqueeContent.offsetHeight; // Trigger reflow
          marqueeContent.style.animation = `marquee-enter ${speed}s linear infinite`;
        }
      }, { once: true });
    }

    // Add marquee class
    wrapper.parentElement?.classList.add('marquee-active');

    this.uiManager?.showToast(t('toast.animation.started'), 'success');
  }

  /**
   * Stop marquee animation
   */
  _stopMarquee(): void {
    const output = this.elements['ascii-output'] as HTMLElement | null;
    const playBtn = this.elements['play-btn'] as HTMLElement | null;

    if (!output || !playBtn) return;

    const wrapper = output.parentElement;
    if (!wrapper) return;

    this.isMarqueePlaying = false;
    playBtn.classList.remove('playing');
    playBtn.setAttribute('title', t('output.play'));

    // Restore play button icon
    playBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
        <polygon points="5 3 19 12 5 21 5 3"></polygon>
      </svg>
    `;

    // Remove marquee class
    wrapper.parentElement?.classList.remove('marquee-active');

    // Restore original content
    const originalContent = output.getAttribute('data-original-content');
    if (originalContent) {
      output.innerHTML = originalContent;
      output.removeAttribute('data-original-content');
    }

    // Reset styles
    output.style.removeProperty('--marquee-speed');
    output.style.animation = '';

    this.uiManager?.showToast(t('toast.animation.stopped'), 'success');
  }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
  const app = new ASCIIApp();
  await app.init();
});
