/**
 * Parsing and validation for JSON that Gemini returns.
 *
 * Model output is untrusted: it can be wrapped in code fences, cut off, or have
 * missing or out-of-range fields. These helpers either return a clean object or
 * throw, so callers never store or show made-up values.
 */

/** Default Gemini model. Override with GEMINI_MODEL in functions/.env. */
const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";

/**
 * Returns the model name to use.
 * @param {Record<string, string|undefined>} env
 * @return {string}
 */
function geminiModelName(env) {
  const name = env && typeof env.GEMINI_MODEL === "string" ?
    env.GEMINI_MODEL.trim() : "";
  return name || DEFAULT_GEMINI_MODEL;
}

/**
 * Extracts the first JSON object from model text (handles ```json fences and
 * surrounding prose).
 * @param {string} text
 * @return {object}
 */
function parseJsonObject(text) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Empty AI response");
  }
  const unfenced = text.replace(/```(?:json)?/gi, "");
  const start = unfenced.indexOf("{");
  const end = unfenced.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("No JSON object in AI response");
  }
  const value = JSON.parse(unfenced.slice(start, end + 1));
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("AI response is not a JSON object");
  }
  return value;
}

/**
 * @param {*} value
 * @param {string} field
 * @param {number} min
 * @param {number} max
 * @return {number}
 */
function requireNumber(value, field, min, max) {
  const n = typeof value === "string" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) {
    throw new Error(`AI response field "${field}" is not a number`);
  }
  return Math.min(max, Math.max(min, n));
}

/**
 * @param {*} value
 * @param {string} field
 * @param {number} maxLen
 * @return {string}
 */
function requireText(value, field, maxLen) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`AI response field "${field}" is missing`);
  }
  return value.trim().slice(0, maxLen);
}

/**
 * Validates the answer-scoring JSON. Scores are clamped to 0-10 and coins to
 * 25-100, matching the prompt.
 * @param {object} raw
 * @return {object}
 */
function validateAnalysis(raw) {
  const correctness = requireNumber(raw.correctness_score,
      "correctness_score", 0, 10);
  const depth = requireNumber(raw.emotional_depth, "emotional_depth", 0, 10);
  const effort = requireNumber(raw.effort_score, "effort_score", 0, 10);
  const overall = raw.overall_score === undefined ?
    Math.round(((correctness + depth + effort) / 3) * 10) / 10 :
    requireNumber(raw.overall_score, "overall_score", 0, 10);
  return {
    correctness_score: correctness,
    emotional_depth: depth,
    effort_score: effort,
    overall_score: overall,
    feedback: requireText(raw.feedback, "feedback", 2000),
    coins_awarded: Math.round(requireNumber(raw.coins_awarded,
        "coins_awarded", 25, 100)),
    is_valid: raw.is_valid !== false,
    encouragement: typeof raw.encouragement === "string" ?
      raw.encouragement.trim().slice(0, 1000) : "",
  };
}

/**
 * Validates the quest-generation JSON.
 * @param {object} raw
 * @return {object}
 */
function validateQuest(raw) {
  const hints = Array.isArray(raw.hints) ?
    raw.hints.filter((h) => typeof h === "string" && h.trim())
        .map((h) => h.trim().slice(0, 300)).slice(0, 5) :
    [];
  return {
    title: requireText(raw.title, "title", 200),
    description: requireText(raw.description, "description", 1000),
    question: requireText(raw.question, "question", 1000),
    hints,
    baseCoins: raw.baseCoins === undefined ? 40 :
      Math.round(requireNumber(raw.baseCoins, "baseCoins", 30, 100)),
    personalityMatch: raw.personalityMatch === undefined ? null :
      requireNumber(raw.personalityMatch, "personalityMatch", 0, 1),
  };
}

module.exports = {
  DEFAULT_GEMINI_MODEL,
  geminiModelName,
  parseJsonObject,
  validateAnalysis,
  validateQuest,
};
