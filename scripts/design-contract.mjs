import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Screen contract (Owner review 29/11/2026): one row per artboard on an Owner-reviewed design canvas, the code
// that implements it and how far the code matches. UI feature plans name the rows they implement in
// designReview.contractScreens (scripts/feature-preflight.mjs). Review: docs/design/reviews/design-vs-code-2026-11-29.vi.md
const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
export const contractsPath = "docs/design/SCREEN_CONTRACTS.json";
const artifactUrlPattern = /^https:\/\/claude\.ai\/(?:code\/)?artifact\/[A-Za-z0-9_-]+$/;
const requiredStatuses = ["done", "partial", "different", "missing", "blocked", "superseded", "unverified"];
const requiredVerifications = ["code-read", "screenshot", "device"];
// Owner 03/12/2026: boards replaced by a newer approved one move to the canvas page "Lưu trữ" and carry lifecycle archived.
const knownLifecycles = ["current", "reference", "archived"];
export const registryPath = "docs/design/ARTIFACT_REGISTRY.json";
const gapsRequired = new Set(["partial", "different", "missing", "blocked", "superseded", "unverified"]);
const codeRequired = new Set(["done", "partial", "different", "superseded"]);
const repoPath = /^(?!\/)(?!.*(?:^|\/)\.\.?(?:\/|$))[A-Za-z0-9_.@\-/]+$/;

const defaultFileExists = (relative) => {
  const absolute = path.resolve(root, relative);
  return absolute.startsWith(`${root}${path.sep}`) && fs.existsSync(absolute) && fs.statSync(absolute).isFile();
};

export function validateContracts(data, { fileExists = defaultFileExists, registryIds = null } = {}) {
  const errors = [];
  if (!data || typeof data !== "object") return ["contract file must be a JSON object"];
  if (data.schemaVersion !== 1) errors.push("schemaVersion must be 1");
  if (typeof data.artifactUrl !== "string" || !artifactUrlPattern.test(data.artifactUrl)) errors.push("artifactUrl must be a https://claude.ai/artifact/... link");
  for (const field of ["auditedOn", "canvasVersion", "codeCommit"]) if (typeof data.audit?.[field] !== "string" || !data.audit[field].trim()) errors.push(`audit.${field} is required`);
  const statuses = data.statuses && typeof data.statuses === "object" ? data.statuses : {};
  for (const status of requiredStatuses) if (typeof statuses[status] !== "string") errors.push(`statuses.${status} needs a description`);
  const verifications = data.verifications && typeof data.verifications === "object" ? data.verifications : {};
  for (const verification of requiredVerifications) if (typeof verifications[verification] !== "string") errors.push(`verifications.${verification} needs a description`);
  const steps = data.plannedSteps && typeof data.plannedSteps === "object" ? data.plannedSteps : {};

  const pages = new Set();
  if (!Array.isArray(data.pages) || !data.pages.length) errors.push("pages must be a nonempty list");
  for (const page of data.pages || []) {
    if (typeof page?.id !== "string" || !page.id.trim()) { errors.push("every page needs an id"); continue; }
    if (pages.has(page.id)) errors.push(`duplicate page id: ${page.id}`);
    pages.add(page.id);
    if (typeof page.registryEntryId !== "string" || !page.registryEntryId.trim()) errors.push(`page ${page.id} needs a registryEntryId from docs/design/ARTIFACT_REGISTRY.json`);
    else if (registryIds && !registryIds.has(page.registryEntryId)) errors.push(`page ${page.id}: registryEntryId ${page.registryEntryId} is not an entry in ${registryPath}`);
  }

  const boards = new Set();
  if (!Array.isArray(data.screens) || !data.screens.length) errors.push("screens must be a nonempty list");
  for (const screen of data.screens || []) {
    const id = typeof screen?.board === "string" ? screen.board.trim() : "";
    if (!id) { errors.push("every screen needs a board id"); continue; }
    const label = `screen ${id}`;
    if (boards.has(id)) errors.push(`duplicate board id: ${id}`);
    boards.add(id);
    if (!pages.has(screen.page)) errors.push(`${label}: page ${String(screen.page)} is not listed in pages`);
    for (const field of ["title", "group"]) if (typeof screen[field] !== "string" || !screen[field].trim()) errors.push(`${label}: ${field} is required`);
    if (!Object.hasOwn(statuses, screen.status)) errors.push(`${label}: unknown status ${String(screen.status)}`);
    if (!Object.hasOwn(verifications, screen.verification)) errors.push(`${label}: unknown verification ${String(screen.verification)}`);
    if (screen.plannedStep !== null && !Object.hasOwn(steps, screen.plannedStep)) errors.push(`${label}: plannedStep must be null or one of ${Object.keys(steps).join(", ")}`);
    if (!Array.isArray(screen.code)) errors.push(`${label}: code must be a list`);
    else {
      if (codeRequired.has(screen.status) && !screen.code.length) errors.push(`${label}: status ${screen.status} needs at least one code path`);
      for (const file of screen.code) {
        if (typeof file !== "string" || !repoPath.test(file)) errors.push(`${label}: invalid code path ${String(file)}`);
        else if (!fileExists(file)) errors.push(`${label}: code path does not exist: ${file}`);
      }
    }
    if (!Array.isArray(screen.gaps) || !screen.gaps.every((gap) => typeof gap === "string" && gap.trim())) errors.push(`${label}: gaps must be a list of text`);
    else if (gapsRequired.has(screen.status) && !screen.gaps.length) errors.push(`${label}: status ${screen.status} must name its gaps`);
    if (screen.status !== "done" && screen.status !== "superseded" && screen.plannedStep === null) errors.push(`${label}: status ${screen.status} needs a plannedStep`);
    if (screen.lifecycle !== undefined) {
      if (!knownLifecycles.includes(screen.lifecycle)) errors.push(`${label}: lifecycle must be one of ${knownLifecycles.join(", ")}`);
      else if (screen.lifecycle === "archived" && (typeof screen.supersededBy !== "string" || !screen.supersededBy.trim())) errors.push(`${label}: an archived board needs supersededBy (the board or code that replaced it)`);
    }
    if (screen.supersededBy !== undefined && screen.lifecycle !== "archived" && screen.lifecycle !== "reference") errors.push(`${label}: supersededBy is only for archived or reference boards`);
  }
  return errors;
}

