/**
 * API client utilities
 * Fetch wrapper with error handling
 */

/**
 * Make API call to dashboard backend
 * @param {string} path - API path (without /api/ prefix)
 * @param {object} [opts={}] - Options
 * @param {object} opts.body - Request body (triggers POST)
 * @returns {Promise<object>}
 * @throws {Error} When API returns error status
 */
export async function api(path, opts = {}) {
  const init = { headers: {} };

  if (opts.body !== undefined) {
    init.method = 'POST';
    init.headers['Content-Type'] = 'application/json';
    init.headers['x-aikit'] = '1';
    init.body = JSON.stringify(opts.body);
  }

  const res = await fetch(`/api/${path}`, init);
  let data = null;

  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const err = new Error(data?.error || `request failed (${res.status})`);
    err.data = data;
    err.status = res.status;
    throw err;
  }

  return data;
}

/**
 * Handle API errors with user feedback
 * @param {Error} error - Error from API call
 * @param {Function} toast - Toast notification function
 * @returns {object} Error data
 */
export function handleError(error, toast) {
  const message = error.message || 'An error occurred';

  if (toast) {
    toast(message, 'error');
  }

  console.error('API Error:', error);

  return {
    message,
    status: error.status,
    data: error.data
  };
}

/**
 * Retry API call on failure
 * @param {Function} apiFn - Async function that makes API call
 * @param {number} [maxRetries=3] - Maximum retry attempts
 * @param {number} [delayMs=1000] - Delay between retries
 * @returns {Promise}
 */
export async function retryApi(apiFn, maxRetries = 3, delayMs = 1000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await apiFn();
    } catch (err) {
      if (attempt === maxRetries) throw err;

      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    }
  }
}

/**
 * Abort controller helper for timeouts
 * @param {number} timeoutMs - Timeout in milliseconds
 * @returns {AbortController}
 */
export function createTimeoutController(timeoutMs) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  // Clean up timeout on completion
  controller.signal.addEventListener('abort', () => clearTimeout(timeoutId));

  return controller;
}
