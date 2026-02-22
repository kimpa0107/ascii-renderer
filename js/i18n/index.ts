/**
 * i18n - Internationalization Module
 * Loads translations from separate JSON files (with inline fallback)
 */

// Available languages
const AVAILABLE_LANGUAGES = ['en', 'zh-CN', 'ja', 'ko'];

// Default language
const DEFAULT_LANGUAGE = 'en';

// Current language state
let currentLanguage: string = DEFAULT_LANGUAGE;

// Translation cache
const translationsCache: Record<string, Record<string, string>> = {};

// Change event listeners
const changeListeners: ((lang: string) => void)[] = [];

// Inline translations (embedded from JSON files for file:// protocol support)
const INLINE_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    'app.title': 'ASCII Renderer',
    'app.description': 'Transform text and images into beautiful ASCII art',
    'input.title': 'Input',
    'input.text.label': 'Text to Render',
    'input.text.placeholder': 'Type something amazing...',
    'input.font.label': 'Font Style',
    'input.font.simple': 'Simple',
    'input.font.block': 'Block',
    'input.font.detailed': 'Detailed',
    'input.font.shaded': 'Shaded',
    'input.font.matrix': 'Matrix',
    'input.mode.label': 'Render Mode',
    'input.mode.auto': 'Auto',
    'input.mode.bitmap': 'Bitmap',
    'input.mode.cjk': 'CJK',
    'input.mode.banner': 'Banner',
    'input.cjk.quality': 'CJK Quality',
    'input.cjk.quality.standard': 'Standard',
    'input.cjk.quality.high': 'High',
    'input.cjk.quality.ultra': 'Ultra',
    'input.cjk.quality.hint': '(for CJK mode)',
    'input.width.label': 'Width',
    'input.width.hint': '(chars)',
    'input.height.label': 'Height',
    'input.height.hint': '(rows)',
    'input.render.btn': 'Render Text',
    'input.load.image.btn': 'Load Image',
    'input.examples.label': 'Quick Examples',
    'output.title': 'Output',
    'output.play': 'Play animation',
    'output.stop': 'Stop animation',
    'output.copy': 'Copy to clipboard',
    'output.download': 'Download as text',
    'output.clear': 'Clear output',
    'output.empty': 'Render output will appear here...',
    'output.placeholder': 'Please render some text first',
    'toast.copied': 'Copied to clipboard!',
    'toast.downloaded': 'Downloaded!',
    'toast.cleared': 'Output cleared',
    'toast.rendered': 'Image rendered successfully!',
    'toast.render.failed': 'Failed to generate ASCII art',
    'toast.nothing.copy': 'Nothing to copy!',
    'toast.nothing.download': 'Nothing to download!',
    'toast.animation.started': 'Animation started',
    'toast.animation.stopped': 'Animation stopped',
    'toast.error': 'Error',
    'toast.invalid.image': 'Please select a valid image file',
    'toast.read.failed': 'Failed to read file',
    'toast.load.failed': 'Failed to load image',
    'toast.processing.error': 'Image processing error',
    'toast.enter.text': 'Please enter some text',
    'lang.switcher.label': 'Language',
    'lang.zh-CN': '中文',
    'lang.en': 'English',
    'lang.ja': '日本語',
    'lang.ko': '한국어',
    'example.hello': 'Hello',
    'example.world': 'World',
    'example.chinese': '中文测试',
    'example.korean': '한글테스트',
    'example.japanese': '日本語',
    'error.render': 'Render error: ',
    'error.invalid.dimensions': 'Invalid image dimensions',
  },
  'zh-CN': {
    'app.title': 'ASCII 渲染器',
    'app.description': '将文本和图片转换为美丽的 ASCII 艺术',
    'input.title': '输入',
    'input.text.label': '要渲染的文本',
    'input.text.placeholder': '输入一些精彩内容...',
    'input.font.label': '字体样式',
    'input.font.simple': '简单',
    'input.font.block': '块状',
    'input.font.detailed': '详细',
    'input.font.shaded': '阴影',
    'input.font.matrix': '矩阵',
    'input.mode.label': '渲染模式',
    'input.mode.auto': '自动',
    'input.mode.bitmap': '位图',
    'input.mode.cjk': '中日韩',
    'input.mode.banner': '横幅',
    'input.cjk.quality': '中日韩质量',
    'input.cjk.quality.standard': '标准',
    'input.cjk.quality.high': '高',
    'input.cjk.quality.ultra': '超高',
    'input.cjk.quality.hint': '（用于中日韩模式）',
    'input.width.label': '宽度',
    'input.width.hint': '（字符）',
    'input.height.label': '高度',
    'input.height.hint': '（行）',
    'input.render.btn': '渲染文本',
    'input.load.image.btn': '加载图片',
    'input.examples.label': '快速示例',
    'output.title': '输出',
    'output.play': '播放动画',
    'output.stop': '停止动画',
    'output.copy': '复制到剪贴板',
    'output.download': '下载为文本',
    'output.clear': '清除输出',
    'output.empty': '渲染结果将显示在这里...',
    'output.placeholder': '请先渲染一些文本',
    'toast.copied': '已复制到剪贴板！',
    'toast.downloaded': '已下载！',
    'toast.cleared': '输出已清除',
    'toast.rendered': '图片渲染成功！',
    'toast.render.failed': '渲染 ASCII 艺术失败',
    'toast.nothing.copy': '没有什么可复制的！',
    'toast.nothing.download': '没有什么可下载的！',
    'toast.animation.started': '动画已开始',
    'toast.animation.stopped': '动画已停止',
    'toast.error': '错误',
    'toast.invalid.image': '请选择有效的图片文件',
    'toast.read.failed': '读取文件失败',
    'toast.load.failed': '加载失败',
    'toast.processing.error': '图片处理错误',
    'toast.enter.text': '请输入一些文本',
    'lang.switcher.label': '语言',
    'lang.zh-CN': '中文',
    'lang.en': 'English',
    'lang.ja': '日本語',
    'lang.ko': '한국어',
    'example.hello': '你好',
    'example.world': '世界',
    'example.chinese': '中文测试',
    'example.korean': '한글테스트',
    'example.japanese': '日本語',
    'error.render': '渲染错误：',
    'error.invalid.dimensions': '图片尺寸无效',
  },
  ja: {
    'app.title': 'ASCII レンダラー',
    'app.description': 'テキストと画像を美しい ASCII アートに変換',
    'input.title': '入力',
    'input.text.label': 'レンダリングするテキスト',
    'input.text.placeholder': '素晴らしい内容を入力してください...',
    'input.font.label': 'フォントスタイル',
    'input.font.simple': 'シンプル',
    'input.font.block': 'ブロック',
    'input.font.detailed': '詳細',
    'input.font.shaded': 'シェーディング',
    'input.font.matrix': 'マトリックス',
    'input.mode.label': 'レンダリングモード',
    'input.mode.auto': '自動',
    'input.mode.bitmap': 'ビットマップ',
    'input.mode.cjk': 'CJK',
    'input.mode.banner': 'バナー',
    'input.cjk.quality': 'CJK 品質',
    'input.cjk.quality.standard': '標準',
    'input.cjk.quality.high': '高',
    'input.cjk.quality.ultra': 'ウルトラ',
    'input.cjk.quality.hint': '（CJK モード用）',
    'input.width.label': '幅',
    'input.width.hint': '（文字）',
    'input.height.label': '高さ',
    'input.height.hint': '（行）',
    'input.render.btn': 'テキストをレンダリング',
    'input.load.image.btn': '画像を読み込む',
    'input.examples.label': 'クイック例',
    'output.title': '出力',
    'output.play': 'アニメーション再生',
    'output.stop': 'アニメーション停止',
    'output.copy': 'クリップボードにコピー',
    'output.download': 'テキストとしてダウンロード',
    'output.clear': '出力をクリア',
    'output.empty': 'レンダリング結果がここに表示されます...',
    'output.placeholder': 'まずテキストをレンダリングしてください',
    'toast.copied': 'クリップボードにコピーされました！',
    'toast.downloaded': 'ダウンロードされました！',
    'toast.cleared': '出力がクリアされました',
    'toast.rendered': '画像が正常にレンダリングされました！',
    'toast.render.failed': 'ASCII アートの生成に失敗しました',
    'toast.nothing.copy': 'コピーする内容がありません！',
    'toast.nothing.download': 'ダウンロードする内容がありません！',
    'toast.animation.started': 'アニメーションが開始されました',
    'toast.animation.stopped': 'アニメーションが停止されました',
    'toast.error': 'エラー',
    'toast.invalid.image': '有効な画像ファイルを選択してください',
    'toast.read.failed': 'ファイルの読み込みに失敗しました',
    'toast.load.failed': '画像の読み込みに失敗しました',
    'toast.processing.error': '画像処理エラー',
    'toast.enter.text': 'テキストを入力してください',
    'lang.switcher.label': '言語',
    'lang.zh-CN': '中文',
    'lang.en': 'English',
    'lang.ja': '日本語',
    'lang.ko': '한국어',
    'example.hello': 'こんにちは',
    'example.world': '世界',
    'example.chinese': '中文测试',
    'example.korean': '한글테스트',
    'example.japanese': '日本語テスト',
    'error.render': 'レンダリングエラー：',
    'error.invalid.dimensions': '無効な画像サイズ',
  },
  ko: {
    'app.title': 'ASCII 렌더러',
    'app.description': '텍스트와 이미지를 아름다운 ASCII 아트로 변환',
    'input.title': '입력',
    'input.text.label': '렌더링할 텍스트',
    'input.text.placeholder': '멋진 내용을 입력하세요...',
    'input.font.label': '폰트 스타일',
    'input.font.simple': '심플',
    'input.font.block': '블록',
    'input.font.detailed': '자세히',
    'input.font.shaded': '셰이딩',
    'input.font.matrix': '매트릭스',
    'input.mode.label': '렌더링 모드',
    'input.mode.auto': '자동',
    'input.mode.bitmap': '비트맵',
    'input.mode.cjk': 'CJK',
    'input.mode.banner': '배너',
    'input.cjk.quality': 'CJK 품질',
    'input.cjk.quality.standard': '표준',
    'input.cjk.quality.high': '높음',
    'input.cjk.quality.ultra': '울트라',
    'input.cjk.quality.hint': '(CJK 모드용)',
    'input.width.label': '너비',
    'input.width.hint': '(문자)',
    'input.height.label': '높이',
    'input.height.hint': '(행)',
    'input.render.btn': '텍스트 렌더링',
    'input.load.image.btn': '이미지 로드',
    'input.examples.label': '빠른 예제',
    'output.title': '출력',
    'output.play': '애니메이션 재생',
    'output.stop': '애니메이션 중지',
    'output.copy': '클립보드에 복사',
    'output.download': '텍스트로 다운로드',
    'output.clear': '출력 지우기',
    'output.empty': '렌더링 결과가 여기에 표시됩니다...',
    'output.placeholder': '먼저 텍스트를 렌더링하세요',
    'toast.copied': '클립보드에 복사되었습니다!',
    'toast.downloaded': '다운로드되었습니다!',
    'toast.cleared': '출력이 지워졌습니다',
    'toast.rendered': '이미지가 성공적으로 렌더링되었습니다!',
    'toast.render.failed': 'ASCII 아트 생성 실패',
    'toast.nothing.copy': '복사할 내용이 없습니다!',
    'toast.nothing.download': '다운로드할 내용이 없습니다!',
    'toast.animation.started': '애니메이션이 시작되었습니다',
    'toast.animation.stopped': '애니메이션이 중지되었습니다',
    'toast.error': '오류',
    'toast.invalid.image': '유효한 이미지 파일을 선택하세요',
    'toast.read.failed': '파일 읽기 실패',
    'toast.load.failed': '이미지 로드 실패',
    'toast.processing.error': '이미지 처리 오류',
    'toast.enter.text': '텍스트를 입력하세요',
    'lang.switcher.label': '언어',
    'lang.zh-CN': '中文',
    'lang.en': 'English',
    'lang.ja': '日本語',
    'lang.ko': '한국어',
    'example.hello': '안녕하세요',
    'example.world': '세계',
    'example.chinese': '中文测试',
    'example.korean': '한글테스트',
    'example.japanese': '日本語テスト',
    'error.render': '렌더링 오류: ',
    'error.invalid.dimensions': '잘못된 이미지 크기',
  },
};

