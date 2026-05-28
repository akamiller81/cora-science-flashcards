const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'of', 'to', 'in', 'on', 'at', 'by', 'for', 'with', 'as', 'and', 'or',
  'it', 'this', 'that', 'these', 'those', 'its', 'their',
]);

export function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[''']/g, '')           // strip apostrophes
    .replace(/[^a-z0-9\s]/g, ' ')              // anything else → space
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text) {
  return normalize(text)
    .split(' ')
    .filter(t => t.length > 0 && !STOPWORDS.has(t));
}

export function matches(userAnswer, correctAnswer) {
  const userTokens = new Set(tokenize(userAnswer));
  const answerTokens = tokenize(correctAnswer);
  if (userTokens.size === 0 || answerTokens.length === 0) return false;

  const overlap = answerTokens.filter(t => userTokens.has(t)).length;

  // Short-answer rule: 1-2 content tokens → require 100%.
  if (answerTokens.length <= 2) {
    return overlap === answerTokens.length;
  }

  return (overlap / answerTokens.length) >= 0.7;
}
