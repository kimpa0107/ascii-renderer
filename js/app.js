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
      'play-btn',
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
    
    // Marquee animation state
    this.isMarqueePlaying = false;
    this.marqueeInterval = null;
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
    this.elements['play-btn'].addEventListener('click', () => this._toggleMarquee());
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

    // Stop marquee animation if playing
    if (this.isMarqueePlaying) {
      this._stopMarquee();
    }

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
    // Stop marquee animation if playing
    if (this.isMarqueePlaying) {
      this._stopMarquee();
    }
    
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
    // Stop marquee animation if playing
    if (this.isMarqueePlaying) {
      this._stopMarquee();
    }
    
    const text = button.getAttribute('data-text');
    this.elements['text-input'].value = text;
    this._render();
  }

  /**
   * Toggle marquee animation
   */
  _toggleMarquee() {
    if (this.isMarqueePlaying) {
      this._stopMarquee();
    } else {
      this._startMarquee();
    }
  }

  /**
   * Start marquee animation
   */
  _startMarquee() {
    const output = this.elements['ascii-output'];
    const playBtn = this.elements['play-btn'];
    const wrapper = output.parentElement;

    if (!output || !wrapper) return;

    const content = output.textContent;
    if (!content || content === 'Render output will appear here...') {
      this.uiManager.showToast('Please render some text first', 'error');
      return;
    }

    this.isMarqueePlaying = true;
    playBtn.classList.add('playing');
    playBtn.setAttribute('title', 'Stop animation');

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
    const marqueeContent = output.querySelector('.marquee-content');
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
    wrapper.parentElement.classList.add('marquee-active');

    this.uiManager.showToast('Animation started', 'success');
  }

  /**
   * Stop marquee animation
   */
  _stopMarquee() {
    const output = this.elements['ascii-output'];
    const playBtn = this.elements['play-btn'];
    const wrapper = output.parentElement;

    if (!output || !wrapper) return;

    this.isMarqueePlaying = false;
    playBtn.classList.remove('playing');
    playBtn.setAttribute('title', 'Play animation');

    // Restore play button icon
    playBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
        <polygon points="5 3 19 12 5 21 5 3"></polygon>
      </svg>
    `;

    // Remove marquee class
    wrapper.parentElement.classList.remove('marquee-active');

    // Restore original content
    const originalContent = output.getAttribute('data-original-content');
    if (originalContent) {
      output.innerHTML = originalContent;
      output.removeAttribute('data-original-content');
    }

    // Reset styles
    output.style.removeProperty('--marquee-speed');
    output.style.animation = '';

    this.uiManager.showToast('Animation stopped', 'success');
  }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new ASCIIApp();
  app.init();
});
