/**
 * Image Handler - Handles image loading and ASCII conversion
 */

import { CONFIG } from './config.js';
import { t } from './i18n/index.js';

export class ImageHandler {
  constructor(renderer, onImageProcessed) {
    this.renderer = renderer;
    this.onImageProcessed = onImageProcessed;
    this.canvas = null;
    this.ctx = null;
  }

  /**
   * Initialize canvas for image processing
   */
  initCanvas() {
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.ctx = this.canvas.getContext('2d');
    }
  }

  /**
   * Trigger file selection
   * @param {HTMLInputElement} fileInput - File input element
   */
  selectFile(fileInput) {
    fileInput.click();
  }

  /**
   * Process image file
   * @param {File} file - Image file
   * @returns {Promise<string>} ASCII art
   */
  async processFile(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error(t('toast.invalid.image')));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => this._loadImage(e.target.result, resolve, reject);
      reader.onerror = () => reject(new Error(t('toast.read.failed')));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Load image from data URL
   * @param {string} dataUrl - Image data URL
   * @param {Function} resolve - Promise resolve callback
   * @param {Function} reject - Promise reject callback
   */
  _loadImage(dataUrl, resolve, reject) {
    const img = new Image();
    img.onload = () => this._renderImageToASCII(img, resolve, reject);
    img.onerror = () => reject(new Error(t('toast.load.failed')));
    img.src = dataUrl;
  }

  /**
   * Render image to ASCII art
   * @param {HTMLImageElement} img - Loaded image
   * @param {Function} resolve - Promise resolve callback
   * @param {Function} reject - Promise reject callback
   */
  _renderImageToASCII(img, resolve, reject) {
    try {
      this.initCanvas();

      const { maxWidth, maxHeight } = this.renderer.options;
      const dimensions = this._calculateDimensions(img.width, img.height, maxWidth, maxHeight);

      // Validate dimensions before setting canvas size
      if (!dimensions.width || !dimensions.height || dimensions.width <= 0 || dimensions.height <= 0) {
        reject(new Error(t('error.invalid.dimensions')));
        return;
      }

      this.canvas.width = dimensions.width;
      this.canvas.height = dimensions.height;

      this._drawImage(img, dimensions.width, dimensions.height);

      const imageData = this.ctx.getImageData(0, 0, dimensions.width, dimensions.height);
      this.renderer.setDimensions(dimensions.width, dimensions.height);

      const asciiArt = this._convertToASCII(imageData);
      resolve(asciiArt);
    } catch (error) {
      reject(error);
    }
  }

  /**
   * Calculate scaled dimensions maintaining aspect ratio
   * @param {number} width - Original width
   * @param {number} height - Original height
   * @param {number} maxWidth - Maximum width
   * @param {number} maxHeight - Maximum height
   * @returns {{width: number, height: number}} Scaled dimensions
   */
  _calculateDimensions(width, height, maxWidth, maxHeight) {
    // Handle invalid dimensions
    if (!width || !height || width <= 0 || height <= 0) {
      return { width: maxWidth, height: maxHeight };
    }
    
    // Handle invalid max dimensions
    if (!maxWidth || !maxHeight || maxWidth <= 0 || maxHeight <= 0) {
      maxWidth = 200;
      maxHeight = 120;
    }
    
    const scale = Math.min(maxWidth / width, maxHeight / height);
    
    // Ensure minimum dimensions
    const newWidth = Math.max(1, Math.floor(width * scale));
    const newHeight = Math.max(1, Math.floor(height * scale));
    
    return {
      width: Math.min(newWidth, maxWidth),
      height: Math.min(newHeight, maxHeight),
    };
  }

  /**
   * Draw image on canvas with high quality
   * @param {HTMLImageElement} img - Image to draw
   * @param {number} width - Target width
   * @param {number} height - Target height
   */
  _drawImage(img, width, height) {
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
    this.ctx.drawImage(img, 0, 0, width, height);
  }

  /**
   * Convert image data to ASCII
   * @param {ImageData} imageData - Image data
   * @returns {string} ASCII art
   */
  _convertToASCII(imageData) {
    return this.renderer.renderImage(imageData, {
      contrast: this.renderer.options.imageContrast,
      gamma: this.renderer.options.imageGamma,
      useLuminance: CONFIG.image.useLuminance,
      sampleSize: CONFIG.image.sampleSize,
      aspectRatio: CONFIG.image.aspectRatio,
    });
  }

  /**
   * Handle file input change
   * @param {Event} event - File input change event
   * @returns {Promise<string>} ASCII art
   */
  async handleFileChange(event) {
    const file = event.target.files[0];
    if (!file) {
      return Promise.resolve('');
    }

    try {
      const asciiArt = await this.processFile(file);
      // Call the callback to update UI
      if (this.onImageProcessed) {
        this.onImageProcessed(asciiArt);
      }
      return asciiArt;
    } catch (error) {
      console.error('Image processing error:', error);
      throw error;
    } finally {
      if (event.target) {
        event.target.value = '';
      }
    }
  }
}
