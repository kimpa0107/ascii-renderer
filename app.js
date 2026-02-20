/**
 * Demo application for ASCII Renderer
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize renderer with default options
  const renderer = new AsciiRenderer({
    width: 120,
    height: 24,
    font: 'simple',
    cjkRenderQuality: 'high',
    cjkFontSize: 48,
    cjkGridSize: 32,
    cjkContrast: 1.2,
    cjkGamma: 0.9,
    imageContrast: 1.2,
    imageGamma: 1.0,
    imageMaxWidth: 200,
    imageMaxHeight: 120,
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
  const copyBtn = document.getElementById('copy-btn');
  const downloadBtn = document.getElementById('download-btn');
  const clearBtn = document.getElementById('clear-btn');
  const toast = document.getElementById('toast');

  let toastTimeout;

  /**
   * Show toast notification
   */
  function showToast(message, type = 'success') {
    const toastMessage = toast.querySelector('.toast-message');
    toastMessage.textContent = message;
    toast.className = `toast ${type} show`;
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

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
    renderer.setCJKConfig({ renderQuality: quality });
  }

  /**
   * Count CJK characters in text
   */
  function countCJKCharacters(text) {
    let count = 0;
    for (let i = 0; i < text.length; i++) {
      const codePoint = text.codePointAt(i);
      if ((codePoint >= 0x4E00 && codePoint <= 0x9FFF) ||
          (codePoint >= 0x3400 && codePoint <= 0x4DBF) ||
          (codePoint >= 0x20000 && codePoint <= 0x2A6DF) ||
          (codePoint >= 0xAC00 && codePoint <= 0xD7AF)) {
        count++;
      }
      if (codePoint > 0xFFFF) i++;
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
      const cjkCount = countCJKCharacters(text);
      if (cjkCount > 0 && mode !== 'cjk') {
        console.log(`Text contains ${cjkCount} CJK character(s). Consider using "CJK" mode.`);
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
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        const maxWidth = renderer.options.imageMaxWidth || 200;
        const maxHeight = renderer.options.imageMaxHeight || 120;
        let width = img.width;
        let height = img.height;

        const scale = Math.min(maxWidth / width, maxHeight / height);
        if (scale < 1) {
          width = width * scale;
          height = height * scale;
        }

        canvas.width = Math.floor(width);
        canvas.height = Math.floor(height);

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, Math.floor(width), Math.floor(height));

        const imageData = ctx.getImageData(0, 0, Math.floor(width), Math.floor(height));
        renderer.setDimensions(Math.floor(width), Math.floor(height));

        const asciiArt = renderer.renderImage(imageData, {
          contrast: renderer.options.imageContrast,
          gamma: renderer.options.imageGamma,
          useLuminance: true,
          sampleSize: 1,
          aspectRatio: 2.0
        });
        outputDiv.textContent = asciiArt;
        showToast('Image rendered successfully!');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  /**
   * Copy output to clipboard
   */
  async function copyToClipboard() {
    const content = outputDiv.textContent;
    if (!content || content === 'Render output will appear here...') {
      showToast('Nothing to copy!', 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(content);
      showToast('Copied to clipboard!');
    } catch (err) {
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast('Copied to clipboard!');
    }
  }

  /**
   * Download output as text file
   */
  function downloadAsText() {
    const content = outputDiv.textContent;
    if (!content || content === 'Render output will appear here...') {
      showToast('Nothing to download!', 'error');
      return;
    }

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ascii-art-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded!');
  }

  /**
   * Clear output
   */
  function clearOutput() {
    outputDiv.textContent = 'Render output will appear here...';
    textInput.value = '';
    showToast('Output cleared');
  }

  // Event listeners
  renderBtn.addEventListener('click', renderText);
  imageBtn.addEventListener('click', renderImage);
  copyBtn.addEventListener('click', copyToClipboard);
  downloadBtn.addEventListener('click', downloadAsText);
  clearBtn.addEventListener('click', clearOutput);

  textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      renderText();
    }
  });

  fontSelect.addEventListener('change', renderText);
  renderMode.addEventListener('change', renderText);
  widthInput.addEventListener('change', renderText);
  heightInput.addEventListener('input', renderText);

  exampleButtons.forEach(button => {
    button.addEventListener('click', () => {
      textInput.value = button.getAttribute('data-text');
      renderText();
    });
  });

  imageUpload.addEventListener('change', handleImageUpload);

  renderText();
});
