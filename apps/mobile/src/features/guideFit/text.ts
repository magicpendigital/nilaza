import type { Language } from "../../types";
import { guideFitCopy, type GuideFitCopyId } from "./copy";

// GR1 copy exists in Vietnamese and English only (design 5.x). Any other app language reads the English text.
export const guideFitLang = (language: Language): "vi" | "en" => (language === "vi" ? "vi" : "en");
export const guideFitText = (id: GuideFitCopyId, language: Language): string => guideFitCopy[id][guideFitLang(language)];
