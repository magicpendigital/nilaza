// GR1 (2026-12-08): the app-side gates for guide suggestions (design section 4: gates 4-9, section 6: frequency).
// The server applies gates 1-3 itself (crisis, 24 h after a safety reply, heavy distress); the app computes the rest
// BEFORE asking, so a turn that can never show a chip costs no scoring call (guide_fit_ok stays unsent).
// Everything here is pure and tested; App.tsx only gathers the inputs.
import { oracleSafetySignal } from "../../../../../packages/ai-contracts/oracle-safety.mjs";
import type { ChatHandoffContext, Language, Persona } from "../../types";
import type { GuideFitCopyId } from "./copy";
import {
  MAX_CHIPS_PER_DAY, isOpenedRest, isQuiet, isResting, shownToday, wasDismissed, type GuideFitStore
} from "./store";

/** The Council chip waits for the Nil wallet (cost line GF-28 needs a real number). Until then the app never asks for it. */
export const GUIDE_FIT_COUNCIL_AVAILABLE = false;
/** The server reads at most this many of the person's messages (guide-fit.ts GUIDE_FIT_MESSAGE_COUNT). Used by the sheet. */
export const GUIDE_FIT_MESSAGE_COUNT = 3;
export const GUIDE_FIT_MAX_CANDIDATES = 24;

/** Topic codes the server may return that never get a chip, whatever the score (design 4.7). */
export const GUIDE_FIT_BLOCKED_TOPICS: ReadonlySet<string> = new Set(["abuse_control", "loss_grief", "health"]);
/** Topics whose chip may name the topic (GF-02), mapped to their fixed label text. All others use the name-only chip (GF-26). */
export const GUIDE_FIT_TOPIC_LABELS: Readonly<Record<string, GuideFitCopyId>> = {
  career_decision: "GF-20",
  dreams_self: "GF-22",
  change_cycles: "GF-23",
  simplicity: "GF-25"
};
/** A chip after a sensitive topic waits for this many messages of the person (design section 4, "Thời điểm hiện"). */
export const SENSITIVE_MIN_USER_TURNS = 3;
export const MIN_USER_TURNS = 2;

export type GuideFitWire = {
  status: "none" | "guide" | "council";
  reason?: string;
  topic?: string;
  sensitive?: boolean;
  target?: string;
  quiet?: boolean;
};

/** Reads done.guide_fit defensively: unknown shape, unknown status or a non-code target means "no suggestion". */
export function parseGuideFit(raw: unknown): GuideFitWire | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const value = raw as Record<string, unknown>;
  const status = value.status === "guide" || value.status === "council" ? value.status : "none";
  const target = typeof value.target === "string" && /^[a-z0-9-]{1,60}$/.test(value.target) ? value.target : undefined;
  const topic = typeof value.topic === "string" && /^[a-z_]{1,40}$/.test(value.topic) ? value.topic : undefined;
  return {
    status: status === "guide" && !target ? "none" : status,
    ...(typeof value.reason === "string" ? { reason: value.reason.slice(0, 40) } : {}),
    ...(topic ? { topic } : {}),
    ...(typeof value.sensitive === "boolean" ? { sensitive: value.sensitive } : {}),
    ...(target ? { target } : {}),
    ...(value.quiet === true ? { quiet: true } : {})
  };
}

/**
 * Guides this account may be pointed to from a chat: openable now (tier check done by the caller), not the current guide.
 * Until roster v2 (character names, one-line roles) is on main, only guides with a real character name are offered, so the
 * name-only chip (GF-26) never prints a topic label such as "Người Dẫn Đường Bình An".
 */
export function guideFitCandidates(personas: Persona[], currentId: string, canOpen: (persona: Persona) => boolean): Persona[] {
  return personas
    .filter((persona) => persona.type === "historical_figure" && persona.id !== currentId && canOpen(persona))
    .filter((persona) => Boolean(persona.name?.vi?.trim() && persona.name?.en?.trim() && persona.shortDescription?.vi?.trim() && persona.shortDescription?.en?.trim()))
    .slice(0, GUIDE_FIT_MAX_CANDIDATES);
}

export type EnergyState = "ok" | "out";

export type RequestGateInput = {
  store: GuideFitStore;
  now: Date;
  /** Backend reachable and the account signed in; guests and offline never ask. */
  backendAvailable: boolean;
  /** Owner tier preview pauses AI requests. */
  ownerPreview: boolean;
  /** Messages of the person in this chat, counting the one being sent. */
  userTurns: number;
  /** A chip was already shown in this chat (max 1 per chat). */
  chipShownInChat: boolean;
  /** Any reply in this chat came from the safety policy (crisis or boundary). */
  safetyInChat: boolean;
  /** Stand-in for the Nil wallet (not on main): "out" after a limit or paused answer. The real balance is unknown. */
  energy: EnergyState;
  candidateCount: number;
};

