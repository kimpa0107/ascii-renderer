/**
 * ASCII Renderer - Renders text using special characters
 * @version 1.0.0
 * @license MIT
 */

class AsciiRenderer {
  /**
   * Create an ASCII renderer
   * @param {Object} options - Configuration options
   * @param {string} options.charset - Character set to use for rendering
   * @param {number} options.width - Width of output in characters
   * @param {number} options.height - Height of output in characters
   * @param {string} options.font - Font style ('simple', 'block', 'detailed')
   */
  constructor(options = {}) {
    this.options = {
      charset: options.charset || '@#%&*+=-:. ',
      width: options.width || 120,
      height: options.height || 24,
      font: options.font || 'simple',
      cjkGridSize: options.cjkGridSize || 32,  // Increased from 24 to 32 for better CJK detail
      cjkFontSize: options.cjkFontSize || 48,  // Increased from 24 to 48 for sharper rendering
      cjkCharSpacing: options.cjkCharSpacing || Math.max(2, Math.floor((options.cjkGridSize || 32) / 10)), // Improved spacing
      cjkRenderQuality: options.cjkRenderQuality || 'high', // Default to 'high' quality
      cjkCacheMaxSize: options.cjkCacheMaxSize || 1000, // Increased cache for better performance
      cjkContrast: options.cjkContrast || 1.2, // Contrast enhancement factor
      cjkGamma: options.cjkGamma || 0.9, // Gamma correction for better tonal range
      imageContrast: options.imageContrast || 1.2, // Image contrast enhancement
      imageGamma: options.imageGamma || 1.0, // Image gamma correction
      imageMaxWidth: options.imageMaxWidth || 200, // Maximum image width for ASCII rendering (increased from 100)
      imageMaxHeight: options.imageMaxHeight || 120, // Maximum image height for ASCII rendering (increased from 60)
      ...options
    };

    // Define character sets for different fonts
    this.fonts = {
      simple: '@#%&*+=-:. ',
      block: '█▓▒░ ',
      detailed: '╬╠╣║╗╝╚╔╩╦╣╠║█▓▒░ ',
      shaded: '▓▒░ ',
      matrix: '01'
    };

    // Default character mapping for brightness levels (0-255)
    this.brightnessChars = this.options.charset.split('');

    // If font option is provided, use corresponding charset
    if (this.options.font && this.fonts[this.options.font]) {
      this.brightnessChars = this.fonts[this.options.font].split('');
    }

    // CJK rendering support
    this.cjkCanvas = null;
    this.cjkContext = null;
    this.cjkFontCache = {}; // Character bitmap cache: {char: {bitmap, lastAccess}}
    this.cjkCacheOrder = []; // LRU order: most recent at end
    this.cjkGridSize = this.options.cjkGridSize;
    this.cjkFontSize = this.options.cjkFontSize;
    this.cjkCacheMaxSize = this.options.cjkCacheMaxSize;

    // Initialize Canvas for dynamic character rendering (browser only)
    if (typeof document !== 'undefined') {
      this.cjkCanvas = document.createElement('canvas');
      this.cjkCanvas.width = this.cjkFontSize;
      this.cjkCanvas.height = this.cjkFontSize;
      this.cjkContext = this.cjkCanvas.getContext('2d');
      // Enhanced font stack with better CJK font prioritization
      this.cjkContext.font = `${this.cjkFontSize}px "PingFang SC", "PingFang TC", "PingFang HK", "Noto Sans CJK SC", "Noto Sans CJK TC", "Noto Sans CJK HK", "Noto Sans CJK JP", "Microsoft YaHei", "Malgun Gothic", "Apple SD Gothic Neo", "Yu Gothic", "Meiryo", "SimHei", "SimSun", "sans-serif"`;
      this.cjkContext.textAlign = 'center';
      this.cjkContext.textBaseline = 'middle';
      this.cjkContext.fillStyle = 'white';
      // Enable anti-aliasing for smoother rendering
      this.cjkContext.imageSmoothingEnabled = true;
      this.cjkContext.imageSmoothingQuality = 'high';
    }

    // 5x7 bitmap font for uppercase letters
    this.bitmapFont = {
      'A': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,1,1,1,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1]
      ],
      'B': [
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,1,1,1,0]
      ],
      'C': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'D': [
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,1,1,1,0]
      ],
      'E': [
        [1,1,1,1,1],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,1,1,1,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,1,1,1,1]
      ],
      'F': [
        [1,1,1,1,1],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,1,1,1,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,0]
      ],
      'G': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,0],
        [1,0,1,1,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'H': [
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,1,1,1,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1]
      ],
      'I': [
        [1,1,1,1,1],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [1,1,1,1,1]
      ],
      'J': [
        [1,1,1,1,1],
        [0,0,0,1,0],
        [0,0,0,1,0],
        [0,0,0,1,0],
        [1,0,0,1,0],
        [1,0,0,1,0],
        [0,1,1,0,0]
      ],
      'K': [
        [1,0,0,0,1],
        [1,0,0,1,0],
        [1,0,1,0,0],
        [1,1,0,0,0],
        [1,0,1,0,0],
        [1,0,0,1,0],
        [1,0,0,0,1]
      ],
      'L': [
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,1,1,1,1]
      ],
      'M': [
        [1,0,0,0,1],
        [1,1,0,1,1],
        [1,0,1,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1]
      ],
      'N': [
        [1,0,0,0,1],
        [1,1,0,0,1],
        [1,0,1,0,1],
        [1,0,0,1,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1]
      ],
      'O': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'P': [
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,1,1,1,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,0]
      ],
      'Q': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,1,0,1],
        [1,0,0,1,0],
        [0,1,1,0,1]
      ],
      'R': [
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,1,1,1,0],
        [1,0,1,0,0],
        [1,0,0,1,0],
        [1,0,0,0,1]
      ],
      'S': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,0],
        [0,1,1,1,0],
        [0,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'T': [
        [1,1,1,1,1],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0]
      ],
      'U': [
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'V': [
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,0,1,0],
        [0,1,0,1,0],
        [0,0,1,0,0]
      ],
      'W': [
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,1,0,1],
        [1,0,1,0,1],
        [1,1,0,1,1],
        [1,0,0,0,1]
      ],
      'X': [
        [1,0,0,0,1],
        [0,1,0,1,0],
        [0,1,0,1,0],
        [0,0,1,0,0],
        [0,1,0,1,0],
        [0,1,0,1,0],
        [1,0,0,0,1]
      ],
      'Y': [
        [1,0,0,0,1],
        [0,1,0,1,0],
        [0,1,0,1,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0]
      ],
      'Z': [
        [1,1,1,1,1],
        [0,0,0,0,1],
        [0,0,0,1,0],
        [0,0,1,0,0],
        [0,1,0,0,0],
        [1,0,0,0,0],
        [1,1,1,1,1]
      ],
      ' ': [
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0]
      ],
      '!': [
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,0,0,0],
        [0,0,1,0,0]
      ],
      '?': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [0,0,0,0,1],
        [0,0,0,1,0],
        [0,0,1,0,0],
        [0,0,0,0,0],
        [0,0,1,0,0]
      ],
      '.': [
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,1,0,0]
      ],
      ',': [
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,1,0,0,0]
      ],
      '0': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,1,1],
        [1,0,1,0,1],
        [1,1,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      '1': [
        [0,0,1,0,0],
        [0,1,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,1,1,1,0]
      ],
      '2': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [0,0,0,0,1],
        [0,0,0,1,0],
        [0,0,1,0,0],
        [0,1,0,0,0],
        [1,1,1,1,1]
      ],
      '3': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [0,0,0,0,1],
        [0,0,1,1,0],
        [0,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      '4': [
        [0,0,0,1,0],
        [0,0,1,1,0],
        [0,1,0,1,0],
        [1,0,0,1,0],
        [1,1,1,1,1],
        [0,0,0,1,0],
        [0,0,0,1,0]
      ],
      '5': [
        [1,1,1,1,1],
        [1,0,0,0,0],
        [1,1,1,1,0],
        [0,0,0,0,1],
        [0,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      '6': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,0],
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      '7': [
        [1,1,1,1,1],
        [0,0,0,0,1],
        [0,0,0,1,0],
        [0,0,1,0,0],
        [0,1,0,0,0],
        [0,1,0,0,0],
        [0,1,0,0,0]
      ],
      '8': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      '9': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,1],
        [0,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ]
    };
  }

  /**
   * Render text as ASCII art
   * @param {string} text - Text to render
   * @param {string} mode - Rendering mode: 'auto', 'bitmap', or 'banner'
   * @returns {string} ASCII art representation
   */
  renderText(text, mode = 'auto') {
    // Convert text to uppercase for bitmap font (limited character set)
    const upperText = text.toUpperCase();

    // Determine rendering mode
    let actualMode = mode;
    if (mode === 'auto') {
      // Auto mode: prioritize CJK detection, then bitmap for short English text
      if (this.canRenderCJK(text)) {
        actualMode = 'cjk';
      } else if (text.length <= 20 && this.canRenderBitmap(upperText)) {
        actualMode = 'bitmap';
      } else {
        actualMode = 'banner';
      }
    }

    // Render based on mode
    switch (actualMode) {
      case 'bitmap':
        return this.renderBitmapText(upperText);
      case 'cjk':
        return this.renderCJKText(text);
      default:
        return this.createBanner(text).join('\n');
    }
  }

  /**
   * Create a simple banner from text
   * @param {string} text - Text to convert to banner
   * @returns {string[]} Array of lines
   */
  createBanner(text) {
    const lines = [];

    // Simple decorative border
    const border = this.brightnessChars[0].repeat(this.options.width);
    lines.push(border);

    // Center the text
    const padding = Math.max(0, Math.floor((this.options.width - text.length - 4) / 2));
    const leftPad = ' '.repeat(padding);
    const rightPad = ' '.repeat(Math.max(0, this.options.width - text.length - padding - 4));

    lines.push(`${this.brightnessChars[0]} ${leftPad}${text}${rightPad} ${this.brightnessChars[0]}`);

    lines.push(border);

    return lines;
  }

  /**
   * Check if all characters in text can be rendered with bitmap font
   * @param {string} text - Text to check
   * @returns {boolean} True if all characters are supported
   */
  canRenderBitmap(text) {
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (!this.bitmapFont[char]) {
        return false;
      }
    }
    return true;
  }

  /**
   * Check if text contains CJK characters
   * @param {string} text - Text to check
   * @returns {boolean} True if text contains CJK characters
   */
  canRenderCJK(text) {
    for (let i = 0; i < text.length; i++) {
      const code = text.codePointAt(i);
      // CJK Unified Ideographs + CJK Extensions + Hangul Syllables
      if ((code >= 0x4E00 && code <= 0x9FFF) ||    // CJK Unified Ideographs
          (code >= 0x3400 && code <= 0x4DBF) ||    // CJK Extension A
          (code >= 0x20000 && code <= 0x2A6DF) ||  // CJK Extension B
          (code >= 0xAC00 && code <= 0xD7AF)) {    // Hangul Syllables
        return true;
      }
      // Skip surrogate pairs (they were handled by codePointAt)
      if (code > 0xFFFF) {
        i++;
      }
    }
    return false;
  }

  /**
   * Render text using bitmap font
   * @param {string} text - Text to render (uppercase, supported chars only)
   * @returns {string} ASCII art representation
   */
  renderBitmapText(text) {
    const charWidth = 5;
    const charHeight = 7;
    const charSpacing = 1;

    // Calculate total width including spacing
    const totalWidth = text.length * (charWidth + charSpacing) - charSpacing;
    const totalHeight = charHeight;

    // Create 2D array for output
    const outputGrid = [];
    for (let y = 0; y < totalHeight; y++) {
      outputGrid[y] = new Array(totalWidth).fill(0);
    }

    // Render each character
    for (let charIndex = 0; charIndex < text.length; charIndex++) {
      const char = text[charIndex];
      const bitmap = this.bitmapFont[char];

      if (!bitmap) continue;

      const xOffset = charIndex * (charWidth + charSpacing);

      for (let y = 0; y < charHeight; y++) {
        for (let x = 0; x < charWidth; x++) {
          if (bitmap[y][x]) {
            outputGrid[y][xOffset + x] = 1;
          }
        }
      }
    }

    // Convert grid to ASCII string
    const asciiLines = [];
    for (let y = 0; y < totalHeight; y++) {
      let line = '';
      for (let x = 0; x < totalWidth; x++) {
        if (outputGrid[y][x]) {
          // Use first character from charset for "on" pixels
          line += this.brightnessChars[0] || '@';
        } else {
          // Use space for "off" pixels
          line += ' ';
        }
      }
      asciiLines.push(line);
    }

    return asciiLines.join('\n');
  }

  /**
   * Convert image data to ASCII art
   * @param {ImageData} imageData - Image data from canvas
   * @param {Object} options - Rendering options
   * @param {number} options.contrast - Contrast enhancement (0.5-2.0, default 1.2)
   * @param {number} options.gamma - Gamma correction (0.5-1.5, default 1.0)
   * @param {boolean} options.useLuminance - Use perceptual luminance instead of average (default true)
   * @param {number} options.sampleSize - Pixel sampling size for anti-aliasing (1-4, default 1)
   * @param {number} options.aspectRatio - Character aspect ratio correction (default 2.0, meaning chars are ~2x taller than wide)
   * @returns {string} ASCII art representation
   */
  renderImage(imageData, options = {}) {
    const { width, height } = imageData;
    const contrast = options.contrast !== undefined ? options.contrast : (this.options.imageContrast || 1.2);
    const gamma = options.gamma !== undefined ? options.gamma : (this.options.imageGamma || 1.0);
    const useLuminance = options.useLuminance !== undefined ? options.useLuminance : true;
    const sampleSize = options.sampleSize || 1;
    const aspectRatio = options.aspectRatio !== undefined ? options.aspectRatio : 2.0; // Character is ~2x taller than wide

    // Apply aspect ratio correction: sample more vertical pixels per character row
    // This reduces the number of output rows to compensate for tall characters
    const outputWidth = width;
    const outputHeight = Math.floor(height / aspectRatio);

    const asciiLines = [];

    for (let row = 0; row < outputHeight; row++) {
      let line = '';
      // Map output row back to image y-coordinate (sample multiple rows)
      const yStart = Math.floor(row * aspectRatio);
      const yEnd = Math.min(height, yStart + Math.floor(aspectRatio));
      
      for (let x = 0; x < outputWidth; x++) {
        // Sample a region for this character cell
        let totalR = 0, totalG = 0, totalB = 0;
        let sampleCount = 0;

        for (let y = yStart; y < yEnd; y++) {
          const idx = (y * width + x) * 4;
          totalR += imageData.data[idx];
          totalG += imageData.data[idx + 1];
          totalB += imageData.data[idx + 2];
          sampleCount++;
        }

        // Average the sampled pixels
        const r = totalR / sampleCount;
        const g = totalG / sampleCount;
        const b = totalB / sampleCount;

        // Calculate brightness using perceptual luminance formula or simple average
        let brightness;
        if (useLuminance) {
          // ITU-R BT.601 luminance formula for better perceptual accuracy
          brightness = 0.299 * r + 0.587 * g + 0.114 * b;
        } else {
          brightness = (r + g + b) / 3;
        }

        // Apply contrast enhancement
        brightness = ((brightness / 255 - 0.5) * contrast + 0.5) * 255;
        brightness = Math.max(0, Math.min(255, brightness));

        // Apply gamma correction
        brightness = 255 * Math.pow(brightness / 255, gamma);

        // Map brightness to character with higher precision
        const charIndex = Math.min(
          this.brightnessChars.length - 1,
          Math.max(0, Math.floor(brightness / 255 * (this.brightnessChars.length - 1) + 0.5))
        );
        line += this.brightnessChars[charIndex] || ' ';
      }
      asciiLines.push(line);
    }

    return asciiLines.join('\n');
  }

  /**
   * Generate grayscale bitmap for a character using Canvas rendering
   * @param {string} char - Character to render
   * @returns {number[][]} cjkGridSize x cjkGridSize grayscale grid (0=black, 255=white)
   */
  generateCharacterBitmap(char) {
    // Check cache with LRU update
    if (this.cjkFontCache[char]) {
      // Update LRU order: move to most recent position
      const index = this.cjkCacheOrder.indexOf(char);
      if (index > -1) {
        this.cjkCacheOrder.splice(index, 1);
      }
      this.cjkCacheOrder.push(char);
      return this.cjkFontCache[char];
    }

    // If no Canvas context available (Node.js or no document), return placeholder
    if (!this.cjkContext) {
      return this.createCJKPlaceholder();
    }

    let bitmap;
    const quality = this.options.cjkRenderQuality;

    if (quality === 'ultra') {
      // Ultra quality: render at 2x resolution and downsample with anti-aliasing
      bitmap = this.renderCharacterUltraQuality(char);
    } else if (quality === 'high') {
      // High quality: use anti-aliasing with weighted threshold
      bitmap = this.renderCharacterHighQuality(char);
    } else {
      // Standard quality: simple thresholding
      bitmap = this.renderCharacterStandardQuality(char);
    }

    // Cache result with LRU management
    this.addToCache(char, bitmap);
    return bitmap;
  }

  /**
   * Add character bitmap to cache with LRU management
   * @param {string} char - Character to cache
   * @param {number[][]} bitmap - Bitmap to cache
   */
  addToCache(char, bitmap) {
    // Remove least recently used items if cache exceeds max size
    if (this.cjkCacheOrder.length >= this.cjkCacheMaxSize) {
      const lruChar = this.cjkCacheOrder.shift();
      delete this.cjkFontCache[lruChar];
    }

    // Add to cache
    this.cjkFontCache[char] = bitmap;
    this.cjkCacheOrder.push(char);
  }

  /**
   * Clear CJK character cache
   */
  clearCJKCache() {
    this.cjkFontCache = {};
    this.cjkCacheOrder = [];
  }

  /**
   * Render character with standard quality (grayscale)
   * @param {string} char - Character to render
   * @returns {number[][]} Grayscale grid (0=black, 255=white)
   */
  renderCharacterStandardQuality(char) {
    // Clear canvas
    this.cjkContext.clearRect(0, 0, this.cjkFontSize, this.cjkFontSize);

    // Render character
    this.cjkContext.fillText(char, this.cjkFontSize / 2, this.cjkFontSize / 2);

    // Get pixel data
    const imageData = this.cjkContext.getImageData(0, 0, this.cjkFontSize, this.cjkFontSize);
    const bitmap = [];

    // Convert to bitmap with contrast and gamma correction
    const scaleX = this.cjkFontSize / this.cjkGridSize;
    const scaleY = this.cjkFontSize / this.cjkGridSize;
    const contrast = this.options.cjkContrast;
    const gamma = this.options.cjkGamma;

    for (let y = 0; y < this.cjkGridSize; y++) {
      bitmap[y] = [];
      for (let x = 0; x < this.cjkGridSize; x++) {
        // Map grid coordinate to image coordinate using bilinear interpolation
        const srcX = x * scaleX;
        const srcY = y * scaleY;
        const x0 = Math.floor(srcX);
        const y0 = Math.floor(srcY);
        const x1 = Math.min(this.cjkFontSize - 1, x0 + 1);
        const y1 = Math.min(this.cjkFontSize - 1, y0 + 1);
        const wx = srcX - x0;
        const wy = srcY - y0;

        // Get brightness at four corners
        const getBrightness = (px, py) => {
          const idx = (py * this.cjkFontSize + px) * 4;
          return (imageData.data[idx] + imageData.data[idx + 1] + imageData.data[idx + 2]) / 3;
        };

        // Bilinear interpolation for smoother sampling
        const brightness =
          (1 - wx) * (1 - wy) * getBrightness(x0, y0) +
          wx * (1 - wy) * getBrightness(x1, y0) +
          (1 - wx) * wy * getBrightness(x0, y1) +
          wx * wy * getBrightness(x1, y1);

        // Apply contrast enhancement
        let adjusted = ((brightness / 255 - 0.5) * contrast + 0.5) * 255;
        adjusted = Math.max(0, Math.min(255, adjusted));

        // Apply gamma correction
        adjusted = 255 * Math.pow(adjusted / 255, gamma);

        // Invert: text should be dark (low value), background light (high value)
        bitmap[y][x] = 255 - Math.floor(adjusted);
      }
    }

    return bitmap;
  }

  /**
   * Render character with high quality (anti-aliasing with grayscale)
   * @param {string} char - Character to render
   * @returns {number[][]} Grayscale grid (0=black, 255=white)
   */
  renderCharacterHighQuality(char) {
    // High quality: render at 2.5x resolution then downsample
    const renderScale = 2.5;
    const renderSize = Math.floor(this.cjkFontSize * renderScale);

    // Save original canvas state
    const originalWidth = this.cjkCanvas.width;
    const originalHeight = this.cjkCanvas.height;

    // Temporarily resize canvas for high quality rendering
    this.cjkCanvas.width = renderSize;
    this.cjkCanvas.height = renderSize;
    this.cjkContext.font = `${renderSize}px "Microsoft YaHei", "PingFang SC", "PingFang TC", "PingFang HK", "Noto Sans CJK SC", "Noto Sans CJK TC", "Noto Sans CJK HK", "Noto Sans CJK JP", "Malgun Gothic", "Apple SD Gothic Neo", "Yu Gothic", "Meiryo", sans-serif`;
    this.cjkContext.textAlign = 'center';
    this.cjkContext.textBaseline = 'middle';
    this.cjkContext.fillStyle = 'white';
    this.cjkContext.imageSmoothingEnabled = true;
    this.cjkContext.imageSmoothingQuality = 'high';

    // Clear and render
    this.cjkContext.clearRect(0, 0, renderSize, renderSize);
    this.cjkContext.fillText(char, renderSize / 2, renderSize / 2);

    // Get pixel data
    const imageData = this.cjkContext.getImageData(0, 0, renderSize, renderSize);
    const bitmap = [];

    // Downsample with bilinear interpolation and enhanced contrast
    const scale = renderSize / this.cjkGridSize;
    const contrast = this.options.cjkContrast;
    const gamma = this.options.cjkGamma;

    // Helper function to get brightness at a position with bounds checking
    const getBrightness = (fx, fy) => {
      const x = Math.max(0, Math.min(renderSize - 1, Math.floor(fx)));
      const y = Math.max(0, Math.min(renderSize - 1, Math.floor(fy)));
      const idx = (y * renderSize + x) * 4;
      const r = imageData.data[idx];
      const g = imageData.data[idx + 1];
      const b = imageData.data[idx + 2];
      return (r + g + b) / 3;
    };

    for (let y = 0; y < this.cjkGridSize; y++) {
      bitmap[y] = [];
      for (let x = 0; x < this.cjkGridSize; x++) {
        // Calculate position in high-res image (center of output pixel)
        const srcX = (x + 0.5) * scale - 0.5;
        const srcY = (y + 0.5) * scale - 0.5;

        const x0 = Math.floor(srcX);
        const y0 = Math.floor(srcY);
        const x1 = Math.min(renderSize - 1, x0 + 1);
        const y1 = Math.min(renderSize - 1, y0 + 1);

        const wx = srcX - x0;
        const wy = srcY - y0;

        // Get brightness values at four nearest pixels
        const p00 = getBrightness(x0, y0);
        const p10 = getBrightness(x1, y0);
        const p01 = getBrightness(x0, y1);
        const p11 = getBrightness(x1, y1);

        // Bilinear interpolation for smooth edges
        const brightness =
          (1 - wx) * (1 - wy) * p00 +
          wx * (1 - wy) * p10 +
          (1 - wx) * wy * p01 +
          wx * wy * p11;

        // Apply contrast enhancement for clearer character edges
        let adjusted = ((brightness / 255 - 0.5) * contrast + 0.5) * 255;
        adjusted = Math.max(0, Math.min(255, adjusted));

        // Apply gamma correction for better tonal range
        adjusted = 255 * Math.pow(adjusted / 255, gamma);

        // Store inverted brightness for grayscale rendering
        bitmap[y][x] = 255 - Math.floor(adjusted);
      }
    }

    // Restore original canvas state
    this.cjkCanvas.width = originalWidth;
    this.cjkCanvas.height = originalHeight;
    this.cjkContext.font = `${this.cjkFontSize}px "PingFang SC", "PingFang TC", "PingFang HK", "Noto Sans CJK SC", "Noto Sans CJK TC", "Noto Sans CJK HK", "Noto Sans CJK JP", "Microsoft YaHei", "Malgun Gothic", "Apple SD Gothic Neo", "Yu Gothic", "Meiryo", sans-serif`;
    this.cjkContext.textAlign = 'center';
    this.cjkContext.textBaseline = 'middle';
    this.cjkContext.fillStyle = 'white';
    this.cjkContext.imageSmoothingEnabled = true;
    this.cjkContext.imageSmoothingQuality = 'high';

    return bitmap;
  }

  /**
   * Render character with ultra quality (3x resolution with advanced anti-aliasing)
   * @param {string} char - Character to render
   * @returns {number[][]} Grayscale grid (0=black, 255=white)
   */
  renderCharacterUltraQuality(char) {
    // Ultra quality: render at 3.5x resolution
    const renderScale = 3.5;
    const renderSize = Math.floor(this.cjkFontSize * renderScale);

    // Save original canvas state
    const originalWidth = this.cjkCanvas.width;
    const originalHeight = this.cjkCanvas.height;

    // Temporarily resize canvas for ultra quality rendering
    this.cjkCanvas.width = renderSize;
    this.cjkCanvas.height = renderSize;
    this.cjkContext.font = `${renderSize}px "PingFang SC", "PingFang TC", "PingFang HK", "Noto Sans CJK SC", "Noto Sans CJK TC", "Noto Sans CJK HK", "Noto Sans CJK JP", "Microsoft YaHei", "Malgun Gothic", "Apple SD Gothic Neo", "Yu Gothic", "Meiryo", sans-serif`;
    this.cjkContext.textAlign = 'center';
    this.cjkContext.textBaseline = 'middle';
    this.cjkContext.fillStyle = 'white';
    this.cjkContext.imageSmoothingEnabled = true;
    this.cjkContext.imageSmoothingQuality = 'high';

    // Clear and render
    this.cjkContext.clearRect(0, 0, renderSize, renderSize);
    this.cjkContext.fillText(char, renderSize / 2, renderSize / 2);

    // Get pixel data
    const imageData = this.cjkContext.getImageData(0, 0, renderSize, renderSize);
    const bitmap = [];

    // Advanced downsampling with Gaussian weighting and contrast/gamma
    const scale = renderSize / this.cjkGridSize;
    const kernelSize = 6; // Larger kernel for ultra quality
    const contrast = this.options.cjkContrast;
    const gamma = this.options.cjkGamma;

    for (let y = 0; y < this.cjkGridSize; y++) {
      bitmap[y] = [];
      for (let x = 0; x < this.cjkGridSize; x++) {
        // Sample with weighted kernel for superior anti-aliasing
        let weightedBrightness = 0;
        let totalWeight = 0;

        const centerX = (x + 0.5) * scale;
        const centerY = (y + 0.5) * scale;

        for (let ky = -kernelSize; ky <= kernelSize; ky++) {
          for (let kx = -kernelSize; kx <= kernelSize; kx++) {
            const sampleX = Math.floor(centerX + kx);
            const sampleY = Math.floor(centerY + ky);

            if (sampleX >= 0 && sampleX < renderSize && sampleY >= 0 && sampleY < renderSize) {
              const idx = (sampleY * renderSize + sampleX) * 4;
              const r = imageData.data[idx];
              const g = imageData.data[idx + 1];
              const b = imageData.data[idx + 2];
              const brightness = (r + g + b) / 3;

              // Gaussian weight with sigma = 2.0 for smoother blending
              const sigma = 2.0;
              const weight = Math.exp(-(kx * kx + ky * ky) / (2 * sigma * sigma));

              weightedBrightness += brightness * weight;
              totalWeight += weight;
            }
          }
        }

        // Calculate final brightness with contrast and gamma
        const avgBrightness = totalWeight > 0 ? weightedBrightness / totalWeight : 255;
        
        // Apply contrast enhancement
        let adjusted = ((avgBrightness / 255 - 0.5) * contrast + 0.5) * 255;
        adjusted = Math.max(0, Math.min(255, adjusted));
        
        // Apply gamma correction
        adjusted = 255 * Math.pow(adjusted / 255, gamma);
        
        // Store inverted brightness for grayscale rendering
        bitmap[y][x] = 255 - Math.floor(adjusted);
      }
    }

    // Restore original canvas state
    this.cjkCanvas.width = originalWidth;
    this.cjkCanvas.height = originalHeight;
    this.cjkContext.font = `${this.cjkFontSize}px "PingFang SC", "PingFang TC", "PingFang HK", "Noto Sans CJK SC", "Noto Sans CJK TC", "Noto Sans CJK HK", "Noto Sans CJK JP", "Microsoft YaHei", "Malgun Gothic", "Apple SD Gothic Neo", "Yu Gothic", "Meiryo", sans-serif`;
    this.cjkContext.textAlign = 'center';
    this.cjkContext.textBaseline = 'middle';
    this.cjkContext.fillStyle = 'white';
    this.cjkContext.imageSmoothingEnabled = true;
    this.cjkContext.imageSmoothingQuality = 'high';

    return bitmap;
  }

  /**
   * Create placeholder grayscale grid for unsupported CJK characters
   * @returns {number[][]} cjkGridSize x cjkGridSize grayscale grid (0=black, 255=white)
   */
  createCJKPlaceholder() {
    const grid = [];
    for (let y = 0; y < this.cjkGridSize; y++) {
      grid[y] = [];
      for (let x = 0; x < this.cjkGridSize; x++) {
        // Create hollow box effect (border black=0, interior white=255)
        grid[y][x] = (y === 0 || y === this.cjkGridSize - 1 || x === 0 || x === this.cjkGridSize - 1) ? 0 : 255;
      }
    }
    return grid;
  }

  /**
   * Upscale 7x5 bitmap (height x width) to cjkGridSize x cjkGridSize grayscale grid
   * @param {number[][]} smallBitmap - 7x5 bitmap (7 rows, 5 columns, 0 or 1)
   * @returns {number[][]} cjkGridSize x cjkGridSize grayscale grid (0=black, 255=white)
   */
  upscaleBitmap(smallBitmap) {
    const upscaled = [];
    const scaleX = this.cjkGridSize / 5;
    const scaleY = this.cjkGridSize / 7;

    for (let y = 0; y < this.cjkGridSize; y++) {
      upscaled[y] = [];
      const srcY = Math.floor(y / scaleY);
      for (let x = 0; x < this.cjkGridSize; x++) {
        const srcX = Math.floor(x / scaleX);
        upscaled[y][x] = smallBitmap[srcY] && smallBitmap[srcY][srcX] ? 0 : 255;
      }
    }
    return upscaled;
  }

  /**
   * Convert grayscale grid (0-255) to ASCII string
   * @param {number[][]} grid - Grayscale grid (0=black, 255=white)
   * @returns {string} ASCII representation
   */
  gridToAscii(grid) {
    const asciiLines = [];
    for (let y = 0; y < grid.length; y++) {
      let line = '';
      for (let x = 0; x < grid[y].length; x++) {
        const brightness = grid[y][x];
        const charIndex = Math.floor(brightness / 255 * (this.brightnessChars.length - 1));
        line += this.brightnessChars[charIndex] || ' ';
      }
      asciiLines.push(line);
    }
    return asciiLines.join('\n');
  }

  /**
   * Render text using CJK character rendering
   * @param {string} text - Text to render
   * @returns {string} ASCII art representation
   */
  renderCJKText(text) {
    const charWidth = this.cjkGridSize;
    const charHeight = this.cjkGridSize;
    const charSpacing = this.options.cjkCharSpacing;

    // Calculate visual character count (surrogate pairs count as one)
    let visualCharCount = 0;
    for (let i = 0; i < text.length; i++) {
      const codePoint = text.codePointAt(i);
      visualCharCount++;
      if (codePoint > 0xFFFF) {
        i++; // Skip the second part of surrogate pair
      }
    }

    // Calculate total width including spacing
    const totalWidth = visualCharCount * (charWidth + charSpacing) - charSpacing;
    const totalHeight = charHeight;

    // Create 2D array for output (initialized to white background)
    const outputGrid = [];
    for (let y = 0; y < totalHeight; y++) {
      outputGrid[y] = new Array(totalWidth).fill(255);
    }

    // Render each character (handling surrogate pairs correctly)
    let charIndex = 0;
    let visualCharIndex = 0;
    while (charIndex < text.length) {
      const codePoint = text.codePointAt(charIndex);
      const char = codePoint > 0xFFFF ? String.fromCodePoint(codePoint) : text[charIndex];
      let bitmap;

      // Check if character is CJK
      const isCJK = (codePoint >= 0x4E00 && codePoint <= 0x9FFF) ||
                    (codePoint >= 0x3400 && codePoint <= 0x4DBF) ||
                    (codePoint >= 0x20000 && codePoint <= 0x2A6DF) ||
                    (codePoint >= 0xAC00 && codePoint <= 0xD7AF);

      if (isCJK) {
        // Generate or get cached CJK character bitmap
        bitmap = this.generateCharacterBitmap(char);
      } else {
        // Non-CJK character: try bitmap font, then placeholder
        const upperChar = char.toUpperCase();
        if (this.bitmapFont[upperChar]) {
          bitmap = this.upscaleBitmap(this.bitmapFont[upperChar]);
        } else {
          bitmap = this.createCJKPlaceholder();
        }
      }

      const xOffset = visualCharIndex * (charWidth + charSpacing);

      // Copy grayscale bitmap to output grid
      for (let y = 0; y < charHeight; y++) {
        for (let x = 0; x < charWidth; x++) {
          outputGrid[y][xOffset + x] = bitmap[y][x];
        }
      }

      // Advance indices
      visualCharIndex++;
      charIndex += codePoint > 0xFFFF ? 2 : 1;
    }

    // Convert grid to ASCII
    return this.gridToAscii(outputGrid);
  }

  /**
   * Set character set
   * @param {string} charset - New character set
   */
  setCharset(charset) {
    this.brightnessChars = charset.split('');
    this.options.charset = charset;
  }

  /**
   * Set font style
   * @param {string} font - Font style name
   */
  setFont(font) {
    if (this.fonts[font]) {
      this.brightnessChars = this.fonts[font].split('');
      this.options.font = font;
    }
  }

  /**
   * Set output dimensions
   * @param {number} width - Width in characters
   * @param {number} height - Height in characters
   */
  setDimensions(width, height) {
    this.options.width = width;
    this.options.height = height;
  }

  /**
   * Set CJK rendering configuration
   * @param {Object} config - CJK configuration
   * @param {number} config.gridSize - CJK character grid size
   * @param {number} config.fontSize - CJK font size for Canvas rendering
   * @param {number} config.charSpacing - Spacing between CJK characters
   * @param {number} config.contrast - Contrast enhancement (0.5-2.0)
   * @param {number} config.gamma - Gamma correction (0.5-1.5)
   */
  setCJKConfig(config) {
    if (config.gridSize !== undefined) {
      this.options.cjkGridSize = config.gridSize;
      this.cjkGridSize = config.gridSize;
    }
    if (config.fontSize !== undefined) {
      this.options.cjkFontSize = config.fontSize;
      this.cjkFontSize = config.fontSize;
      // Re-initialize Canvas if in browser environment
      if (typeof document !== 'undefined' && this.cjkContext) {
        this.cjkCanvas.width = this.cjkFontSize;
        this.cjkCanvas.height = this.cjkFontSize;
        this.cjkContext.font = `${this.cjkFontSize}px "PingFang SC", "PingFang TC", "PingFang HK", "Noto Sans CJK SC", "Noto Sans CJK TC", "Noto Sans CJK HK", "Noto Sans CJK JP", "Microsoft YaHei", "Malgun Gothic", "Apple SD Gothic Neo", "Yu Gothic", "Meiryo", sans-serif`;
      }
    }
    if (config.charSpacing !== undefined) {
      this.options.cjkCharSpacing = config.charSpacing;
    }
    if (config.renderQuality !== undefined) {
      this.options.cjkRenderQuality = config.renderQuality;
    }
    if (config.contrast !== undefined) {
      this.options.cjkContrast = config.contrast;
    }
    if (config.gamma !== undefined) {
      this.options.cjkGamma = config.gamma;
    }
    if (config.cacheMaxSize !== undefined) {
      this.options.cjkCacheMaxSize = config.cacheMaxSize;
      this.cjkCacheMaxSize = config.cacheMaxSize;
      // Trim cache if new size is smaller
      while (this.cjkCacheOrder.length > this.cjkCacheMaxSize) {
        const lruChar = this.cjkCacheOrder.shift();
        delete this.cjkFontCache[lruChar];
      }
    }
    // Clear font cache when configuration changes
    this.cjkFontCache = {};
    this.cjkCacheOrder = [];
  }
}

// Export for use in browser
if (typeof window !== 'undefined') {
  window.AsciiRenderer = AsciiRenderer;
}

// Export for CommonJS/Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AsciiRenderer;
}