/**
 * Load translation file for a language
 * @param lang - Language code
 * @returns Translation object
 */
export async function loadTranslations(lang: string): Promise<Record<string, string>> {
  if (translationsCache[lang]) {
    return translationsCache[lang];
  }

  // Use inline translations as primary source (works with file:// protocol)
  if (INLINE_TRANSLATIONS[lang]) {
    translationsCache[lang] = INLINE_TRANSLATIONS[lang];
    return translationsCache[lang];
  }

  // Try to fetch from JSON file
  try {
    const response = await fetch(`js/i18n/${lang}.json`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const translations = (await response.json()) as Record<string, string>;
    translationsCache[lang] = translations;
    return translations;
  } catch (error) {
    console.warn(`Fetch failed for ${lang}:`, error instanceof Error ? error.message : error);
    return INLINE_TRANSLATIONS[lang] || {};
  }
}

/**
 * Get current language
 * @returns Current language code
 */
export function getLanguage(): string {
  return currentLanguage;
}

/**
 * Set current language
 * @param lang - Language code (e.g., 'zh-CN', 'en')
 * @returns Success status
 */
export async function setLanguage(lang: string): Promise<boolean> {
  if (AVAILABLE_LANGUAGES.includes(lang)) {
    // Load translations if not cached
    if (!translationsCache[lang]) {
      await loadTranslations(lang);
    }

    currentLanguage = lang;
    localStorage.setItem('i18n-language', lang);

    // Notify all listeners
    changeListeners.forEach((callback) => callback(lang));

    return true;
  }
  console.warn(`Language "${lang}" not found, falling back to "${DEFAULT_LANGUAGE}"`);
  currentLanguage = DEFAULT_LANGUAGE;
  return false;
}

/**
 * Initialize i18n system
 * Detects browser language or uses saved preference
 * @returns Current language code
 */
export async function initI18n(): Promise<string> {
  // Try to get saved language from localStorage
  const savedLang = localStorage.getItem('i18n-language');

  if (savedLang && AVAILABLE_LANGUAGES.includes(savedLang)) {
    await loadTranslations(savedLang);
    currentLanguage = savedLang;
    return currentLanguage;
  }

  // Try to detect browser language
  const browserLang = navigator.language;

  // Check for exact match
  if (AVAILABLE_LANGUAGES.includes(browserLang)) {
    await loadTranslations(browserLang);
    currentLanguage = browserLang;
    return currentLanguage;
  }

  // Check for language code without region (e.g., 'en' from 'en-US')
  const langCode = browserLang.split('-')[0];
  for (const supportedLang of AVAILABLE_LANGUAGES) {
    if (supportedLang.startsWith(langCode)) {
      await loadTranslations(supportedLang);
      currentLanguage = supportedLang;
      return currentLanguage;
    }
  }

  // Fall back to default - load default language
  await loadTranslations(DEFAULT_LANGUAGE);
  currentLanguage = DEFAULT_LANGUAGE;
  return currentLanguage;
}

/**
 * Translate a key to the current language
 * @param key - Translation key (dot notation, e.g., 'app.title')
 * @param params - Optional parameters for interpolation
 * @returns Translated text, or the key if not found
 */
export function t(key: string, params: Record<string, string> = {}): string {
  const langTranslations = translationsCache[currentLanguage] || {};
  let translation = langTranslations[key];

  // Fallback to default language if translation not found
  if (!translation && currentLanguage !== DEFAULT_LANGUAGE) {
    const defaultTranslations = translationsCache[DEFAULT_LANGUAGE] || {};
    translation = defaultTranslations[key];
  }

  // If still not found, return the key itself
  if (!translation) {
    console.warn(`Translation key "${key}" not found for language "${currentLanguage}"`);
    return key;
  }

  // Handle parameter interpolation
  if (Object.keys(params).length > 0) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      translation = translation.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), paramValue);
    }
  }

  return translation;
}

