/**
 * ASCII Renderer - Renders text using special characters
 * @version 2.0.0
 * @license MIT
 */

import { BITMAP_FONT } from './bitmap-font.js';

/**
 * ASCII Renderer Class
 */
export class AsciiRenderer {
  constructor(options = {}) {
    // Default options
    this.options = {
      charset: options.charset || '@#%&*+=-:. ',
      width: options.width || 120,
      height: options.height || 24,
      font: options.font || 'simple',
      cjkGridSize: options.cjkGridSize || 32,
      cjkFontSize: options.cjkFontSize || 48,
      cjkContrast: options.cjkContrast || 1.2,
      cjkGamma: options.cjkGamma || 0.9,
      imageContrast: options.imageContrast || 1.2,
      imageGamma: options.imageGamma || 1.0,
      imageMaxWidth: options.imageMaxWidth || 200,
      imageMaxHeight: options.imageMaxHeight || 120,
      cjkCacheMaxSize: options.cjkCacheMaxSize || 1000,
      ...options,
    };

    // Character sets for different fonts
    this.fonts = {
      simple: '@#%&*+=-:. ',
      block: '█▓▒░ ',
      detailed: '╬╠╣║╗╝╚╔╩╦╣╠║█▓▒░ ',
      shaded: '▓▒░ ',
      matrix: '01',
    };

    // Initialize brightness characters
    this.brightnessChars = this._initBrightnessChars();

    // CJK rendering support
    this.cjkCanvas = null;
    this.cjkContext = null;
    this.cjkFontCache = {};
    this.cjkCacheOrder = [];

    // CJK configuration
    this.cjkGridSize = this.options.cjkGridSize;
    this.cjkFontSize = this.options.cjkFontSize;
    this.cjkCacheMaxSize = this.options.cjkCacheMaxSize;

    // Initialize Canvas for browser environment
    if (typeof document !== 'undefined') {
      this._initCanvas();
    }

    // Bitmap font
    this.bitmapFont = BITMAP_FONT;
  }

  /**
   * Initialize brightness characters based on font
   * @returns {string[]} Brightness character array
   */
  _initBrightnessChars() {
    if (this.options.font && this.fonts[this.options.font]) {
      return this.fonts[this.options.font].split('');
    }
    return this.options.charset.split('');
  }

  /**
   * Initialize CJK canvas
   */
  _initCanvas() {
    this.cjkCanvas = document.createElement('canvas');
    this.cjkCanvas.width = this.cjkFontSize;
    this.cjkCanvas.height = this.cjkFontSize;
    this.cjkContext = this.cjkCanvas.getContext('2d');

    this.cjkContext.font = this._getCJKFont();
    this.cjkContext.textAlign = 'center';
    this.cjkContext.textBaseline = 'middle';
    this.cjkContext.fillStyle = 'white';
    this.cjkContext.imageSmoothingEnabled = true;
    this.cjkContext.imageSmoothingQuality = 'high';
  }

  /**
   * Get CJK font stack
   * @param {number} [fontSize] - Optional font size (defaults to this.cjkFontSize)
   * @returns {string} Font stack
   */
  _getCJKFont(fontSize = this.cjkFontSize) {
    const fonts = [
      'PingFang SC',
      'PingFang TC',
      'PingFang HK',
      'Noto Sans CJK SC',
      'Noto Sans CJK TC',
      'Noto Sans CJK HK',
      'Noto Sans CJK JP',
      'Microsoft YaHei',
      'Malgun Gothic',
      'Apple SD Gothic Neo',
      'Yu Gothic',
      'Meiryo',
      'SimHei',
      'SimSun',
      'sans-serif',
    ];
    return `${fontSize}px ${fonts.map(f => `"${f}"`).join(', ')}`;
  }

  /**
   * Set renderer dimensions
   * @param {number} width - Width in characters
   * @param {number} height - Height in characters
   */
  setDimensions(width, height) {
    this.options.width = Math.max(10, Math.min(500, width));
    this.options.height = Math.max(5, Math.min(200, height));
  }

