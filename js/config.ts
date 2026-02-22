/**
 * Application Configuration
 */

export interface RendererConfig {
  width: number;
  height: number;
  font: string;
  cjkRenderQuality: string;
  cjkFontSize: number;
  cjkGridSize: number;
  cjkContrast: number;
  cjkGamma: number;
  imageContrast: number;
  imageGamma: number;
  imageMaxWidth: number;
  imageMaxHeight: number;
}

export interface FontConfig {
  simple: string;
  block: string;
  detailed: string;
  shaded: string;
  matrix: string;
}

export interface ImageConfig {
  aspectRatio: number;
  sampleSize: number;
  useLuminance: boolean;
}

export interface ToastConfig {
  duration: number;
}

export interface AppConfig {
  renderer: RendererConfig;
  fonts: FontConfig;
  cjkRanges: Array<[number, number]>;
  image: ImageConfig;
  toast: ToastConfig;
}

export const CONFIG: AppConfig = {
  // Renderer defaults
  renderer: {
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
  },

  // Character sets for different fonts
  fonts: {
    simple: '@#%&*+=-:. ',
    block: '█▓▒░ ',
    detailed: '╬╠╣║╗╝╚╔╩╦╣╠║█▓▒░ ',
    shaded: '▓▒░ ',
    matrix: '01',
  },

  // CJK character ranges
  cjkRanges: [
    [0x4E00, 0x9FFF],    // CJK Unified Ideographs
    [0x3400, 0x4DBF],    // CJK Extension A
    [0x20000, 0x2A6DF],  // CJK Extension B
    [0xAC00, 0xD7AF],    // Hangul Syllables
  ],

  // Image rendering
  image: {
    aspectRatio: 2.0,  // Characters are ~2x taller than wide
    sampleSize: 1,
    useLuminance: true,
  },

  // UI
  toast: {
    duration: 3000,
  },
};

export const RENDER_MODES = {
  AUTO: 'auto',
  BITMAP: 'bitmap',
  CJK: 'cjk',
  BANNER: 'banner',
} as const;

export type RenderMode = typeof RENDER_MODES[keyof typeof RENDER_MODES];

export const QUALITY_LEVELS = {
  STANDARD: 'standard',
  HIGH: 'high',
  ULTRA: 'ultra',
} as const;

export type QualityLevel = typeof QUALITY_LEVELS[keyof typeof QUALITY_LEVELS];
