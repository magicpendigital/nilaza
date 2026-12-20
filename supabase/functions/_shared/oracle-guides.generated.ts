// Generated from packages/content/data/personas-*.json, persona-roster-v4-classics.json (display names, hidden guides) and oracle-guide-reasons.json. Do not edit by hand.
// Regenerate with: npm run oracle:guides:generate (verify with oracle:guides:check, also run by validate:data).
export const ORACLE_GUIDES: Record<string, string> = {
  "the-mystic": "reading a card or image as a mirror, and what you avoid",
  "the-astrologer": "understanding your chart: calculated placements apart from interpretation",
  "inner-child-healer": "feeling tired or overloaded; one very small step for tonight",
  "the-love-oracle": "love, needs, boundaries and the hard sentence to say",
  "the-clear-strategist": "untangling a choice into options, costs and one 24-hour step",
  "the-star-weaver": "a dream that feels too big: one small one-week experiment",
  "dhammapada": "the mind, speech and action",
  "i-ching": "change, cycles and timing",
  "aristotle": "reason and practical virtue",
  "confucius": "respect, family and hard conversations",
  "laozi": "slowing down and letting go",
  "marcus-aurelius": "calm under pressure",
  "sun-tzu": "timing, position and avoiding wasted battles"
};
/** Name shown in the app, per language: the one source for the Oracle prompt and the output check. */
export const ORACLE_GUIDE_NAMES: Record<string, { vi: string; en: string }> = {
  "the-mystic": {
    "vi": "Runa",
    "en": "Runa"
  },
  "the-astrologer": {
    "vi": "Astrid",
    "en": "Astrid"
  },
  "inner-child-healer": {
    "vi": "Noa",
    "en": "Noa"
  },
  "the-love-oracle": {
    "vi": "Ines",
    "en": "Ines"
  },
  "the-clear-strategist": {
    "vi": "Rowan",
    "en": "Rowan"
  },
  "the-star-weaver": {
    "vi": "Zoe",
    "en": "Zoe"
  },
  "dhammapada": {
    "vi": "Kinh Pháp Cú",
    "en": "Dhammapada"
  },
  "i-ching": {
    "vi": "Kinh Dịch",
    "en": "I Ching"
  },
  "aristotle": {
    "vi": "Aristotle",
    "en": "Aristotle"
  },
  "confucius": {
    "vi": "Khổng Tử",
    "en": "Confucius"
  },
  "laozi": {
    "vi": "Lão Tử",
    "en": "Laozi"
  },
  "marcus-aurelius": {
    "vi": "Marcus Aurelius",
    "en": "Marcus Aurelius"
  },
  "sun-tzu": {
    "vi": "Tôn Tử",
    "en": "Sun Tzu"
  }
};
/** Other full names a visible guide is known by (the long persona name). */
export const ORACLE_GUIDE_ALIASES: Record<string, string[]> = {
  "dhammapada": [
    "Người Dẫn Đường Kinh Pháp Cú",
    "Dhammapada Guide"
  ],
  "i-ching": [
    "Người Dẫn Đường Kinh Dịch",
    "I Ching Guide"
  ]
};
/** Full names of the guides roster v4 hides: Oracle must never name them. */
export const ORACLE_HIDDEN_GUIDE_NAMES: Record<string, string[]> = {
  "the-shadow-mirror": [
    "The Shadow Mirror"
  ],
  "calm-living-mentor": [
    "Người Dẫn Đường Bình An",
    "Calm Living Mentor"
  ],
  "communication-mentor": [
    "Guide Thấu Cảm & Kết Nối",
    "Communication Mentor"
  ],
  "harmony-guide": [
    "Người Dẫn Lối Tự Nhiên",
    "Harmony Guide"
  ],
  "stoic-journal": [
    "Người Dẫn Đường Nhật Ký Khắc Kỷ",
    "Stoic Journal Guide"
  ],
  "strategic-thinker": [
    "Chiến Lược Gia Cổ Điển",
    "Strategic Thinker"
  ]
};
