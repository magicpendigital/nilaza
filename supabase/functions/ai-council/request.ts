// Lô 2.1 (2026-12-18): bounds on what one AI Council request may carry, checked before the safety screen, the
// allowance and any model work. The body itself is read with _shared/ai-request-guard.ts (size and time bounded).
// Limits sit above what the app sends today (apps/mobile/src/features/council/useAiCouncilRoom.ts: up to 4 guides,
// up to 32 history turns of at most 800 characters each, CO-03), so current builds are never refused.
import { AiRequestError } from "../_shared/ai-request-guard.ts";

/** 32 history turns of 800 Vietnamese characters (up to 3 UTF-8 bytes each) plus guides fit; below the 99 999 ceiling. */
export const COUNCIL_MAX_REQUEST_BYTES = 96 * 1024;
export const COUNCIL_INPUT_LIMITS = Object.freeze({
  userMessageChars: 2000,
  historyTurns: 64,
  historyTextChars: 800,
  selectedPersonas: 8,
  personaFieldChars: 1200,
  goals: 12,
  goalChars: 200,
  shortTextChars: 120,
  guideRoles: 12,
  outputContract: 24
});

const fail = (code: string, status = 413): never => { throw new AiRequestError(status, code); };
const L = COUNCIL_INPUT_LIMITS;

function boundedString(value: unknown, max: number, code: string) {
  if (value === undefined || value === null) return;
  if (typeof value !== "string") fail(code, 400);
  if ((value as string).length > max) fail(code);
}

function boundedArray(value: unknown, max: number, code: string): unknown[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) return fail(code, 400);
  if (value.length > max) fail(code);
  return value;
}

/** A localized text object ({vi, en, ...}) or a plain string, each value bounded. */
function boundedLocalized(value: unknown, code: string) {
  if (value === undefined || value === null || typeof value === "string") return boundedString(value, L.personaFieldChars, code);
  if (typeof value !== "object" || Array.isArray(value)) return fail(code, 400);
  const entries = Object.values(value as Record<string, unknown>);
  if (entries.length > 8) fail(code);
  for (const entry of entries) boundedString(entry, L.personaFieldChars, code);
}

/**
 * Refuses an oversized Council request with a clear 4xx code (AiRequestError). It never trims: the server-side
 * history bound (council-prompt.ts) still applies to what is sent to the model.
 */
export function assertCouncilInputBounds(input: Record<string, unknown>) {
  boundedString(input.userMessage, L.userMessageChars, "user_message_too_long");
  boundedString(input.language, 16, "invalid_language");

  for (const persona of boundedArray(input.selectedPersonas, L.selectedPersonas, "too_many_personas")) {
    if (!persona || typeof persona !== "object" || Array.isArray(persona)) fail("invalid_persona", 400);
    const value = persona as Record<string, unknown>;
    boundedString(value.id, L.shortTextChars, "invalid_persona");
    boundedString(value.slug, L.shortTextChars, "invalid_persona");
    boundedLocalized(value.name, "invalid_persona");
    boundedLocalized(value.displayRole, "invalid_persona");
    boundedLocalized(value.transparencyNote, "invalid_persona");
  }

  for (const turn of boundedArray(input.sanitizedHistory, L.historyTurns, "history_too_long")) {
    if (!turn || typeof turn !== "object" || Array.isArray(turn)) fail("invalid_history", 400);
    const value = turn as Record<string, unknown>;
    boundedString(value.text, L.historyTextChars, "history_turn_too_long");
    boundedString(value.personaId, L.shortTextChars, "invalid_history");
  }

  const context = input.userContext;
  if (context !== undefined && context !== null) {
    if (typeof context !== "object" || Array.isArray(context)) fail("invalid_user_context", 400);
    const value = context as Record<string, unknown>;
    for (const goal of boundedArray(value.goals, L.goals, "user_context_too_long")) boundedString(goal, L.goalChars, "user_context_too_long");
    boundedString(value.tone, L.shortTextChars, "user_context_too_long");
    boundedString(value.nickname, L.shortTextChars, "user_context_too_long");
  }

  const template = input.councilTemplate;
  if (template !== undefined && template !== null) {
    if (typeof template !== "object" || Array.isArray(template)) fail("invalid_council_template", 400);
    const value = template as Record<string, unknown>;
    boundedString(value.id, L.shortTextChars, "invalid_council_template");
    boundedString(value.meetingMode, L.shortTextChars, "invalid_council_template");
    boundedString(value.synthesisMode, L.shortTextChars, "invalid_council_template");
    for (const role of boundedArray(value.guideRoles, L.guideRoles, "invalid_council_template")) {
      if (!role || typeof role !== "object" || Array.isArray(role)) fail("invalid_council_template", 400);
      const entry = role as Record<string, unknown>;
      boundedString(entry.personaId, L.shortTextChars, "invalid_council_template");
      boundedString(entry.personaSlug, L.shortTextChars, "invalid_council_template");
      boundedString(entry.role, L.shortTextChars, "invalid_council_template");
    }
    for (const item of boundedArray(value.outputContract, L.outputContract, "invalid_council_template")) boundedString(item, L.shortTextChars, "invalid_council_template");
  }
  boundedString(input.councilVersion, L.shortTextChars, "invalid_council_version");
  boundedString(input.councilContractVersion, L.shortTextChars, "invalid_council_version");
}