export interface LanguageInfo {
  code: string;
  name: string;
  nativeName: string;
}

/**
 * Get all available languages
 * @returns Available languages
 */
export function getAvailableLanguages(): LanguageInfo[] {
  return AVAILABLE_LANGUAGES.map((code) => ({
    code,
    name: translationsCache[code]?.['lang.en'] || code,
    nativeName: translationsCache[code]?.[`lang.${code}`] || code,
  }));
}

/**
 * Add a language change listener
 * @param callback - Callback function to run when language changes
 * @returns Unsubscribe function
 */
export function onLanguageChange(callback: (lang: string) => void): () => void {
  changeListeners.push(callback);

  // Return unsubscribe function
  return () => {
    const index = changeListeners.indexOf(callback);
    if (index > -1) {
      changeListeners.splice(index, 1);
    }
  };
}

/**
 * Translate all elements with data-i18n attribute
 * @param root - Root element to search within
 */
export function translatePage(root: HTMLElement | Document = document): void {
  const elements = root.querySelectorAll('[data-i18n]');

  elements.forEach((element) => {
    const key = element.getAttribute('data-i18n');
    if (!key) {
      return;
    }

    const translation = t(key);

    // Check if we should translate placeholder or text content
    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
      const inputElement = element as HTMLInputElement | HTMLTextAreaElement;
      if (inputElement.hasAttribute('placeholder')) {
        inputElement.setAttribute('placeholder', translation);
      } else {
        inputElement.value = translation;
      }
    } else if (element.tagName === 'SELECT') {
      // For select elements, update the selected option display via custom dropdown
      const event = new Event('change', { bubbles: true });
      element.dispatchEvent(event);
    } else {
      element.textContent = translation;
    }
  });

  // Translate elements with data-i18n-placeholder
  const placeholderElements = root.querySelectorAll('[data-i18n-placeholder]');
  placeholderElements.forEach((element) => {
    const key = element.getAttribute('data-i18n-placeholder');
    if (key) {
      element.setAttribute('placeholder', t(key));
    }
  });

  // Translate elements with data-i18n-title
  const titleElements = root.querySelectorAll('[data-i18n-title]');
  titleElements.forEach((element) => {
    const key = element.getAttribute('data-i18n-title');
    if (key) {
      element.setAttribute('title', t(key));
    }
  });

  // Update document title if app.title translation exists
  const titleKey = 'app.title';
  if (translationsCache[currentLanguage]?.[titleKey]) {
    document.title = t(titleKey);
  }
}

/**
 * Add translations dynamically (for extending the system)
 * @param lang - Language code
 * @param newTranslations - New translation object
 */
export function addTranslations(lang: string, newTranslations: Record<string, string>): void {
  if (!translationsCache[lang]) {
    translationsCache[lang] = {};
  }
  Object.assign(translationsCache[lang], newTranslations);
}
