import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";

export const defaultWorkspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const reportSpecDir = "packages/agent-config/report-spec";
const schemaPath = `${reportSpecDir}/report-spec.schema.json`;
const specsDir = `${reportSpecDir}/specs`;

const readJson = (root, relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));

export function loadReportSpecSchema(root = defaultWorkspaceRoot) {
  return readJson(root, schemaPath);
}

/** Every canonical spec file, sorted, as `{ path, spec }`. */
export function loadReportSpecs(root = defaultWorkspaceRoot) {
  const dir = path.join(root, specsDir);
  return fs.readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => ({ path: `${specsDir}/${name}`, spec: readJson(root, `${specsDir}/${name}`) }));
}

let compiled;
function schemaValidator(root) {
  if (!compiled || compiled.root !== root) {
    const ajv = new Ajv({ allErrors: true, strict: false });
    compiled = { root, validate: ajv.compile(loadReportSpecSchema(root)) };
  }
  return compiled.validate;
}

const formatSchemaError = (error) => `schema: ${error.instancePath || "(root)"} ${error.message}${error.params && Object.keys(error.params).length ? ` ${JSON.stringify(error.params)}` : ""}`;

/**
 * Structure through the JSON Schema, then the rules a schema cannot say. Returns a list of readable errors;
 * an empty list means the spec is valid. Pure: no file is read except the schema.
 */
export function validateReportSpec(spec, root = defaultWorkspaceRoot) {
  const validate = schemaValidator(root);
  if (!validate(spec)) return validate.errors.map(formatSchemaError);

  const errors = [];
  const chapters = spec.chapters;

  const seen = new Set();
  for (const chapter of chapters) {
    if (seen.has(chapter.id)) errors.push(`chapter ${chapter.id}: duplicate chapter id`);
    seen.add(chapter.id);
  }
  const byId = new Map(chapters.map((chapter) => [chapter.id, chapter]));

  // Parallel groups run one after another in order of first appearance; a group must be one contiguous run so the
  // order the spec reads in is the order the report is assembled in.
  const groupOrder = [];
  chapters.forEach((chapter, index) => {
    if (!groupOrder.includes(chapter.parallelGroup)) groupOrder.push(chapter.parallelGroup);
    else if (chapters[index - 1].parallelGroup !== chapter.parallelGroup) {
      errors.push(`chapter ${chapter.id}: parallelGroup ${chapter.parallelGroup} is not one contiguous run`);
    }
  });
  const rank = (chapter) => groupOrder.indexOf(chapter.parallelGroup);

  for (const chapter of chapters) {
    const { words } = chapter;
    if (words.min > words.max) errors.push(`chapter ${chapter.id}: words.min is above words.max`);
    if ((words.askMin === undefined) !== (words.askMax === undefined)) errors.push(`chapter ${chapter.id}: words.askMin and words.askMax go together`);
    else if (words.askMin !== undefined) {
      if (words.askMin > words.askMax) errors.push(`chapter ${chapter.id}: words.askMin is above words.askMax`);
      if (words.askMin < words.min || words.askMax > words.max) errors.push(`chapter ${chapter.id}: the asked range must sit inside the accepted range`);
    }
    for (const target of chapter.dependsOn) {
      const dependency = byId.get(target);
      if (target === chapter.id) errors.push(`chapter ${chapter.id}: depends on itself`);
      else if (!dependency) errors.push(`chapter ${chapter.id}: dependsOn unknown chapter ${target}`);
      else if (rank(dependency) >= rank(chapter)) errors.push(`chapter ${chapter.id}: depends on ${target}, which is not in an earlier parallelGroup`);
    }
  }

  // Dependency cycle (also caught above by group order; kept for a clear message when groups are mis-set).
  const state = new Map();
  const visit = (id, trail) => {
    if (state.get(id) === "done") return;
    if (state.get(id) === "open") { errors.push(`dependency cycle: ${[...trail, id].join(" -> ")}`); return; }
    state.set(id, "open");
    for (const target of byId.get(id)?.dependsOn ?? []) if (byId.has(target)) visit(target, [...trail, id]);
    state.set(id, "done");
  };
  for (const chapter of chapters) visit(chapter.id, []);

  if (chapters.every((chapter) => chapter.optional === true)) errors.push("at least one chapter must not be optional");

  for (const [role, { routeRef }] of Object.entries(spec.roles)) {
    if (routeRef !== `${spec.feature}.${role}`) errors.push(`roles.${role}: routeRef must be ${spec.feature}.${role}`);
  }

  if (spec.status === "active") {
    if (typeof spec.contentApprovedBy !== "string" || !spec.contentApprovedBy.trim()) errors.push("an active spec needs contentApprovedBy");
    if (!chapters.some((chapter) => chapter.tier === "free")) errors.push("an active spec needs at least one free chapter");
    if (/-draft$/.test(spec.version)) errors.push("an active spec cannot carry a -draft version");
  }
  return errors;
}

/** Validates every canonical spec and checks ids are unique across files. */
export function validateAllReportSpecs(root = defaultWorkspaceRoot) {
  const errors = [];
  const ids = new Map();
  const entries = loadReportSpecs(root);
  if (entries.length === 0) errors.push(`${specsDir}: no spec files found`);
  for (const { path: file, spec } of entries) {
    for (const error of validateReportSpec(spec, root)) errors.push(`${file}: ${error}`);
    if (typeof spec.id === "string") {
      if (ids.has(spec.id)) errors.push(`${file}: id ${spec.id} is already used by ${ids.get(spec.id)}`);
      ids.set(spec.id, file);
    }
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = validateAllReportSpecs();
  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exitCode = 1;
  } else {
    console.log(`Report Spec files are valid (${loadReportSpecs().length}).`);
  }
}
