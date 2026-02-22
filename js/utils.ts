/**
 * Utility Functions
 */

/**
 * Count CJK characters in text
 * @param text - Text to check
 * @param ranges - CJK character ranges
 * @returns Count of CJK characters
 */
export function countCJKCharacters(text: string, ranges: Array<[number, number]>): number {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const codePoint = text.codePointAt(i);
    for (const [start, end] of ranges) {
      if (codePoint !== undefined && codePoint >= start && codePoint <= end) {
        count++;
        break;
      }
    }
    if (codePoint !== undefined && codePoint > 0xFFFF) i++;
  }
  return count;
}

/**
 * Check if text contains CJK characters
 * @param text - Text to check
 * @param ranges - CJK character ranges
 * @returns True if text contains CJK characters
 */
export function containsCJK(text: string, ranges: Array<[number, number]>): boolean {
  for (let i = 0; i < text.length; i++) {
    const codePoint = text.codePointAt(i);
    for (const [start, end] of ranges) {
      if (codePoint !== undefined && codePoint >= start && codePoint <= end) {
        return true;
      }
    }
    if (codePoint !== undefined && codePoint > 0xFFFF) i++;
  }
  return false;
}

/**
 * Debounce function
 * @param func - Function to debounce
 * @param wait - Wait time in ms
 * @returns Debounced function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    if (timeout !== null) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Download text as file
 * @param content - Content to download
 * @param filename - Filename
 */
export function downloadText(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Copy text to clipboard
 * @param text - Text to copy
 * @returns Success status
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  }
}

/**
 * Format file size
 * @param bytes - Size in bytes
 * @returns Formatted size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Math.round(bytes / Math.pow(k, i) * 100) / 100} ${sizes[i]}`;
}
