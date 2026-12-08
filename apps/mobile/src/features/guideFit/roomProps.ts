import type { ImageSourcePropType } from "react-native";

// GR1: everything the chat room needs to draw guide suggestions, built by App.tsx. Absent (`undefined`) means the room
// looks exactly as before: no chip, no notice, no carry-over row.
export type GuideFitRoomProps = {
  /** The one-time notice before the first read (shown only while the switch is on and the notice is unanswered). */
  notice?: { onGotIt: () => void; onTurnOff: () => void; onDismiss: () => void; onOpenData: () => void };
  chip?: {
    /** The guide reply the chip sits under; it disappears when a newer message exists. */
    afterMessageId: string;
    variant: "topic" | "name";
    topicLabel?: string;
    guideName: string;
    guideLine: string;
    avatar: ImageSourcePropType;
    showHint: boolean;
    onOpen: () => void;
    onStay: () => void;
    /** Turns the whole feature off from the "Why?" sheet. */
    onTurnOff: () => void;
  };
  /** The new room after "Mở cuộc trò chuyện mới". */
  carry?: {
    /** Row GF-45 is shown while the room has no message yet. */
    showRow: boolean;
    ticked: boolean;
    onToggle: (next: boolean) => void;
    onBack: () => void;
    /** The text the new guide reads; the line GF-47 shows only while it is set. */
    summaryText?: string;
    onRemoveSummary: () => void;
  };
};
