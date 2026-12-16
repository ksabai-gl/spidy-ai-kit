/**
 * HTML escaping utility
 * Prevents XSS attacks by escaping special characters
 */

export function esc(value) {
  const escapMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  return String(value ?? '').replace(/[&<>"']/g, (char) => escapMap[char]);
}

export function unescape(html) {
  const unescapeMap = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'"
  };

  return String(html ?? '').replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => unescapeMap[entity]);
}