export type GateCode =
  | "off" | "notice_pending" | "offline" | "preview" | "first_turn" | "already_shown" | "daily_cap"
  | "quiet" | "rest" | "opened_rest" | "energy" | "safety_in_chat" | "no_candidates";

/** Whether to send guide_fit_ok with this message. Any "no" means the request carries none of the guide_fit fields. */
export function guideFitRequestGate(input: RequestGateInput): { ok: true } | { ok: false; code: GateCode } {
  const { store, now } = input;
  if (!store.enabled) return { ok: false, code: "off" };
  if (!store.noticeSeen) return { ok: false, code: "notice_pending" };
  if (!input.backendAvailable) return { ok: false, code: "offline" };
  if (input.ownerPreview) return { ok: false, code: "preview" };
  if (input.safetyInChat) return { ok: false, code: "safety_in_chat" };
  if (input.energy === "out") return { ok: false, code: "energy" };
  if (isQuiet(store, now)) return { ok: false, code: "quiet" };
  if (isResting(store, now)) return { ok: false, code: "rest" };
  if (isOpenedRest(store, now)) return { ok: false, code: "opened_rest" };
  if (input.userTurns < MIN_USER_TURNS) return { ok: false, code: "first_turn" };
  if (input.chipShownInChat) return { ok: false, code: "already_shown" };
  if (shownToday(store, now) >= MAX_CHIPS_PER_DAY) return { ok: false, code: "daily_cap" };
  if (input.candidateCount < 1) return { ok: false, code: "no_candidates" };
  return { ok: true };
}

/** The fields added to the chat request when the gate says yes. Never includes the council flag while it is unavailable. */
export function guideFitRequestFields(candidateSlugs: string[]): { guide_fit_ok: true; guide_fit_candidates: string[]; guide_fit_council: boolean } {
  return { guide_fit_ok: true, guide_fit_candidates: candidateSlugs.slice(0, GUIDE_FIT_MAX_CANDIDATES), guide_fit_council: GUIDE_FIT_COUNCIL_AVAILABLE };
}

export type ChipGateInput = Omit<RequestGateInput, "candidateCount" | "backendAvailable" | "ownerPreview"> & {
  fit: GuideFitWire | null;
  /** The persona the server named, if it is one the app offered and can show (name, picture, description). */
  target: Persona | undefined;
  /** The reply was a fallback or a safety answer. */
  replyWasFallback: boolean;
};

export type ChipDecision =
  | { show: true; variant: "topic" | "name"; topicLabelId?: GuideFitCopyId; topicKey: string }
  | { show: false; code: GateCode | "no_fit" | "blocked_topic" | "stale_target" | "fallback_reply" | "dismissed" | "council_unavailable" | "too_early" };

/** Whether the chip is drawn for a reply that carried done.guide_fit. Repeats the request gates because time passes. */
export function guideFitChipGate(input: ChipGateInput): ChipDecision {
  const { fit, store, now } = input;
  if (!store.enabled) return { show: false, code: "off" };
  if (!store.noticeSeen) return { show: false, code: "notice_pending" };
  if (input.safetyInChat) return { show: false, code: "safety_in_chat" };
  if (input.replyWasFallback) return { show: false, code: "fallback_reply" };
  if (input.energy === "out") return { show: false, code: "energy" };
  if (!fit || fit.status === "none") return { show: false, code: "no_fit" };
  if (fit.status === "council") return { show: false, code: "council_unavailable" };
  if (isQuiet(store, now)) return { show: false, code: "quiet" };
  if (isResting(store, now)) return { show: false, code: "rest" };
  if (isOpenedRest(store, now)) return { show: false, code: "opened_rest" };
  if (input.chipShownInChat) return { show: false, code: "already_shown" };
  if (shownToday(store, now) >= MAX_CHIPS_PER_DAY) return { show: false, code: "daily_cap" };
  if (!input.target || !fit.target || input.target.slug !== fit.target) return { show: false, code: "stale_target" };
  const topic = fit.topic ?? "other";
  if (GUIDE_FIT_BLOCKED_TOPICS.has(topic)) return { show: false, code: "blocked_topic" };
  const labelId = GUIDE_FIT_TOPIC_LABELS[topic];
  // The server's own sensitive flag wins: a topic the server called sensitive never prints its label.
  const named = Boolean(labelId) && fit.sensitive !== true;
  const topicKey = named ? topic : "sensitive";
  if (input.userTurns < (named ? MIN_USER_TURNS : SENSITIVE_MIN_USER_TURNS)) return { show: false, code: "too_early" };
  if (wasDismissed(store, input.target.slug, topicKey, now)) return { show: false, code: "dismissed" };
  return named ? { show: true, variant: "topic", topicLabelId: labelId, topicKey } : { show: true, variant: "name", topicKey };
}

