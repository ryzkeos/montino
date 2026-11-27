const MINOR_WORDS = new Set(['to', 'of', 'for', 'and', 'or', 'a', 'the', 'at', 'in', 'on', 'by', 'with']);

function is_skipped(word: string): boolean {
  if (!/[A-Za-z]/.test(word)) return true;
  if (/[0-9@/_:]/.test(word)) return true;
  if (word === word.toUpperCase()) return true;
  if (/[a-z]/.test(word) && /[A-Z]/.test(word.slice(1))) return true;
  return false;
}

function cap(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function map_word(raw: string, transform: (core: string) => string): string {
  const match = raw.match(/^([^A-Za-z0-9]*)(.*?)([^A-Za-z0-9]*)$/);
  if (!match) return raw;
  const [, lead, core, tail] = match;
  if (core === '' || is_skipped(core)) return raw;
  return `${lead}${transform(core)}${tail}`;
}

function sentence_count(text: string): number {
  return text.split(/[.!?]+(?:\s+|$)/).filter((part) => part.trim() !== '').length;
}

function title_case(text: string): string {
  const tokens = text.split(/(\s+)/);
  let seen_word = false;
  return tokens
    .map((token) => {
      if (/^\s*$/.test(token)) return token;
      const is_first = !seen_word;
      seen_word = true;
      return map_word(token, (core) => {
        if (core.includes('-')) {
          return core.split('-').map((part) => (part === '' || is_skipped(part) ? part : cap(part))).join('-');
        }
        if (!is_first && MINOR_WORDS.has(core.toLowerCase())) return core.toLowerCase();
        return cap(core);
      });
    })
    .join('');
}

function sentence_case(text: string): string {
  return text
    .split(/([.!?]+\s+)/)
    .map((part) => {
      if (/^[.!?]+\s+$/.test(part)) return part;
      let seen_word = false;
      return part
        .split(/(\s+)/)
        .map((token) => {
          if (/^\s*$/.test(token)) return token;
          const is_first = !seen_word;
          seen_word = true;
          return map_word(token, (core) => (is_first ? core.charAt(0).toUpperCase() + core.slice(1).toLowerCase() : core.toLowerCase()));
        })
        .join('');
    })
    .join('');
}

export function format_text(value: string | null | undefined): string {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  if (text === '') return '';
  return sentence_count(text) >= 3 ? sentence_case(text) : title_case(text);
}
