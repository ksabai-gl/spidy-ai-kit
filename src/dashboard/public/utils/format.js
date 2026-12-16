/**
 * Formatting utilities
 * Number, score, and text formatting
 */

/**
 * Format number with K/M suffixes
 * @param {number} n - Number to format
 * @returns {string}
 */
export function fmtK(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`;

  return String(n ?? 0);
}

/**
 * Pluralize word
 * @param {number} n - Count
 * @param {string} singular - Singular word
 * @param {string} [plural] - Plural word (auto-generated if omitted)
 * @returns {string}
 */
export function plural(n, singular, plural) {
  return `${n} ${n === 1 ? singular : plural || `${singular}s`}`;
}

/**
 * Get CSS class for score
 * @param {number} score - Score value
 * @returns {string} CSS class name
 */
export function scoreClass(score) {
  if (score === null || score === undefined) return '';
  if (score >= 85) return 'good';
  if (score >= 60) return 'mid';

  return 'poor';
}

/**
 * Format score as badge HTML
 * @param {number} score - Score value
 * @param {boolean} [big=false] - Large badge
 * @returns {string} HTML
 */
export function scoreBadge(score, big = false) {
  if (score === null || score === undefined) {
    return `<div class="score ${big ? 'big' : ''}" style="--p:0" title="No score"><span>–</span></div>`;
  }

  const cls = scoreClass(score);
  const pct = Math.max(0, Math.min(100, score));

  return `<div class="score ${big ? 'big' : ''} ${cls}" style="--p:${pct}" title="Score ${score}/100"><span>${score}</span></div>`;
}

/**
 * Format numbers in string (commas, decimals)
 * @param {number} n - Number
 * @param {number} [decimals=0] - Decimal places
 * @returns {string}
 */
export function formatNumber(n, decimals = 0) {
  return Number(n ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

/**
 * Format scores object for display
 * @param {object} scores - Score data
 * @returns {string} Formatted text
 */
export function formatScores(scores) {
  if (!scores || typeof scores !== 'object') return 'N/A';

  const parts = [];

  if (scores.average) {
    parts.push(`Avg: ${scores.average}`);
  }
  if (scores.min) {
    parts.push(`Min: ${scores.min}`);
  }
  if (scores.max) {
    parts.push(`Max: ${scores.max}`);
  }

  return parts.length ? parts.join(' / ') : 'N/A';
}

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} [maxLength=100] - Max length
 * @returns {string}
 */
export function truncate(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;

  return `${text.substring(0, maxLength)}…`;
}

/**
 * Capitalize first letter
 * @param {string} str - String to capitalize
 * @returns {string}
 */
export function capitalize(str) {
  if (!str) return '';

  return str.charAt(0).toUpperCase() + str.slice(1);
}
