/**
 * Demo Application for ASCII Renderer
 */

import { AsciiRenderer } from './ascii-renderer.js';
import { CONFIG, RENDER_MODES } from './config.js';
import { countCJKCharacters, containsCJK, downloadText, copyToClipboard } from './utils.js';
import { UIManager, OutputManager } from './ui.js';
import { ImageHandler } from './image-handler.js';
import { initDropdowns } from './dropdown.js';

/**
 * Main Application Class
 */
class ASCIIApp {
  constructor() {
    this.renderer = null;
    this.uiManager = null;
    this.outputManager = null;
    this.imageHandler = null;

    // DOM elements
    this.elements = {};

    // State
    this.currentMode = RENDER_MODES.AUTO;
  }

  /**
   * Initialize application
   */
  init() {
    this._initElements();
    this._initRenderer();
    this._initManagers();
    this._initImageHandler();
    this._bindEvents();
    this._render();
  }

  /**
   * Initialize DOM element references
   */
  _initElements() {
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
      'copy-btn',
      'download-btn',
      'clear-btn',
      'toast',
    ];

    this.elements = {};
    for (const id of ids) {
      this.elements[id] = document.getElementById(id);
    }

    this.elements.exampleButtons = document.querySelectorAll('.example-btn');

    // Initialize custom dropdowns
    this.dropdowns = initDropdowns('select.custom-select');
  }

  /**
   * Initialize ASCII renderer
   */
  _initRenderer() {
    this.renderer = new AsciiRenderer(CONFIG.renderer);
  }

  /**
   * Initialize UI and Output managers
   */
  _initManagers() {
    this.uiManager = new UIManager(CONFIG.toast);
    this.uiManager.init('toast');

    this.outputManager = new OutputManager(this.elements['ascii-output']);
  }

  /**
   * Initialize image handler
   */
  _initImageHandler() {
    this.imageHandler = new ImageHandler(
      this.renderer,
      (asciiArt) => this.outputManager.setContent(asciiArt)
    );
  }

  /**
   * Bind event listeners
   */
  _bindEvents() {
    // Main action buttons
    this.elements['render-btn'].addEventListener('click', () => this._render());
    this.elements['image-btn'].addEventListener('click', () => this._handleImageClick());
    this.elements['image-upload'].addEventListener('change', (e) => this._handleImageUpload(e));

    // Output actions
    this.elements['copy-btn'].addEventListener('click', () => this._copyOutput());
    this.elements['download-btn'].addEventListener('click', () => this._downloadOutput());
    this.elements['clear-btn'].addEventListener('click', () => this._clearOutput());

    // Input events
    this.elements['text-input'].addEventListener('keydown', (e) => this._handleKeydown(e));
    this.elements['font-select'].addEventListener('change', () => this._render());
    this.elements['render-mode'].addEventListener('change', () => this._render());
    this.elements['cjk-quality'].addEventListener('change', () => this._render());
    this.elements['width-input'].addEventListener('change', () => this._render());
    this.elements['height-input'].addEventListener('input', () => this._render());

    // Example buttons
    this.elements.exampleButtons.forEach((button) => {
      button.addEventListener('click', () => this._loadExample(button));
    });
  }

  /**
   * Update renderer configuration from UI
   */
  _updateRendererConfig() {
    const width = parseInt(this.elements['width-input'].value) || 80;
    const height = parseInt(this.elements['height-input'].value) || 24;
    const font = this.elements['font-select'].value;
    const quality = this.elements['cjk-quality'].value;

    this.renderer.setDimensions(width, height);
    this.renderer.setFont(font);
    this.renderer.setCJKConfig({ renderQuality: quality });
  }

  /**
   * Render text
   */
  _render() {
    this._updateRendererConfig();

    const text = this.elements['text-input'].value.trim();
    if (!text) {
      this.outputManager.setContent('Please enter some text.');
      return;
    }

    try {
      const mode = this.elements['render-mode'].value;
      this.currentMode = mode;

      // Log CJK detection
      if (containsCJK(text, CONFIG.cjkRanges) && mode !== RENDER_MODES.CJK) {
        console.log('Text contains CJK characters. Consider using "CJK" mode.');
      }

      const asciiArt = this.renderer.renderText(text, mode);
      this.outputManager.setContent(asciiArt);
    } catch (error) {
      this.outputManager.setContent(`Error: ${error.message}`);
      console.error('Render error:', error);
    }
  }

  /**
   * Handle image button click
   */
  _handleImageClick() {
    this.imageHandler.selectFile(this.elements['image-upload']);
  }

  /**
   * Handle image upload
   * @param {Event} event - File input change event
   */
  async _handleImageUpload(event) {
    try {
      const file = event.target?.files?.[0];
      if (!file) {
        return;
      }
      
      const asciiArt = await this.imageHandler.handleFileChange(event);
      
      if (asciiArt && asciiArt.length > 0) {
        this.outputManager.setContent(asciiArt);
        this.uiManager.showToast('Image rendered successfully!');
      } else {
        this.uiManager.showToast('Failed to generate ASCII art', 'error');
      }
    } catch (error) {
      console.error('Image upload error:', error);
      this.uiManager.showToast(error.message || 'Failed to process image', 'error');
    }
  }

  /**
   * Copy output to clipboard
   */
  async _copyOutput() {
    const content = this.outputManager.getContent();
    if (this.outputManager.isEmpty()) {
      this.uiManager.showToast('Nothing to copy!', 'error');
      return;
    }

    const success = await copyToClipboard(content);
    if (success) {
      this.uiManager.showToast('Copied to clipboard!');
    }
  }

  /**
   * Download output as text file
   */
  _downloadOutput() {
    const content = this.outputManager.getContent();
    if (this.outputManager.isEmpty()) {
      this.uiManager.showToast('Nothing to download!', 'error');
      return;
    }

    const filename = `ascii-art-${Date.now()}.txt`;
    downloadText(content, filename);
    this.uiManager.showToast('Downloaded!');
  }

  /**
   * Clear output
   */
  _clearOutput() {
    this.outputManager.clear();
    this.elements['text-input'].value = '';
    this.uiManager.showToast('Output cleared');
  }

  /**
   * Handle textarea keydown
   * @param {KeyboardEvent} e - Keyboard event
   */
  _handleKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this._render();
    }
  }

  /**
   * Load example text
   * @param {HTMLElement} button - Example button
   */
  _loadExample(button) {
    const text = button.getAttribute('data-text');
    this.elements['text-input'].value = text;
    this._render();
  }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new ASCIIApp();
  app.init();
});
