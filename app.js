/**
 * Demo application for ASCII Renderer
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize renderer with default options
  const renderer = new AsciiRenderer({
    width: 120,
    height: 24,
    font: 'simple',
    cjkRenderQuality: 'high', // standard, high, ultra
    cjkFontSize: 48,  // Increased for sharper rendering
    cjkGridSize: 32,  // Increased for better detail
    cjkContrast: 1.2, // Enhanced contrast for clearer characters
    cjkGamma: 0.9,    // Gamma correction for better tonal range
    imageContrast: 1.2, // Image contrast enhancement
    imageGamma: 1.0,    // Image gamma correction
    imageMaxWidth: 200, // Increased from 100 for larger image rendering
    imageMaxHeight: 120, // Increased from 60 for larger image rendering
  });

  // Get DOM elements
  const textInput = document.getElementById('text-input');
  const fontSelect = document.getElementById('font-select');
  const renderMode = document.getElementById('render-mode');
  const cjkQuality = document.getElementById('cjk-quality');
  const widthInput = document.getElementById('width-input');
  const heightInput = document.getElementById('height-input');
  const renderBtn = document.getElementById('render-btn');
  const imageBtn = document.getElementById('image-btn');
  const imageUpload = document.getElementById('image-upload');
  const outputDiv = document.getElementById('ascii-output');
  const exampleButtons = document.querySelectorAll('.example-btn');

  /**
   * Update renderer configuration from UI
   */
  function updateRendererConfig() {
    const width = parseInt(widthInput.value) || 80;
    const height = parseInt(heightInput.value) || 24;
    const font = fontSelect.value;
    const quality = cjkQuality.value;

    renderer.setDimensions(width, height);
    renderer.setFont(font);

    // Update CJK configuration if quality changed
    renderer.setCJKConfig({
      renderQuality: quality
    });
  }

  /**
   * Count CJK characters in text
   * @param {string} text - Text to check
   * @returns {number} Count of CJK characters
   */
  function countCJKCharacters(text) {
    let count = 0;
    for (let i = 0; i < text.length; i++) {
      const codePoint = text.codePointAt(i);
      // CJK Unified Ideographs + CJK Extensions + Hangul Syllables
      if ((codePoint >= 0x4E00 && codePoint <= 0x9FFF) ||    // CJK Unified Ideographs
          (codePoint >= 0x3400 && codePoint <= 0x4DBF) ||    // CJK Extension A
          (codePoint >= 0x20000 && codePoint <= 0x2A6DF) ||  // CJK Extension B
          (codePoint >= 0xAC00 && codePoint <= 0xD7AF)) {    // Hangul Syllables
        count++;
      }
      // Skip surrogate pairs
      if (codePoint > 0xFFFF) {
        i++;
      }
    }
    return count;
  }

  /**
   * Render text and display result
   */
  function renderText() {
    updateRendererConfig();

    const text = textInput.value.trim();
    if (!text) {
      outputDiv.textContent = 'Please enter some text.';
      return;
    }

    try {
      const mode = renderMode.value;

      // Check for CJK characters and log suggestion
      const cjkCount = countCJKCharacters(text);
      if (cjkCount > 0 && mode !== 'cjk') {
        console.log(`Text contains ${cjkCount} CJK character(s). Consider using "CJK" mode for better rendering.`);
      }

      const asciiArt = renderer.renderText(text, mode);
      outputDiv.textContent = asciiArt;
    } catch (error) {
      outputDiv.textContent = `Error: ${error.message}`;
      console.error(error);
    }
  }

  /**
   * Handle image rendering
   */
  function renderImage() {
    // Trigger file selection
    imageUpload.click();
  }

  /**
   * Handle image file upload and conversion
   */
  function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        // Create canvas to process image
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Get max dimensions from renderer options
        const maxWidth = renderer.options.imageMaxWidth || 200;
        const maxHeight = renderer.options.imageMaxHeight || 120;
        let width = img.width;
        let height = img.height;

        // Maintain aspect ratio while fitting within max dimensions
        const scale = Math.min(maxWidth / width, maxHeight / height);
        if (scale < 1) {
          width = width * scale;
          height = height * scale;
        }

        canvas.width = Math.floor(width);
        canvas.height = Math.floor(height);

        // Enable image smoothing for better quality
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw image on canvas with high quality
        ctx.drawImage(img, 0, 0, Math.floor(width), Math.floor(height));

        // Get image data
        const imageData = ctx.getImageData(0, 0, Math.floor(width), Math.floor(height));

        // Update renderer dimensions to match image
        renderer.setDimensions(Math.floor(width), Math.floor(height));

        // Convert to ASCII with enhanced quality options
        const asciiArt = renderer.renderImage(imageData, {
          contrast: renderer.options.imageContrast,
          gamma: renderer.options.imageGamma,
          useLuminance: true, // Use perceptual luminance for better quality
          sampleSize: 1, // Full resolution sampling (no downsampling)
          aspectRatio: 2.0 // Correct for character cell aspect ratio (chars are ~2x taller than wide)
        });
        outputDiv.textContent = asciiArt;
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);

    // Reset file input so same file can be selected again
    event.target.value = '';
  }

  // Event listeners
  renderBtn.addEventListener('click', renderText);
  imageBtn.addEventListener('click', renderImage);

  // Render on Enter key in textarea (but not Shift+Enter)
  textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      renderText();
    }
  });

  // Render on any configuration change
  fontSelect.addEventListener('change', renderText);
  renderMode.addEventListener('change', renderText);
  widthInput.addEventListener('change', renderText);
  heightInput.addEventListener('input', renderText);

  // Example buttons
  exampleButtons.forEach(button => {
    button.addEventListener('click', () => {
      const exampleText = button.getAttribute('data-text');
      textInput.value = exampleText;
      renderText();
    });
  });

  // Image upload handling
  imageUpload.addEventListener('change', handleImageUpload);

  // Initial render
  renderText();
});