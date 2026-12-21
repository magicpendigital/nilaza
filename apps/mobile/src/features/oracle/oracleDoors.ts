import type { Language, OracleActionCard, OracleActionKind, OracleHandoffContext, OracleTurn } from "../../types";
import { chatV5Copy, type ChatV5Topic } from "../chat/chatV5Copy";

/**
 * Oracle «thẻ cửa» (Phòng chat v5, Lô 1): at most three doors per reply, each saying what opens, what travels with it
 * and what it uses. «Ở lại đây» (reflect_here) is gone for good: staying is just typing, the composer is always open.
 * «Lưu» is the labelled button under the reply, not a door, so save_journal is not a door either.
 */
export const MAX_ORACLE_DOORS = 3;

const DOOR_KINDS: ReadonlySet<OracleActionKind> = new Set<OracleActionKind>(["ask_guide", "draw_tarot", "open_council", "cast_astrology", "browse_guides"]);

/** The server and the on-device router may still send reflect_here or save_journal; the client never shows or runs them as doors. */
export function isOracleDoorKind(kind: OracleActionKind): boolean {
  return DOOR_KINDS.has(kind);
}

/** Door cards of one reply: only openable kinds, one per kind, at most three. A crisis or boundary reply has none (115 only). */
export function filterOracleActions(cards: OracleActionCard[] | undefined, safety?: OracleTurn["safety"]): OracleActionCard[] {
  if (!cards?.length || safety) return [];
  const seen = new Set<OracleActionKind>();
  const doors: OracleActionCard[] = [];
  for (const card of cards) {
    if (!card.enabled || !isOracleDoorKind(card.kind) || seen.has(card.kind)) continue;
    seen.add(card.kind);
    doors.push(card);
    if (doors.length === MAX_ORACLE_DOORS) break;
  }
  return doors;
}

export type OracleDoor = {
  id: string;
  card: OracleActionCard;
  title: string;
  text: string;
  /** One price line in the same mold on every door: «{kích hoạt} · {mức dùng}» (CV3). */
  price: string;
  icon: string;
  /** «Hỏi {người dẫn}» only (CV2): the guide is an AI, shown as a chip, and why this guide is suggested. */
  aiBadge?: string;
  a11yTitle?: string;
  reason?: string;
  /** Set for «Hỏi {người dẫn}»: the room shows that guide's real portrait. */
  portraitGuideSlug?: string;
  portraitName?: string;
};

export type OracleDoorContext = {
  language: Language;
  hasBirthDate: boolean;
  /** Name and slug of the guide the door would open (the app resolves it the same way the press does). */
  guideForCard: (card: OracleActionCard, turnContext?: OracleHandoffContext) => { slug: string; name: string } | undefined;
  councilTemplateName: (templateId?: string) => string | undefined;
};

export function oracleTopic(card: OracleActionCard, fallback?: OracleHandoffContext): ChatV5Topic {
  const handoff = card.handoffContext ?? fallback;
  const topic = handoff?.suggestedTarotTopic;
  const slug = handoff?.suggestedPersonaSlug ?? "";
  const focus = handoff?.suggestedAstrologyFocus;
  if (topic === "love" || focus === "love" || slug === "the-love-oracle") return "love";
  if (topic === "career" || focus === "career" || slug === "aristotle") return "career";
  return "self";
}

/**
 * The reason line may name a topic only when the guide really fits it: Oracle picks the guide mostly through the model,
 * so «tình cảm» is said for Ines (the-love-oracle) and «công việc» for Aristotle, never for any other guide.
 */
export function oracleGuideReason(guideSlug: string | undefined, topic: ChatV5Topic): "love" | "career" | undefined {
  if (guideSlug === "the-love-oracle" && topic === "love") return "love";
  if (guideSlug === "aristotle" && topic === "career") return "career";
  return undefined;
}

export function buildOracleDoors(
  cards: OracleActionCard[] | undefined,
  context: OracleDoorContext,
  safety?: OracleTurn["safety"],
  /** The reply's own handoff context, used when a card carries none. */
  turnContext?: OracleHandoffContext
): OracleDoor[] {
  const copy = chatV5Copy(context.language).oracle.door;
  return filterOracleActions(cards, safety).map((card): OracleDoor => {
    const topic = oracleTopic(card, turnContext);
    if (card.kind === "ask_guide") {
      const guide = context.guideForCard(card, turnContext);
      const { a11yTitle, reason, ...text } = copy.guide(guide?.name ?? (context.language === "vi" ? "một người dẫn" : "a guide"), oracleGuideReason(guide?.slug, topic));
      return {
        id: card.id, card, icon: "chatbubble-ellipses-outline", portraitGuideSlug: guide?.slug, portraitName: guide?.name,
        aiBadge: chatV5Copy(context.language).oracle.aiBadge, a11yTitle, reason, ...text
      };
    }
    if (card.kind === "draw_tarot") return { id: card.id, card, icon: "albums-outline", ...copy.tarot(topic) };
    if (card.kind === "open_council") {
      const name = context.councilTemplateName((card.handoffContext ?? turnContext)?.suggestedCouncilTemplateId) ?? (context.language === "vi" ? "Nhiều góc nhìn" : "Several views");
      return { id: card.id, card, icon: "people-outline", ...copy.council(name) };
    }
    if (card.kind === "browse_guides") return { id: card.id, card, icon: "people-circle-outline", ...copy.guideList };
    return { id: card.id, card, icon: "planet-outline", ...copy.astrology(context.hasBirthDate) };
  });
}