  /**
   * Set font style
   * @param {string} font - Font name
   */
  setFont(font) {
    if (this.fonts[font]) {
      this.options.font = font;
      this.brightnessChars = this.fonts[font].split('');
    }
  }

  /**
   * Set CJK configuration
   * @param {Object} config - CJK config
   */
  setCJKConfig(config) {
    if (config.renderQuality && this.options.cjkRenderQuality !== config.renderQuality) {
      this.options.cjkRenderQuality = config.renderQuality;
      // Clear cache when quality changes to ensure re-rendering with new quality
      this.clearCJKCache();
    }
    if (config.contrast) {
      this.options.cjkContrast = config.contrast;
      this.clearCJKCache();
    }
    if (config.gamma) {
      this.options.cjkGamma = config.gamma;
      this.clearCJKCache();
    }
  }

  /**
   * Render text as ASCII art
   * @param {string} text - Text to render
   * @param {string} mode - Rendering mode: 'auto', 'bitmap', 'cjk', 'banner'
   * @returns {string} ASCII art
   */
  renderText(text, mode = 'auto') {
    const actualMode = this._determineRenderMode(text, mode);

    switch (actualMode) {
      case 'bitmap':
        return this.renderBitmapText(text.toUpperCase());
      case 'cjk':
        return this.renderCJKText(text);
      case 'banner':
      default:
        return this.createBanner(text).join('\n');
    }
  }

  /**
   * Determine actual render mode
   * @param {string} text - Text to render
   * @param {string} mode - Requested mode
   * @returns {string} Actual mode to use
   */
  _determineRenderMode(text, mode) {
    if (mode !== 'auto') return mode;

    if (this.canRenderCJK(text)) {
      return 'cjk';
    }
    if (text.length <= 20 && this.canRenderBitmap(text.toUpperCase())) {
      return 'bitmap';
    }
    return 'banner';
  }

  /**
   * Create a banner from text
   * @param {string} text - Text to convert
   * @returns {string[]} Array of lines
   */
  createBanner(text) {
    const lines = [];
    const border = this.brightnessChars[0].repeat(this.options.width);
    lines.push(border);

    const padding = Math.max(0, Math.floor((this.options.width - text.length - 4) / 2));
    const leftPad = ' '.repeat(padding);
    const rightPad = ' '.repeat(Math.max(0, this.options.width - text.length - padding - 4));

    lines.push(`${this.brightnessChars[0]} ${leftPad}${text}${rightPad} ${this.brightnessChars[0]}`);
    lines.push(border);

    return lines;
  }

  /**
   * Check if text can be rendered with bitmap font
   * @param {string} text - Text to check
   * @returns {boolean} True if supported
   */
  canRenderBitmap(text) {
    return text.split('').every((char) => this.bitmapFont[char]);
  }

  /**
   * Check if text contains CJK characters
   * @param {string} text - Text to check
   * @returns {boolean} True if contains CJK
   */
  canRenderCJK(text) {
    const cjkRanges = [
      [0x4e00, 0x9fff],
      [0x3400, 0x4dbf],
      [0x20000, 0x2a6df],
      [0xac00, 0xd7af],
    ];

    for (let i = 0; i < text.length; i++) {
      const code = text.codePointAt(i);
      for (const [start, end] of cjkRanges) {
        if (code >= start && code <= end) {
          return true;
        }
      }
      if (code > 0xffff) i++;
    }
    return false;
  }

