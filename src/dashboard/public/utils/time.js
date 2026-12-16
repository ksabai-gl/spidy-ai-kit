/**
 * Time and date utilities
 */

/**
 * Format timestamp as "time ago"
 * @param {string} isoDate - ISO date string
 * @returns {string}
 */
export function ago(isoDate) {
  if (!isoDate) return '';

  const seconds = (Date.now() - new Date(isoDate).getTime()) / 1000;

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.round(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} h ago`;
  if (seconds < 604800) return `${Math.round(seconds / 86400)} d ago`;

  return dateStr(isoDate);
}

/**
 * Format date to locale string
 * @param {string} isoDate - ISO date string
 * @returns {string}
 */
export function dateStr(isoDate) {
  if (!isoDate) return '';

  return new Date(isoDate).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

/**
 * Format milliseconds as human-readable duration
 * @param {number} ms - Milliseconds
 * @returns {string}
 */
export function duration(ms) {
  if (!ms || ms < 0) return '–';

  if (ms < 1000) return `${Math.max(0, Math.round(ms))} ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(ms < 10000 ? 1 : 0)} s`;

  const minutes = Math.floor(ms / 60000);
  const seconds = Math.round((ms % 60000) / 1000);

  return `${minutes} min ${seconds} s`;
}

/**
 * Delay execution
 * @param {number} ms - Milliseconds to wait
 * @returns {Promise}
 */
export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Debounce function calls
 * @param {Function} fn - Function to debounce
 * @param {number} ms - Debounce delay
 * @returns {Function}
 */
export function debounce(fn, ms = 300) {
  let timeoutId;

  return function debounced(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), ms);
  };
}
