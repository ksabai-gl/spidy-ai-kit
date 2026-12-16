/**
 * DOM utilities
 * Query selectors and element manipulation
 */

/**
 * Query single element
 * @param {string} selector - CSS selector
 * @param {Element} [root=document] - Root element to query from
 * @returns {Element|null}
 */
export function $(selector, root = document) {
  return root.querySelector(selector);
}

/**
 * Query all elements
 * @param {string} selector - CSS selector
 * @param {Element} [root=document] - Root element to query from
 * @returns {Element[]}
 */
export function $$(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}

/**
 * Add CSS class to element
 * @param {Element} el - Element to add class to
 * @param {string} className - Class name
 */
export function addClass(el, className) {
  if (el && className) {
    el.classList.add(...className.split(' ').filter(Boolean));
  }
}

/**
 * Remove CSS class from element
 * @param {Element} el - Element to remove class from
 * @param {string} className - Class name
 */
export function removeClass(el, className) {
  if (el && className) {
    el.classList.remove(...className.split(' ').filter(Boolean));
  }
}

/**
 * Toggle CSS class on element
 * @param {Element} el - Element to toggle class on
 * @param {string} className - Class name
 * @param {boolean} [force] - Force add/remove
 */
export function toggleClass(el, className, force) {
  if (el && className) {
    el.classList.toggle(className, force);
  }
}

/**
 * Check if element has class
 * @param {Element} el - Element to check
 * @param {string} className - Class name
 * @returns {boolean}
 */
export function hasClass(el, className) {
  return el?.classList.contains(className) ?? false;
}

/**
 * Set data attribute
 * @param {Element} el - Element
 * @param {string} key - Data key
 * @param {string} value - Data value
 */
export function setData(el, key, value) {
  if (el) {
    el.dataset[key] = value;
  }
}

/**
 * Get data attribute
 * @param {Element} el - Element
 * @param {string} key - Data key
 * @returns {string}
 */
export function getData(el, key) {
  return el?.dataset[key];
}

/**
 * Remove element from DOM
 * @param {Element} el - Element to remove
 */
export function remove(el) {
  el?.remove();
}

/**
 * Create and style a CSS rule at runtime
 * @param {string} selector - CSS selector
 * @param {object} styles - Style properties
 */
export function addStyle(selector, styles) {
  const style = document.createElement('style');
  let rule = `${selector} { `;

  for (const [key, value] of Object.entries(styles)) {
    const cssKey = key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    rule += `${cssKey}: ${value}; `;
  }

  rule += '}';
  style.textContent = rule;
  document.head.appendChild(style);
}
