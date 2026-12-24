import type { AuthView } from "../types";

// Where Back goes from places that have their own on-screen arrow. The arrow and Android Back share these rules.

export type ProfileSection = "overview" | "appearance" | "whoAmI" | "twoSystems" | "identity" | "birth" | "preferences" | "privacy" | "whoReads" | "notifications" | "premium" | "account" | "deleteAccount";

/** "chat": return to the chat room that opened the page. null: already at the Tôi overview. */
export function profileBackTarget({ section, returnSection, canReturnToChat }: {
  section: ProfileSection;
  returnSection: "whoAmI" | "twoSystems" | null;
  canReturnToChat: boolean;
}): ProfileSection | "chat" | null {
  if (section === "overview") return null;
  if (section === "appearance") return "overview";
  if (section === "whoReads" && canReturnToChat) return "chat";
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

type ChatBackSource = "oracle" | "list" | "detail" | "room" | "council" | "councilHub" | "councilLibrary" | "oracleHistory" | "oracleArchive";

/** A guide room goes back to the guide's page, like its header arrow; other chat views go to the list. null: the list. */
export function chatBackMode(
  mode: ChatBackSource,
  /** Where the Council library or an archived chat was opened from. */
  from: { libraryOrigin?: "oracle" | "council"; libraryPreview?: boolean; readingArchived?: boolean } = {}
): "detail" | "list" | "oracle" | "council" | "councilLibrary" | "oracleHistory" | "oracleArchive" | null {
  if (mode === "list") return null;
  if (mode === "councilLibrary") return from.libraryPreview ? "councilLibrary" : from.libraryOrigin ?? "council";
  if (mode === "oracleHistory") return "oracle";
  if (mode === "oracleArchive") return "oracleHistory";
  if (mode === "oracle" && from.readingArchived) return "oracleArchive";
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
