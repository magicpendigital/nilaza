import type { BookQuoteBookId } from "../features/bookQuote/content";
import type { AuthView, ChatHandoffContext } from "../types";

// Where Back goes. The arrow on screen and Android Back share these rules: first the page's own step (close an entry,
// the previous Tarot step), then the place the page was opened from, then Hôm nay.

export type Tab = "home" | "explore" | "chat" | "journal" | "profile";
export type Screen = Tab | "tarot" | "astrology" | "numerology" | "bookQuote" | "inbox";
export type ChatMode = "oracle" | "list" | "detail" | "room" | "council" | "councilLibrary" | "oracleHistory" | "oracleArchive";
export type ProfileReturnSection = "whoAmI" | "twoSystems" | null;

/** A screen, and what was open in it. In memory only; Tarot keeps its own reading and step in App. */
export type ReturnPlace = {
  screen: Screen;
  chatMode?: ChatMode;
  personaId?: string;
  personaSessionId?: string;
  handoff?: ChatHandoffContext;
  archivedChatId?: string | null;
  libraryOrigin?: "oracle" | "council";
  libraryPreview?: string | null;
  profileSection?: ProfileSection;
  profileReturnSection?: ProfileReturnSection;
  journalEntryId?: string | null;
  astrologyChartId?: string;
  astrologySky?: boolean;
  numerologyOpen?: "time" | "report";
  bookQuoteBook?: BookQuoteBookId;
};

/** One jump between places: Back on `to` returns to `from`. The last one tells how the current page was opened. */
export type ReturnStep = { from: ReturnPlace; to: ReturnPlace };

const MAX_RETURNS = 8;

const isSamePlace = (a: ReturnPlace, b: ReturnPlace) =>
  a.screen === b.screen
  && (a.screen !== "chat" || (a.chatMode === b.chatMode && ((a.chatMode !== "room" && a.chatMode !== "detail") || a.personaId === b.personaId)));

/** Opening the page already shown, or a double tap, adds nothing. */
export function pushReturn(steps: ReturnStep[], from: ReturnPlace, to: ReturnPlace): ReturnStep[] {
  const last = steps[steps.length - 1];
  if (isSamePlace(from, to) || (last && isSamePlace(last.from, from) && isSamePlace(last.to, to))) return steps;
  const kept = to.screen === "tarot" ? withoutTarot(steps) : steps;
  return [...kept, { from, to }].slice(-MAX_RETURNS);
}

/** Tarot holds one reading at a time, so once another one opens there is no older Tarot page to return to. */
function withoutTarot(steps: ReturnStep[]): ReturnStep[] {
  return steps.reduce<ReturnStep[]>((kept, step) => {
    if (step.from.screen !== "tarot") return [...kept, step];
    return [...kept.slice(0, -1), { from: kept[kept.length - 1]?.from ?? { screen: "home" }, to: step.to }];
  }, []).filter((step) => !isSamePlace(step.from, step.to)); // Journal > Tarot > Journal joins into a step that goes nowhere.
}

/** place undefined: nothing to return to, so Back goes to Hôm nay. */
export function popReturn(steps: ReturnStep[]): { place: ReturnPlace | undefined; rest: ReturnStep[] } {
  return { place: steps[steps.length - 1]?.from, rest: steps.slice(0, -1) };
}

export type ProfileSection = "overview" | "appearance" | "whoAmI" | "twoSystems" | "identity" | "birth" | "preferences" | "privacy" | "whoReads" | "notifications" | "premium" | "account" | "deleteAccount";

/** null: leave Tôi, from its overview or from the section another screen opened (e.g. Appearance from the Home notice). */
export function profileBackTarget({ section, returnSection, openedSection }: {
  section: ProfileSection;
  returnSection: ProfileReturnSection;
  openedSection?: ProfileSection;
}): ProfileSection | null {
  if (section === "overview" || section === openedSection) return null;
  if (section === "appearance") return "overview";
  if (section === "twoSystems") return "whoAmI";
  return returnSection && section !== "whoAmI" ? returnSection : "overview";
}

/** "wait": a note is being saved, so the composer stays (its own Back button is disabled then). null: the Journal list. */
export function journalBackStep({ composing, saving, entryOpen }: {
  composing: boolean;
  saving: boolean;
  entryOpen: boolean;
}): "wait" | "closeComposer" | "closeEntry" | null {
  if (composing) return saving ? "wait" : "closeComposer";
  return entryOpen ? "closeEntry" : null;
}

/**
 * A guide room goes back to the guide's page; other chat views go to the list.
 * null: leave Chat's own steps, from the list or from the view another place opened (e.g. the Council from Khám phá).
 */
export function chatBackMode(
  mode: ChatMode,
  from: {
    /** How this view was opened, when it was opened from another place. */
    opened?: ReturnPlace;
    /** Where the Council library or an archived chat was opened from. */
    libraryOrigin?: "oracle" | "council";
    libraryPreview?: boolean;
    /** The archived chat being read in Oracle. */
    archivedChatId?: string;
  } = {}
): ChatMode | null {
  if (mode === "list") return null;
  // An archived chat picked in History goes back through History, even when Oracle or another archived chat was opened from elsewhere.
  if (from.opened?.chatMode === mode && (!from.archivedChatId || from.archivedChatId === from.opened.archivedChatId)) return null;
  if (mode === "councilLibrary") return from.libraryPreview ? "councilLibrary" : from.libraryOrigin ?? "council";
  if (mode === "oracleHistory") return "oracle";
  if (mode === "oracleArchive") return "oracleHistory";
  if (mode === "oracle" && from.archivedChatId) return "oracleArchive";
  return mode === "room" ? "detail" : "list";
}

/** Signed out. "exit": leave the app. "wait": an account request is running, so the form stays. */
export function signedOutBackStep({ view, requestInFlight }: {
  view: AuthView;
  requestInFlight: boolean;
}): "exit" | "wait" | "sign-in" | "welcome" {
  if (view === "welcome") return "exit";
  if (requestInFlight) return "wait";
  return view === "forgot-password" ? "sign-in" : "welcome";
}

/** Counts a request as running until it settles. */
export function trackInFlight<Args extends unknown[], Result>(
  counter: { current: number },
  request: (...args: Args) => Promise<Result>
): (...args: Args) => Promise<Result> {
  return async (...args: Args) => {
    counter.current += 1;
    try {
      return await request(...args);
    } finally {
      counter.current -= 1;
    }
  };
}