export function loadContracts() {
  const absolute = path.join(root, contractsPath);
  if (!fs.existsSync(absolute)) return null;
  try { return JSON.parse(fs.readFileSync(absolute, "utf8")); } catch { return null; }
}

export function contractBoardIds(data = loadContracts()) {
  return new Set((data?.screens || []).map((screen) => screen?.board).filter((board) => typeof board === "string"));
}

export function loadRegistryIds() {
  const absolute = path.join(root, registryPath);
  if (!fs.existsSync(absolute)) return null;
  try {
    const registry = JSON.parse(fs.readFileSync(absolute, "utf8"));
    return new Set((registry.entries || []).map((entry) => entry?.id).filter((id) => typeof id === "string"));
  } catch { return null; }
}

export function summarizeContracts(data) {
  const byStatus = {};
  const byStep = {};
  for (const screen of data.screens || []) {
    byStatus[screen.status] = (byStatus[screen.status] || 0) + 1;
    if (screen.status !== "done" && screen.status !== "superseded") byStep[screen.plannedStep ?? "none"] = (byStep[screen.plannedStep ?? "none"] || 0) + 1;
  }
  const byLifecycle = {};
  for (const screen of data.screens || []) byLifecycle[screen.lifecycle || "current"] = (byLifecycle[screen.lifecycle || "current"] || 0) + 1;
  return { total: (data.screens || []).length, byStatus, byStep, byLifecycle };
}

function main() {
  const args = process.argv.slice(2);
  const unknown = args.filter((arg) => arg !== "--check");
  if (unknown.length) throw new Error(`Unknown option: ${unknown.join(" ")}`);
  const data = loadContracts();
  if (!data) throw new Error(`${contractsPath} is missing or not valid JSON`);
  const registryIds = loadRegistryIds();
  if (!registryIds) throw new Error(`${registryPath} is missing or not valid JSON`);
  const errors = validateContracts(data, { registryIds });
  if (errors.length) {
    console.error(`Design contract check failed (${contractsPath}):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  const summary = summarizeContracts(data);
  console.log(`Design contract passed: ${summary.total} screens, audited ${data.audit.auditedOn} against canvas ${data.audit.canvasVersion}.`);
  console.log(`By status: ${Object.entries(summary.byStatus).map(([status, count]) => `${status} ${count}`).join(", ")}`);
  console.log(`By lifecycle: ${Object.entries(summary.byLifecycle).map(([lifecycle, count]) => `${lifecycle} ${count}`).join(", ")}`);
  console.log(`Open work by step: ${Object.entries(summary.byStep).sort().map(([step, count]) => `${step} ${count}`).join(", ")}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); }
  catch (error) { console.error(`Design contract check failed: ${error.message}`); process.exitCode = 1; }
}
