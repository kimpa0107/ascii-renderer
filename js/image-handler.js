/**
 * Image Handler - Handles image loading and ASCII conversion
 */

import { CONFIG } from './config.js';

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
        reject(new Error('Please select a valid image file'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => this._loadImage(e.target.result, resolve, reject);
      reader.onerror = () => reject(new Error('Failed to read file'));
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
    img.onerror = () => reject(new Error('Failed to load image'));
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
    const scale = Math.min(maxWidth / width, maxHeight / height);
    if (scale >= 1) {
      return { width: Math.floor(width), height: Math.floor(height) };
    }
    return {
      width: Math.floor(width * scale),
      height: Math.floor(height * scale),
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
   */
  async handleFileChange(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const asciiArt = await this.processFile(file);
      this.onImageProcessed(asciiArt);
    } catch (error) {
      console.error('Image processing error:', error);
      throw error;
    } finally {
      event.target.value = '';
    }
  }
}