  /**
   * Render text using bitmap font
   * @param {string} text - Text to render (uppercase)
   * @returns {string} ASCII art
   */
  renderBitmapText(text) {
    const charWidth = 5;
    const charHeight = 7;
    const charSpacing = 1;
    const totalWidth = text.length * (charWidth + charSpacing) - charSpacing;

    // Create output grid
    const outputGrid = Array.from({ length: charHeight }, () =>
      Array(totalWidth).fill(0)
    );

    // Render characters
    for (let i = 0; i < text.length; i++) {
      const bitmap = this.bitmapFont[text[i]];
      if (!bitmap) continue;

      const xOffset = i * (charWidth + charSpacing);
      for (let y = 0; y < charHeight; y++) {
        for (let x = 0; x < charWidth; x++) {
          if (bitmap[y][x]) {
            outputGrid[y][xOffset + x] = 1;
          }
        }
      }
    }

    // Convert to ASCII
    const onChar = this.brightnessChars[0] || '@';
    return outputGrid
      .map((row) => row.map((cell) => (cell ? onChar : ' ')).join(''))
      .join('\n');
  }

  /**
   * Render CJK text
   * @param {string} text - Text to render
   * @returns {string} ASCII art
   */
  renderCJKText(text) {
    const lines = [];
    const chars = [];

    // Generate bitmap for each character
    for (const char of text) {
      chars.push(this.generateCharacterBitmap(char));
    }

    // Render each row
    for (let row = 0; row < this.cjkGridSize; row++) {
      let line = '';
      for (const bitmap of chars) {
        for (let col = 0; col < this.cjkGridSize; col++) {
          const brightness = bitmap[row][col];
          const charIndex = Math.min(
            this.brightnessChars.length - 1,
            Math.max(0, Math.floor(brightness / 255 * (this.brightnessChars.length - 1)))
          );
          line += this.brightnessChars[charIndex] || ' ';
        }
      }
      lines.push(line);
    }

    return lines.join('\n');
  }

  /**
   * Generate character bitmap
   * @param {string} char - Character to render
   * @returns {number[][]} Grayscale grid
   */
  generateCharacterBitmap(char) {
    // Check cache
    if (this.cjkFontCache[char]) {
      this._updateCacheLRU(char);
      return this.cjkFontCache[char];
    }

    if (!this.cjkContext) {
      return this._createPlaceholder();
    }

    const quality = this.options.cjkRenderQuality || 'high';
    let bitmap;

    switch (quality) {
      case 'ultra':
        bitmap = this._renderCharacterUltra(char);
        break;
      case 'high':
        bitmap = this._renderCharacterHighQuality(char);
        break;
      default:
        bitmap = this._renderCharacterStandard(char);
    }

    this._addToCache(char, bitmap);
    return bitmap;
  }

  /**
   * Update cache LRU order
   * @param {string} char - Character
   */
  _updateCacheLRU(char) {
    const index = this.cjkCacheOrder.indexOf(char);
    if (index > -1) {
      this.cjkCacheOrder.splice(index, 1);
    }
    this.cjkCacheOrder.push(char);
  }

  /**
   * Create placeholder bitmap
   * @returns {number[][]} Placeholder
   */
  _createPlaceholder() {
    return Array.from({ length: this.cjkGridSize }, () =>
      Array(this.cjkGridSize).fill(255)
    );
  }

  /**
   * Add to cache with LRU management
   * @param {string} char - Character
   * @param {number[][]} bitmap - Bitmap
   */
  _addToCache(char, bitmap) {
    // Evict if at capacity
    if (this.cjkCacheOrder.length >= this.cjkCacheMaxSize) {
      const lruChar = this.cjkCacheOrder.shift();
      delete this.cjkFontCache[lruChar];
    }

    this.cjkFontCache[char] = bitmap;
    this.cjkCacheOrder.push(char);
  }

  /**
   * Clear CJK cache
   */
  clearCJKCache() {
    this.cjkFontCache = {};
    this.cjkCacheOrder = [];
  }

