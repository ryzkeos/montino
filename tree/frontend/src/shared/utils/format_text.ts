const MINOR_WORDS = new Set(["to", "of", "for", "and", "or", "a", "the", "at", "in", "on", "by", "with"]);

const is_all_caps = (word: string): boolean => /[A-Z]/.test(word) && word === word.toUpperCase();
const is_code_like = (word: string): boolean => /[@_/\\]/.test(word) || (/[A-Za-z]/.test(word) && /\d/.test(word));

const upper_first = (word: string): string => {
  const index = word.search(/[A-Za-z]/);
  if (index === -1) return word;
  return word.slice(0, index) + word[index].toUpperCase() + word.slice(index + 1);
};

const count_sentences = (value: string): number =>
  value.split(/(?<=[.!?])\s+/).filter((part) => part.trim().length > 0).length;

export const format_text = (value: string | null | undefined): string => {
  if (!value) return "";
  const text = value.trim();
  if (!text) return "";
  if (count_sentences(text) >= 3) {
    return text
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => (is_all_caps(sentence.split(/\s+/)[0]) ? sentence : upper_first(sentence)))
      .join(" ");
  }
  return text
    .split(/(\s+)/)
    .map((token, index, parts) => {
      if (!token.trim()) return token;
      if (is_all_caps(token) || is_code_like(token)) return token;
      const first_word = parts.slice(0, index).every((part) => !part.trim());
      const bare = token.toLowerCase().replace(/[^a-z]/g, "");
      if (!first_word && MINOR_WORDS.has(bare)) return token;
      return upper_first(token);
    })
    .join("");
};

export const humanize = (value: string | null | undefined): string => format_text((value ?? "").replace(/_/g, " "));