/* ----------------------------------------------------------------------------------------------
 * Carry-over into the new room (design 5.1 and 5.5)
 * -------------------------------------------------------------------------------------------- */

export type CarryMessage = { role: "user" | "guide"; text: string };

const PREFILL_MAX_CHARS = 1_200;
const FALLBACK_LINE_CHARS = 180;

/** The person's last message, ready for the empty composer of the new room. Empty when there is none. */
export function carryOverPrefill(messages: CarryMessage[]): string {
  const last = [...messages].reverse().find((message) => message.role === "user" && message.text.trim());
  return last ? last.text.trim().slice(0, PREFILL_MAX_CHARS) : "";
}

/**
 * When the summary is missing or late: the last three messages, trimmed, labelled by who spoke. A line that trips the
 * safety check is dropped, so a crisis wording never travels to a new guide as "context".
 */
export function fallbackCarrySummary(messages: CarryMessage[], language: Language): string {
  const vi = language === "vi";
  const lines = messages.slice(-3)
    .filter((message) => message.text.trim() && !oracleSafetySignal(message.text))
    .map((message) => `${message.role === "user" ? (vi ? "Người dùng" : "The person") : (vi ? "Người dẫn" : "The guide")}: ${message.text.replace(/\s+/g, " ").trim().slice(0, FALLBACK_LINE_CHARS)}`);
  return lines.join("\n").slice(0, 600);
}

/** The context the new guide receives. `undefined` when the row is unticked, so nothing at all leaves the old chat. */
export function buildCarryContext(input: {
  carryOn: boolean;
  summary: string | null;
  messages: CarryMessage[];
  language: Language;
  fromName: string;
  sourceId: string;
}): ChatHandoffContext | undefined {
  if (!input.carryOn) return undefined;
  const userTurns = input.messages.filter((message) => message.role === "user").length;
  if (userTurns < 2) return undefined;
  const summary = (input.summary && input.summary.trim()) || fallbackCarrySummary(input.messages, input.language);
  if (!summary) return undefined;
  return {
    sourceType: "previous_chat",
    sourceId: input.sourceId,
    sourceLabel: (input.language === "vi" ? `Cuộc trò chuyện trước với ${input.fromName}` : `Earlier chat with ${input.fromName}`).slice(0, 80),
    safeSummary: summary.slice(0, 600)
  };
}

/** The part of the chat request that asks for a suggestion: `{}` unless every gate says yes (switch off = nothing is sent). */
export function guideFitRequestFor(input: Omit<RequestGateInput, "candidateCount"> & { candidateSlugs: string[] }): { fields: ReturnType<typeof guideFitRequestFields> | Record<string, never>; gate: ReturnType<typeof guideFitRequestGate> } {
  const gate = guideFitRequestGate({ ...input, candidateCount: input.candidateSlugs.length });
  return { gate, fields: gate.ok ? guideFitRequestFields(input.candidateSlugs) : {} };
}

/** What the app remembers about the room it just opened from a chip. */
export type CarryState = {
  fromPersonaId: string;
  fromSessionId: string;
  fromName: string;
  toPersonaId: string;
  /** Row GF-45. Unticked = the room is clean and nothing is carried. */
  ticked: boolean;
  /** The server summary once it arrives; `null` while waiting or when it failed (the last three messages are used then). */
  summary: string | null;
  /** The person tapped "Bỏ" on the line (GF-51). */
  summaryRemoved: boolean;
  messages: CarryMessage[];
  prefill: string;
};

/** The handoff context for the next message: nothing unless a carry is active for this very guide and was not removed. */
export function carryContextForSend(carry: CarryState | null | undefined, selectedPersonaId: string, language: Language): ChatHandoffContext | undefined {
  if (!carry || carry.toPersonaId !== selectedPersonaId || carry.summaryRemoved) return undefined;
  return buildCarryContext({ carryOn: carry.ticked, summary: carry.summary, messages: carry.messages, language, fromName: carry.fromName, sourceId: carry.fromSessionId });
}
