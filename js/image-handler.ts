/**
 * Image Handler - Handles image loading and ASCII conversion
 */

import { CONFIG } from './config.js';
import { t } from './i18n/index.js';
import { AsciiRenderer } from './ascii-renderer.js';

export interface Dimensions {
  width: number;
  height: number;
}

export class ImageHandler {
  renderer: AsciiRenderer;
  onImageProcessed: (asciiArt: string) => void;
  canvas: HTMLCanvasElement | null = null;
  ctx: CanvasRenderingContext2D | null = null;

  constructor(renderer: AsciiRenderer, onImageProcessed: (asciiArt: string) => void) {
    this.renderer = renderer;
    this.onImageProcessed = onImageProcessed;
  }

  /**
   * Initialize canvas for image processing
   */
  initCanvas(): void {
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.ctx = this.canvas.getContext('2d');
    }
  }

  /**
   * Trigger file selection
   * @param fileInput - File input element
   */
  selectFile(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  /**
   * Process image file
   * @param file - Image file
   * @returns ASCII art
   */
  async processFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error(t('toast.invalid.image')));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result === 'string') {
          this._loadImage(result, resolve, reject);
        } else {
          reject(new Error(t('toast.read.failed')));
        }
      };
      reader.onerror = () => reject(new Error(t('toast.read.failed')));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Load image from data URL
   * @param dataUrl - Image data URL
   * @param resolve - Promise resolve callback
   * @param reject - Promise reject callback
   */
  _loadImage(dataUrl: string, resolve: (result: string) => void, reject: (reason: Error) => void): void {
    const img = new Image();
    img.onload = () => this._renderImageToASCII(img, resolve, reject);
    img.onerror = () => reject(new Error(t('toast.load.failed')));
    img.src = dataUrl;
  }

  /**
   * Render image to ASCII art
   * @param img - Loaded image
   * @param resolve - Promise resolve callback
   * @param reject - Promise reject callback
   */
  _renderImageToASCII(img: HTMLImageElement, resolve: (result: string) => void, reject: (reason: Error) => void): void {
    try {
      this.initCanvas();

      const { imageMaxWidth: maxWidth, imageMaxHeight: maxHeight } = this.renderer.options;
      const dimensions = this._calculateDimensions(img.width, img.height, maxWidth, maxHeight);

      // Validate dimensions before setting canvas size
      if (!dimensions.width || !dimensions.height || dimensions.width <= 0 || dimensions.height <= 0) {
        reject(new Error(t('error.invalid.dimensions')));
        return;
      }

      if (this.canvas && this.ctx) {
        this.canvas.width = dimensions.width;
        this.canvas.height = dimensions.height;

        this._drawImage(img, dimensions.width, dimensions.height);

        const imageData = this.ctx.getImageData(0, 0, dimensions.width, dimensions.height);
        this.renderer.setDimensions(dimensions.width, dimensions.height);

        const asciiArt = this._convertToASCII(imageData);
        resolve(asciiArt);
      } else {
        reject(new Error(t('toast.processing.error')));
      }
    } catch (error) {
      reject(error instanceof Error ? error : new Error(t('toast.processing.error')));
    }
  }

  /**
   * Calculate scaled dimensions maintaining aspect ratio
   * @param width - Original width
   * @param height - Original height
   * @param maxWidth - Maximum width
   * @param maxHeight - Maximum height
   * @returns Scaled dimensions
   */
  _calculateDimensions(width: number, height: number, maxWidth: number, maxHeight: number): Dimensions {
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
   * @param img - Image to draw
   * @param width - Target width
   * @param height - Target height
   */
  _drawImage(img: HTMLImageElement, width: number, height: number): void {
    if (this.ctx) {
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = 'high';
      this.ctx.drawImage(img, 0, 0, width, height);
    }
  }

  /**
   * Convert image data to ASCII
   * @param imageData - Image data
   * @returns ASCII art
   */
  _convertToASCII(imageData: ImageData): string {
    return this.renderer.renderImage(imageData, {
      contrast: this.renderer.options.imageContrast,
      gamma: this.renderer.options.imageGamma,
      useLuminance: CONFIG.image.useLuminance,
      aspectRatio: CONFIG.image.aspectRatio,
    });
  }

  /**
   * Handle file input change
   * @param event - File input change event
   * @returns ASCII art
   */
  async handleFileChange(event: Event): Promise<string> {
    const target = event.target as HTMLInputElement | null;
    const file = target?.files?.[0];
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
      if (target) {
        target.value = '';
      }
    }
  }
}