  /**
   * Render character with standard quality
   * @param {string} char - Character
   * @returns {number[][]} Grayscale grid
   */
  _renderCharacterStandard(char) {
    const padding = Math.floor(this.cjkFontSize * 0.1); // 10% padding
    const innerSize = Math.floor(this.cjkFontSize * 0.8); // 80% of original size

    this.cjkContext.fillStyle = '#000000';
    this.cjkContext.fillRect(0, 0, this.cjkFontSize, this.cjkFontSize);
    this.cjkContext.fillStyle = '#FFFFFF';
    this.cjkContext.font = `${innerSize}px "PingFang SC", "Noto Sans CJK SC", "Malgun Gothic", sans-serif`;
    this.cjkContext.textAlign = 'center';
    this.cjkContext.textBaseline = 'middle';
    this.cjkContext.fillText(char, this.cjkFontSize / 2, this.cjkFontSize / 2 + innerSize * 0.05);

    const imageData = this.cjkContext.getImageData(0, 0, this.cjkFontSize, this.cjkFontSize);
    return this._processImageData(imageData);
  }

  /**
   * Render character with high quality
   * @param {string} char - Character
   * @returns {number[][]} Grayscale grid
   */
  _renderCharacterHighQuality(char) {
    const renderScale = 2.5;
    const renderSize = Math.floor(this.cjkFontSize * renderScale);
    const padding = Math.floor(renderSize * 0.1); // 10% padding to prevent clipping
    const innerSize = renderSize - padding * 2;

    // Save state
    const origWidth = this.cjkCanvas.width;
    const origHeight = this.cjkCanvas.height;
    const origFont = this.cjkContext.font;

    // Resize for high quality
    this.cjkCanvas.width = renderSize;
    this.cjkCanvas.height = renderSize;
    this.cjkContext.font = `${innerSize}px "PingFang SC", "Noto Sans CJK SC", "Malgun Gothic", sans-serif`;

    // Render with black background and white text
    this.cjkContext.fillStyle = '#000000';
    this.cjkContext.fillRect(0, 0, renderSize, renderSize);
    this.cjkContext.fillStyle = '#FFFFFF';
    this.cjkContext.textAlign = 'center';
    this.cjkContext.textBaseline = 'middle';
    this.cjkContext.fillText(char, renderSize / 2, renderSize / 2 + innerSize * 0.05);

    const imageData = this.cjkContext.getImageData(0, 0, renderSize, renderSize);

    // Restore state
    this.cjkCanvas.width = origWidth;
    this.cjkCanvas.height = origHeight;
    this.cjkContext.font = origFont;

    return this._processImageData(imageData);
  }

  /**
   * Render character with ultra quality
   * @param {string} char - Character
   * @returns {number[][]} Grayscale grid
   */
  _renderCharacterUltra(char) {
    const renderScale = 4.0; // Higher scale for ultra quality
    const renderSize = Math.floor(this.cjkFontSize * renderScale);
    const padding = Math.floor(renderSize * 0.1);
    const innerSize = renderSize - padding * 2;

    // Save state
    const origWidth = this.cjkCanvas.width;
    const origHeight = this.cjkCanvas.height;
    const origFont = this.cjkContext.font;

    // Resize for ultra quality
    this.cjkCanvas.width = renderSize;
    this.cjkCanvas.height = renderSize;
    this.cjkContext.font = `${innerSize}px "PingFang SC", "Noto Sans CJK SC", "Malgun Gothic", sans-serif`;

    // Render with black background and white text
    this.cjkContext.fillStyle = '#000000';
    this.cjkContext.fillRect(0, 0, renderSize, renderSize);
    this.cjkContext.fillStyle = '#FFFFFF';
    this.cjkContext.textAlign = 'center';
    this.cjkContext.textBaseline = 'middle';
    this.cjkContext.fillText(char, renderSize / 2, renderSize / 2 + innerSize * 0.05);

    const imageData = this.cjkContext.getImageData(0, 0, renderSize, renderSize);

    // Restore state
    this.cjkCanvas.width = origWidth;
    this.cjkCanvas.height = origHeight;
    this.cjkContext.font = origFont;

    return this._processImageData(imageData);
  }

