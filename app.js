/**
 * Demo application for ASCII Renderer
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize renderer with default options
  const renderer = new AsciiRenderer({
    width: 80,
    height: 24,
    font: 'simple'
  });

  // Get DOM elements
  const textInput = document.getElementById('text-input');
  const fontSelect = document.getElementById('font-select');
  const renderMode = document.getElementById('render-mode');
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

    renderer.setDimensions(width, height);
    renderer.setFont(font);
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

        // Set canvas dimensions (resize for ASCII art)
        const maxWidth = 100;
        const maxHeight = 60;
        let width = img.width;
        let height = img.height;

        // Maintain aspect ratio while fitting within max dimensions
        if (width > maxWidth) {
          height = (maxWidth / width) * height;
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = (maxHeight / height) * width;
          height = maxHeight;
        }

        canvas.width = width;
        canvas.height = height;

        // Draw image on canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Get image data
        const imageData = ctx.getImageData(0, 0, width, height);

        // Update renderer dimensions to match image
        renderer.setDimensions(width, height);

        // Convert to ASCII
        const asciiArt = renderer.renderImage(imageData);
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