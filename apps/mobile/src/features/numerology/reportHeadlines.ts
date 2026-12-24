// 2026-12-24 (Lot 1, "E"): the gold line of each report part, filled from the person's own numbers and the approved
// number blocks. No AI, nothing sent anywhere. The "written from" line names exactly the inputs each part reads
// (reportSectionBlockIds), so it must change together with that function.
import type { Language } from "../../types";
import type { ReportPayload, ReportSectionId } from "./aiPayload";
import type { NumerologyMap } from "./calc";
import { fill, numberBlock, personalYearBlock } from "./content";
import { pageCopy } from "./reportContent";

const lowerFirst = (text: string) => text.charAt(0).toLocaleLowerCase("vi-VN") + text.slice(1);

export function reportHeadline(id: ReportSectionId, map: NumerologyMap, payload: ReportPayload, language: Language): string | undefined {
  const copy = pageCopy(language).headlines;
  const numbers = payload.numbers;
  if (id === "name") {
    return map.name ? fill(copy.name, { n: map.name.expression.label, title: numberBlock(map.name.expression, language).title }) : undefined;
  }
  if (id === "chart") return payload.chart.digits.length ? fill(copy.chart, { digits: payload.chart.digits.join(", ") }) : undefined;
  if (id === "year") {
    const year = Number(numbers.personalYear);
    return fill(copy.year, { n: year, title: lowerFirst(personalYearBlock(year, language).title) });
  }
  if (id === "pinnacle") return fill(copy.pinnacle, { stage: numbers.pinnacle.stage, n: numbers.pinnacle.number });
  return undefined;
}

/** The question added to the chart line while the part is still locked or not yet written. */
export const chartQuestion = (payload: ReportPayload, language: Language) =>
  fill(pageCopy(language).headlines.chartAsk, { life: payload.numbers.lifePath });

export function reportWrittenFrom(id: ReportSectionId, payload: ReportPayload, language: Language): string | undefined {
  const copy = pageCopy(language).writtenFrom;
  const n = payload.numbers;
  const items = (() => {
    switch (id) {
      case "you": return fill(copy.you, { life: n.lifePath, birthday: n.birthday });
      case "name": return n.expression ? fill(copy.name, { expression: n.expression, soulUrge: n.soulUrge ?? "", personality: n.personality ?? "" }) : undefined;
      case "chart": return fill(copy.chart, { digits: payload.chart.digits.join(", ") });
      case "year": return fill(copy.year, { year: n.personalYear, month: n.personalMonth });
      case "pinnacle": return fill(copy.pinnacle, { stage: n.pinnacle.stage, n: n.pinnacle.number });
      case "relationship": return fill(copy.relationship, { life: n.lifePath });
      case "questions": return copy.questions;
    }
  })();
  return items ? fill(copy.line, { items }) : undefined;
}