  /**
   * Process image data to grayscale grid
   * @param {ImageData} imageData - Image data
   * @returns {number[][]} Grayscale grid
   */
  _processImageData(imageData) {
    const { width, height } = imageData;
    const bitmap = [];
    const scaleX = width / this.cjkGridSize;
    const scaleY = height / this.cjkGridSize;
    const contrast = this.options.cjkContrast;
    const gamma = this.options.cjkGamma;

    for (let y = 0; y < this.cjkGridSize; y++) {
      bitmap[y] = [];
      for (let x = 0; x < this.cjkGridSize; x++) {
        const brightness = this._sampleBrightness(
          imageData,
          x * scaleX,
          y * scaleY,
          width,
          height
        );

        // Apply contrast and gamma
        let adjusted = ((brightness / 255 - 0.5) * contrast + 0.5) * 255;
        adjusted = Math.max(0, Math.min(255, adjusted));
        adjusted = 255 * Math.pow(adjusted / 255, gamma);

        // Invert: text is dark
        bitmap[y][x] = 255 - Math.floor(adjusted);
      }
    }

    return bitmap;
  }

  /**
   * Sample brightness at position with bilinear interpolation
   * @param {ImageData} imageData - Image data
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number} width - Image width
   * @param {number} height - Image height
   * @returns {number} Brightness value
   */
  _sampleBrightness(imageData, x, y, width, height) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(width - 1, x0 + 1);
    const y1 = Math.min(height - 1, y0 + 1);
    const wx = x - x0;
    const wy = y - y0;

    const getBrightness = (px, py) => {
      const idx = (py * width + px) * 4;
      return (imageData.data[idx] + imageData.data[idx + 1] + imageData.data[idx + 2]) / 3;
    };

    // Bilinear interpolation
    return (
      (1 - wx) * (1 - wy) * getBrightness(x0, y0) +
      wx * (1 - wy) * getBrightness(x1, y0) +
      (1 - wx) * wy * getBrightness(x0, y1) +
      wx * wy * getBrightness(x1, y1)
    );
  }

  /**
   * Convert image data to ASCII art
   * @param {ImageData} imageData - Image data
   * @param {Object} options - Rendering options
   * @returns {string} ASCII art
   */
  renderImage(imageData, options = {}) {
    const { width, height } = imageData;
    const contrast = options.contrast ?? this.options.imageContrast ?? 1.2;
    const gamma = options.gamma ?? this.options.imageGamma ?? 1.0;
    const useLuminance = options.useLuminance ?? true;
    const aspectRatio = options.aspectRatio ?? 2.0;

    const outputWidth = width;
    const outputHeight = Math.max(1, Math.floor(height / aspectRatio));
    const asciiLines = [];

    for (let row = 0; row < outputHeight; row++) {
      let line = '';
      const yStart = Math.floor(row * aspectRatio);
      const yEnd = Math.min(height, yStart + Math.floor(aspectRatio));

      for (let x = 0; x < outputWidth; x++) {
        let totalR = 0, totalG = 0, totalB = 0;
        let sampleCount = 0;

        for (let y = yStart; y < yEnd; y++) {
          const idx = (y * width + x) * 4;
          totalR += imageData.data[idx];
          totalG += imageData.data[idx + 1];
          totalB += imageData.data[idx + 2];
          sampleCount++;
        }

        const r = totalR / sampleCount;
        const g = totalG / sampleCount;
        const b = totalB / sampleCount;

        // Calculate brightness
        const brightness = useLuminance
          ? 0.299 * r + 0.587 * g + 0.114 * b
          : (r + g + b) / 3;

        // Apply contrast and gamma
        let adjusted = ((brightness / 255 - 0.5) * contrast + 0.5) * 255;
        adjusted = Math.max(0, Math.min(255, adjusted));
        adjusted = 255 * Math.pow(adjusted / 255, gamma);

        // Map to character
        const charIndex = Math.min(
          this.brightnessChars.length - 1,
          Math.max(0, Math.floor((adjusted / 255) * (this.brightnessChars.length - 1) + 0.5))
        );
        line += this.brightnessChars[charIndex] || ' ';
      }
      asciiLines.push(line);
    }

    return asciiLines.join('\n');
  }
}
