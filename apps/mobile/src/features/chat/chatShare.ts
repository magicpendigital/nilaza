import { Share } from "react-native";

/**
 * «Chia sẻ» in the chat rooms (Phòng chat v5, Lô 1). Only the AI's own excerpt travels, never the person's
 * question or name (Owner 15/12/2026: the share carries only the AI excerpt). The image card with the
 * «Ẩn tên và câu hỏi của bạn» switch needs a new share surface on the server list, so it is a later lot;
 * this plain-text share uses the system share sheet and sends nothing to Nilaza servers.
 */
export const CHAT_SHARE_MAX_CHARS = 1200;

export function buildChatShareText(excerpt: string, footer: string): string {
  const clean = excerpt.replace(/\s+\n/g, "\n").trim();
  const clipped = clean.length <= CHAT_SHARE_MAX_CHARS ? clean : `${clean.slice(0, CHAT_SHARE_MAX_CHARS - 1).trimEnd()}…`;
  return `${clipped}\n\n— ${footer}`;
}

export type ChatShareOutcome = "returned" | "failed";

/** Opens the system share sheet with the excerpt. Never throws. */
export async function shareChatExcerpt(excerpt: string, footer: string): Promise<ChatShareOutcome> {
  if (!excerpt.trim()) return "failed";
  try {
    await Share.share({ message: buildChatShareText(excerpt, footer) });
    return "returned";
  } catch {
    return "failed";
  }
}
