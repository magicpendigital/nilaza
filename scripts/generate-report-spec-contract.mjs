import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defaultWorkspaceRoot, loadReportSpecSchema, loadReportSpecs, validateAllReportSpecs } from "./validate-report-spec.mjs";

const outputRelative = "supabase/functions/_shared/report-spec-contract.generated.ts";

/** The text of the generated Edge copy for the canonical specs under `root`. Throws if a spec is invalid. */
export function buildReportSpecContract(root = defaultWorkspaceRoot) {
  const errors = validateAllReportSpecs(root);
  if (errors.length) throw new Error(`Report Spec is invalid:\n${errors.join("\n")}`);
  const specs = Object.fromEntries(loadReportSpecs(root).map(({ spec }) => [spec.id, spec]));
  return [
    "// Generated from packages/agent-config/report-spec/ (schema and specs).",
    "// Recreate with: npm run report-spec:contract:generate. Verify with: npm run report-spec:contract:check",
    `export const REPORT_SPEC_SCHEMA = ${JSON.stringify(loadReportSpecSchema(root), null, 2)} as const;`,
    `export const REPORT_SPECS = ${JSON.stringify(specs, null, 2)} as const;`,
    ""
  ].join("\n");
}

export function checkReportSpecContract(root = defaultWorkspaceRoot) {
  const outputPath = path.join(root, outputRelative);
  const existing = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, "utf8") : "";
  return existing === buildReportSpecContract(root);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  try {
    if (check) {
      if (checkReportSpecContract()) console.log("Generated Report Spec contract is up to date.");
      else {
        console.error("Generated Report Spec contract is stale or missing; run npm run report-spec:contract:generate.");
        process.exitCode = 1;
      }
    } else {
      fs.writeFileSync(path.join(defaultWorkspaceRoot, outputRelative), buildReportSpecContract());
      console.log(`Generated ${outputRelative}.`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
