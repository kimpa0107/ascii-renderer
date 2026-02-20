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
      width: options.width || 80,
      height: options.height || 24,
      font: options.font || 'simple',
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
      // Auto mode: use bitmap for short text if all characters are supported
      if (text.length <= 20 && this.canRenderBitmap(upperText)) {
        actualMode = 'bitmap';
      } else {
        actualMode = 'banner';
      }
    }

    // Render based on mode
    if (actualMode === 'bitmap') {
      return this.renderBitmapText(upperText);
    } else {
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
   * @returns {string} ASCII art representation
   */
  renderImage(imageData) {
    const { width, height } = imageData;
    const asciiLines = [];

    for (let y = 0; y < height; y += 2) { // Skip every other row for aspect ratio
      let line = '';
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const r = imageData.data[idx];
        const g = imageData.data[idx + 1];
        const b = imageData.data[idx + 2];

        // Calculate brightness (0-255)
        const brightness = (r + g + b) / 3;

        // Map brightness to character
        const charIndex = Math.floor(brightness / 255 * (this.brightnessChars.length - 1));
        line += this.brightnessChars[charIndex] || ' ';
      }
      asciiLines.push(line);
    }

    return asciiLines.join('\n');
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
}

// Export for use in browser
if (typeof window !== 'undefined') {
  window.AsciiRenderer = AsciiRenderer;
}

// Export for CommonJS/Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AsciiRenderer;
}