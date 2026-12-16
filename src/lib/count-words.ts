/**
 * The word for a number, for the sentences a page writes about its own cards.
 *
 * Owner decision 113: a count stated anywhere is read off the cards, never
 * typed, so the heading and the grid cannot disagree. The pages that print a
 * count in prose fill a token in their copy with one of these words at render
 * time; the number itself always comes from the cards the page renders.
 */
const COUNT_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];

/** "twelve": the count word, lowercase, for the middle of a sentence. */
export function countWord(count: number): string {
  return COUNT_WORDS[count] ?? String(count);
}

/** "Twelve": the count word, capitalized, for a sentence that starts with it. */
export function countWordCap(count: number): string {
  const word = countWord(count);
  return word.charAt(0).toUpperCase() + word.slice(1);
}
