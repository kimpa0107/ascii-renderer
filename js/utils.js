/**
 * Utility Functions
 */

/**
 * Count CJK characters in text
 * @param {string} text - Text to check
 * @param {Array<[number, number]>} ranges - CJK character ranges
 * @returns {number} Count of CJK characters
 */
export function countCJKCharacters(text, ranges) {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const codePoint = text.codePointAt(i);
    for (const [start, end] of ranges) {
      if (codePoint >= start && codePoint <= end) {
        count++;
        break;
      }
    }
    if (codePoint > 0xFFFF) i++;
  }
  return count;
}

/**
 * Check if text contains CJK characters
 * @param {string} text - Text to check
 * @param {Array<[number, number]>} ranges - CJK character ranges
 * @returns {boolean} True if text contains CJK characters
 */
export function containsCJK(text, ranges) {
  for (let i = 0; i < text.length; i++) {
    const codePoint = text.codePointAt(i);
    for (const [start, end] of ranges) {
      if (codePoint >= start && codePoint <= end) {
        return true;
      }
    }
    if (codePoint > 0xFFFF) i++;
  }
  return false;
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Download text as file
 * @param {string} content - Content to download
 * @param {string} filename - Filename
 */
export function downloadText(content, filename) {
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
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} Success status
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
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
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
