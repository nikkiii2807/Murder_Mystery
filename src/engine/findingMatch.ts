// ============================================================
// Lenient "Key Findings" matcher
// ------------------------------------------------------------
// Detective work is about reasoning, not exact typing. This
// matcher accepts a manually-typed finding when the player is
// "almost to the point": partial answers, typos, extra words,
// and different number formatting (e.g. "5,00,000" vs "500000")
// should all be treated as correct.
// ============================================================

/** Lowercase, strip punctuation/symbols, collapse whitespace. */
function normalizeFinding(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s]/g, ' ') // drop commas, currency, dashes, quotes, etc.
    .replace(/\s+/g, ' ')
    .trim();
}

/** Digits only — lets "5,00,000 INR" match "500000". */
function digitsOnly(s: string): string {
  return s.replace(/\D/g, '');
}

/** Common filler words that carry no identifying meaning in a finding. */
const STOPWORDS = new Set([
  'the', 'and', 'are', 'was', 'were', 'for', 'with', 'from', 'into', 'that',
  'this', 'they', 'them', 'then', 'than', 'have', 'has', 'had', 'his', 'her',
  'its', 'their', 'most', 'more', 'less', 'least', 'very', 'only', 'also',
  'both', 'all', 'top', 'tops', 'list', 'high', 'higher', 'highest', 'low',
  'lowest', 'expensive', 'cheap', 'value', 'values', 'model', 'models', 'bike',
  'bikes', 'name', 'names', 'suspect', 'suspects', 'who', 'what', 'which',
  'is', 'are', 'be', 'by', 'of', 'in', 'on', 'at', 'to', 'a', 'an', 'it',
]);

/** Classic Levenshtein edit distance. */
function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1, // deletion
        curr[j - 1] + 1, // insertion
        prev[j - 1] + cost // substitution
      );
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

/** Similarity ratio in [0,1] based on edit distance. */
function similarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

/**
 * Returns true when the player's typed finding is close enough to the
 * expected answer to count. Deliberately generous — the goal is to reward
 * players who clearly identified the right lead, not to grade spelling.
 */
export function isFindingAcceptable(rawAnswer: string, rawTarget: string): boolean {
  const answer = normalizeFinding(rawAnswer);
  const target = normalizeFinding(rawTarget);

  if (!answer || !target) return false;

  // 1. Exact match after normalization.
  if (answer === target) return true;

  // 2. Numeric answers: compare digit-only forms so formatting doesn't matter.
  //    "5,00,000" / "500,000 INR" / "₹500000" all reduce to "500000".
  const answerDigits = digitsOnly(rawAnswer);
  const targetDigits = digitsOnly(rawTarget);
  if (targetDigits.length >= 2 && answerDigits.length > 0) {
    if (answerDigits === targetDigits) return true;
    // Player typed the number embedded in a sentence, or vice-versa.
    if (answerDigits.includes(targetDigits) || targetDigits.includes(answerDigits)) {
      return true;
    }
  }

  // 3. Containment either way (with a small floor so 1–2 char noise can't match).
  //    Handles "marcus" for "Marcus Holt" and "the culprit is marcus holt".
  if (answer.length >= 3 && (target.includes(answer) || answer.includes(target))) {
    return true;
  }

  // 4. Token overlap — most of the meaningful words in the expected answer
  //    show up in what the player typed (allowing per-word typos).
  const targetTokens = target.split(' ').filter(t => t.length >= 3);
  if (targetTokens.length > 0) {
    const answerTokens = answer.split(' ');
    const matched = targetTokens.filter(t =>
      answer.includes(t) ||
      answerTokens.some(at => levenshtein(at, t) <= Math.max(1, Math.floor(t.length / 4)))
    );
    if (matched.length / targetTokens.length >= 0.6) return true;
  }

  // 5. Whole-string fuzzy match for single-token typos ("marcus hlot").
  if (similarity(answer, target) >= 0.8) return true;

  return false;
}

/** Distinct, meaningful words in a finding (drops short words & filler). */
function significantTokens(rawAnswer: string): string[] {
  return [
    ...new Set(
      normalizeFinding(rawAnswer)
        .split(' ')
        .filter(t => t.length >= 4 && !STOPWORDS.has(t))
    ),
  ];
}

/**
 * True when the meaningful words of the finding are "grounded" in a body of text
 * (the result table, or the step's clue). Two distinct real terms present is a
 * confident match; otherwise most of the meaningful words must appear.
 */
function groundedIn(rawAnswer: string, haystackRaw: string, min = 2): boolean {
  const tokens = significantTokens(rawAnswer);
  if (tokens.length === 0) return false;
  const haystack = ' ' + normalizeFinding(haystackRaw) + ' ';
  const matched = tokens.filter(t => haystack.includes(t));
  return matched.length >= min || matched.length / tokens.length >= 0.6;
}

/**
 * Accepts a finding when it clearly references the DATA the player is looking at.
 * Some steps validate the SQL *result* (a column name, a row count) rather than a
 * single typed value, so the expected `validationTarget` isn't something a human
 * would naturally write. In those cases we check whether the finding names real
 * values from the result table (e.g. "Trek" and "Giant").
 */
export function findingMatchesResult(
  rawAnswer: string,
  cells: (string | number | null)[]
): boolean {
  return groundedIn(rawAnswer, cells.map(c => String(c ?? '')).join(' | '), 2);
}

/**
 * The single, case-agnostic test for whether a manually typed finding should be
 * accepted. Applies the same generous, semantic rules to EVERY case:
 *   1. it matches the expected value (typos / partials / number formats), OR
 *   2. it names real values from the query result the player is viewing, OR
 *   3. it captures the meaning of the step's revealed clue.
 * A finding that is grounded in the data or clue is treated as correct even if
 * the player is only "almost to the point".
 */
export function isFindingSemanticallyAcceptable(
  rawAnswer: string,
  target: string,
  resultCells: (string | number | null)[],
  revealedClue?: string
): boolean {
  if (isFindingAcceptable(rawAnswer, target)) return true;
  if (findingMatchesResult(rawAnswer, resultCells)) return true;
  if (revealedClue && groundedIn(rawAnswer, revealedClue, 2)) return true;
  return false;
}
