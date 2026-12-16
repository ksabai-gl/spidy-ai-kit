/**
 * Source scanning helpers (zero dependencies): comment/string masking that keeps offsets and newlines, line lookup,
 * balanced-call extraction. Heuristic by design: good enough for rule checks, not a parser.
 */

const REGEX_PREV = new Set([
  '(',
  ',',
  '=',
  ':',
  '[',
  '!',
  '&',
  '|',
  '?',
  '{',
  '}',
  ';',
  '+',
  '-',
  '*',
  '%',
  '<',
  '>',
  '~',
  '^'
]);
const REGEX_KEYWORDS = /(?:^|[^\w$])(?:return|typeof|case|do|else|in|of|void|delete|throw|yield|await)\s*$/;

/**
 * Returns { code, blank }:
 *   code  — comments replaced with spaces (strings and regex literals kept)
 *   blank — comments AND string/template/regex contents replaced with spaces (quotes kept), safe for brace matching
 * Both have the same length and the same newlines as `text`.
 */
export function maskSource(text) {
  const n = text.length;
  const code = text.split('');
  const blank = text.split('');
  const wipe = (arr, from, to) => {
    for (let i = from; i < to; i++) if (arr[i] !== '\n' && arr[i] !== '\r') arr[i] = ' ';
  };
  let i = 0;
  let prev = '';
  while (i < n) {
    const c = text[i];
    const d = text[i + 1];
    if (c === '/' && d === '/') {
      let j = i;
      while (j < n && text[j] !== '\n') j++;
      wipe(code, i, j);
      wipe(blank, i, j);
      i = j;
      continue;
    }
    if (c === '/' && d === '*') {
      let j = text.indexOf('*/', i + 2);
      j = j === -1 ? n : j + 2;
      wipe(code, i, j);
      wipe(blank, i, j);
      i = j;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n) {
        if (text[j] === '\\') {
          j += 2;
          continue;
        }
        if (text[j] === c) break;
        if (c !== '`' && text[j] === '\n') break;
        j++;
      }
      wipe(blank, i + 1, Math.min(j, n));
      prev = c;
      i = Math.min(j + 1, n);
      continue;
    }
    if (c === '/') {
      const before = text.slice(Math.max(0, i - 24), i);
      const isRegex = prev === '' || REGEX_PREV.has(prev) || REGEX_KEYWORDS.test(before);
      if (isRegex && d !== ' ' && d !== '=') {
        let j = i + 1;
        let inClass = false;
        while (j < n && text[j] !== '\n') {
          if (text[j] === '\\') {
            j += 2;
            continue;
          }
          if (text[j] === '[') inClass = true;
          else if (text[j] === ']') inClass = false;
          else if (text[j] === '/' && !inClass) break;
          j++;
        }
        if (j < n && text[j] === '/') {
          wipe(blank, i + 1, j);
          j++;
          while (j < n && /[a-z]/i.test(text[j])) j++;
          prev = ')';
          i = j;
          continue;
        }
      }
    }
    if (!/\s/.test(c)) prev = c;
    i++;
  }
  return { code: code.join(''), blank: blank.join('') };
}

/** Line start offsets → lineOf(index) (1-based). */
export function lineIndex(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  return (idx) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= idx) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };
}

/** Index of the bracket matching the opener at `open` (in `blank` text), or -1. */
export function matchBracket(blank, open) {
  const o = blank[open];
  const close = o === '(' ? ')' : o === '{' ? '}' : o === '[' ? ']' : null;
  if (!close) return -1;
  let depth = 0;
  for (let i = open; i < blank.length; i++) {
    const c = blank[i];
    if (c === o) depth++;
    else if (c === close && --depth === 0) return i;
  }
  return -1;
}

/**
 * Every call whose callee matches `startRe` (the regex must end right before the `(`). Returns
 * { index, open, close, header } where header is the text between `(` and the first callback marker.
 */
export function findCalls(blank, startRe) {
  const re = new RegExp(startRe.source, startRe.flags.includes('g') ? startRe.flags : `${startRe.flags}g`);
  const out = [];
  let m;
  while ((m = re.exec(blank))) {
    const open = blank.indexOf('(', m.index + m[0].length - 1);
    if (open === -1) continue;
    const close = matchBracket(blank, open);
    if (close === -1) continue;
    const inner = blank.slice(open + 1, close);
    const cb = inner.search(/\basync\b|=>|\bfunction\b/);
    out.push({ index: m.index, open, close, header: cb === -1 ? inner : inner.slice(0, cb) });
  }
  return out;
}
