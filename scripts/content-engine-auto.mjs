#!/usr/bin/env node
// Một nhịp mỗi ngày của dây chuyền: lấy kết quả từ mca, tự dừng nếu có vấn đề, làm tối đa một bài, nộp cho mca.
// Tệp này không có khóa Facebook và không đăng gì: bài chỉ lên Trang khi quyền tự đăng trong mca đang bật và mca tự kiểm lại lần nữa.
//   node scripts/content-engine-auto.mjs            một nhịp thật
//   node scripts/content-engine-auto.mjs --dry-run  chạy hết các bước, mca chỉ kiểm gói, không ghi vào lịch
//   node scripts/content-engine-auto.mjs resume     cho chạy lại sau khi hệ thống tự dừng (Owner)
//   node scripts/content-engine-auto.mjs timer on|off   hẹn chạy 9 giờ sáng mỗi ngày trên máy này
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { check as checkBrand } from "./brand-data.mjs";
import { health, image, LIVE, load, loadLedger, policyApproved, problems, run, save, saveLedger, useLive, dir } from "./content-engine.mjs";

const root = resolve(fileURLToPath(import.meta.url), "../.."); const abs = (p) => join(root, p);
const VENTURE = "nilaza"; const DAY = 86_400_000; const VN = 7 * 3_600_000; const TASK = "Nilaza content engine";
export const AI_LINE = "Hình do AI vẽ.";

/** Trạng thái và số liệu mca báo về, ghi vào sổ. Bài mca không biết thì để nguyên. */
export function applyResults(ledger, rows) {
  const out = structuredClone(ledger);
  for (const r of rows.filter((x) => x.kenh === "facebook")) {
    const p = out.posts.find((x) => x.id === r.ma_bai); if (!p) continue;
    p.status = r.trang_thai; p.at = r.gio_dang ?? r.gio_hen;
    const n = r.so_lieu; const reach = n?.nguoi_xem ?? n?.luot_xem;
    if (reach > 0) p.metrics = { reach, saves: null, shares: n.chia_se ?? 0, comments: n.binh_luan ?? 0, reactions: n.cam_xuc ?? 0, measuredAt: r.so_lieu_luc };
  }
  return out;
}

/** Giờ đăng kế tiếp (ISO UTC), hoặc null khi chưa cần làm bài: còn bài tự đăng đang chờ, hoặc lịch còn dày. */
export function nextSlot(rows, mine, schedule, now) {
  const live = rows.filter((r) => r.kenh === "facebook" && !["skipped", "failed"].includes(r.trang_thai));
  if (live.some((r) => mine.has(r.ma_bai) && Date.parse(r.gio_hen) > now && r.trang_thai !== "posted")) return null;
  const last = Math.max(0, ...live.map((r) => Date.parse(r.gio_dang ?? r.gio_hen)));
  const from = Math.max(last + schedule.gapDays * DAY, now + schedule.noticeHours * 3_600_000);
  const [h, m] = schedule.hour.split(":").map(Number);
  let at = Math.floor((from + VN) / DAY) * DAY + (h * 60 + m) * 60_000 - VN; if (at < from) at += DAY;
  return at - now > schedule.leadDays * DAY ? null : new Date(at).toISOString();
}
/** Bài tự đăng đã quá giờ mà mca vẫn giữ lại chờ người, tính từ lần Owner cho chạy lại gần nhất. */
export const heldPosts = (rows, mine, now, since = "") => rows.filter((r) => r.kenh === "facebook" && mine.has(r.ma_bai) && r.trang_thai === "pending" && Date.parse(r.gio_hen) < now && r.gio_hen > since);
/** Vòng chết giữa chừng cũng là vòng không có bài: đếm như nhau để hệ thống biết tự dừng. */
export function crashed(ledger, runId) {
  const l = structuredClone(ledger); l.emptyRuns += 1; const p = l.posts.find((x) => x.id === runId); if (p) p.status = "dropped"; return l;
}
export const localAt = (iso) => new Date(Date.parse(iso) + VN).toISOString().slice(0, 16).replace("T", " ");

/** Gói nộp cho mca. Mỗi cổng ghi rõ kết quả; thiếu một cổng đạt thì không có gói. */
export function buildPackage(log, picture, bytes, size) {
  const c = log.image?.ok && [log.winner, ...log.rounds.flatMap((r) => r.candidates)].find((x) => x?.id === log.image.used);
  if (!c?.verdict?.pass || c.blocked.length || !log.policyOnMain) throw new Error("Bài chưa qua đủ các cổng nên không đóng gói.");
  const sha256 = createHash("sha256").update(bytes).digest("hex"); const ma = log.runId;
  return {
    phien_ban: 1, ma_bai: ma, du_an: VENTURE, ten: c.text.split("\n")[0].slice(0, 120),
    tep: { anh: { duong_dan: picture, sha256, dung_luong: bytes.length, rong: size[0], cao: size[1], giay: null, fps: null, ma_hinh: null, co_tieng: null } }, phu_de: null, anh_bia: null,
    ban_theo_kenh: [{ khoa: `${ma}#facebook`, kenh: "facebook", cach_dang: "tu-dong", dinh_dang: "feed", tep: "anh", tieu_de: null, loi_dang: `${c.caption}\n\n${AI_LINE}`, gio_de_xuat: null }],
    khai_bao_ai: { hinh_anh: true, giong_doc: false },
    kiem: { sha256, cong: { cong_may: "ĐẠT", ban_cham: `ĐẠT ${c.verdict.total}/16`, chong_lap: `ĐẠT ${c.verdict.novelty}/2`, an_toan: "ĐẠT", soi_hinh: `ĐẠT sau ${log.image.tries.length} lần vẽ` }, cham_mu: null, phieu: null },
    tu_dang: { dong: c.line },
  };
}
const pngSize = (b) => { if (b.toString("latin1", 1, 4) !== "PNG") throw new Error("Hình không phải PNG."); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

const plain = (s) => s.replace(/[^\p{L}\p{N} .,:;()/-]+/gu, " ").trim().slice(0, 300);
function mca(args) {
  const r = spawnSync(`mca ${args.map((a) => `"${/^[\p{L}\p{N} .,:;()/_-]+$/u.test(a) ? a : (() => { throw new Error("Tham số lạ."); })()}"`).join(" ")}`, { shell: true, cwd: root, encoding: "utf8", windowsHide: true, timeout: 120_000 });
  return { ok: r.status === 0, out: r.stdout ?? "", err: (r.stderr || r.stdout || r.error?.message || "").trim() };
}
const mcaJson = (args) => { const r = mca(args); if (!r.ok) throw new Error(`mca: ${r.err.slice(0, 300)}`); return JSON.parse(r.out); };
const note = (s) => { console.log(s); mkdirSync(abs(LIVE), { recursive: true }); appendFileSync(abs(`${LIVE}/nhat-ky.log`), `${new Date().toISOString()} ${s.replace(/\s+/g, " ")}\n`); };

function lock() {
  const f = abs(`${LIVE}/dang-chay.lock`); mkdirSync(abs(LIVE), { recursive: true });
  if (existsSync(f) && Date.now() - statSync(f).mtimeMs > 6 * 3_600_000) rmSync(f);
  try { writeFileSync(f, String(process.pid), { flag: "wx" }); } catch { throw new Error("Một nhịp khác đang chạy."); }
  return () => rmSync(f, { force: true });
}

async function beat(dry) {
  const policy = load(`${dir}/policy.json`); const brand = load("packages/growth-nilaza/brand-data/brand-data.json");
  useLive(dry ? `${LIVE}/chay-thu` : LIVE);
  const rows = mcaJson(["marketing", "calendar", "results", VENTURE, "--json"]).bai;
  saveLedger(applyResults(loadLedger(), rows));
  const ledger = loadLedger(); const today = new Date().toISOString().slice(0, 10);
  const stop = [...problems(policy, ledger, load(`${dir}/calibration.json`)), ...health(ledger, policy, checkBrand(brand, today))];
  const mine = new Set(ledger.posts.filter((p) => p.id.startsWith("v-")).map((p) => p.id));
  const held = heldPosts(rows, mine, Date.now(), ledger.resumedAt); if (held.length >= 2) stop.push(`mca giữ lại ${held.length} bài chờ người xem`);
  if (policy.publish !== "mca-standing") stop.push("ngưỡng không cho nộp bài");
  if (!dry && !policyApproved()) stop.push("ngưỡng đang dùng khác bản trên nhánh main");
  if (stop.length) throw new Error(`Hệ thống tự dừng: ${stop.join("; ")}`);
  if (!dry && !mcaJson(["marketing", "calendar", "auto-post", VENTURE, "--json"]).on) return note("Quyền tự đăng trong mca đang tắt: chỉ lấy số liệu, không làm bài mới.");
  const at = nextSlot(rows, mine, policy.schedule, Date.now()) ?? (dry ? new Date(Date.now() + 30 * DAY).toISOString() : null);
  if (!at) return note("Chưa cần bài mới.");
  // Bài làm xong mà nhịp trước chưa nộp được thì nộp lại, không làm bài khác.
  const id = `v-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}`; const pending = ledger.posts.findLast((p) => p.status === "ready");
  const runId = pending?.id ?? id; const out = `${dry ? `${LIVE}/chay-thu` : LIVE}/runs/${runId}`;
  if (!pending) {
    let first; let seen;
    try { first = await run(runId); seen = first.winner && await image(runId); } catch (e) { saveLedger(crashed(loadLedger(), runId)); throw e; }
    if (!first.winner) return note(`${runId}: không bài nào đạt, bỏ.`);
    if (!seen.image.ok) return note(`${runId}: hình không đạt, bỏ.`);
    const l = loadLedger(); l.posts.find((p) => p.id === runId).status = "ready"; saveLedger(l);
  }
  const log = load(`${out}/ket-qua.json`); const bytes = readFileSync(abs(`${out}/bai.png`));
  save(`${out}/goi-dang.json`, buildPackage(dry ? { ...log, policyOnMain: true } : log, `${out}/bai.png`, bytes, pngSize(bytes)));
  const r = mca(["marketing", "calendar", "import", `${out}/goi-dang.json`, "--at", localAt(at), "--json", ...(dry ? ["--dry-run"] : [])]);
  let answer = null; try { answer = JSON.parse(r.out); } catch { /* lời báo lỗi nằm ở r.err */ }
  if (!r.ok || !answer?.ok) {
    const l = loadLedger(); const p = l.posts.find((x) => x.id === runId); p.refused = (p.refused ?? 0) + 1; if (p.refused >= 2) p.status = "dropped"; saveLedger(l); // hai lần bị trả lại thì bỏ bài
    throw new Error(`mca không nhận gói ${runId}: ${(answer ? JSON.stringify(answer) : r.err).slice(0, 400)}`);
  }
  if (!dry) { const l = loadLedger(); Object.assign(l.posts.find((p) => p.id === runId), { status: "pending", at }); saveLedger(l); rmSync(abs(`${out}/nhap`), { recursive: true, force: true }); }
  note(`${runId}: ${dry ? "mca đã kiểm gói, không ghi vào lịch" : `đã nộp, hẹn ${localAt(at)}`}.`);
}

/** Owner đã xem lý do dừng và cho chạy lại: xóa đếm, đóng sự cố, chuỗi bài yếu đếm lại từ đầu. */
export const resumed = (l, at) => ({ ...l, emptyRuns: 0, resumedAt: at, events: l.events.map((e) => ({ ...e, resolved: true })) });

function timer(way) {
  if (process.platform !== "win32") throw new Error("Hẹn giờ mới làm cho Windows.");
  if (existsSync(abs(".git")) && !statSync(abs(".git")).isDirectory()) throw new Error("Chỉ hẹn giờ từ thư mục chính của dự án, không từ bản làm việc tạm.");
  const args = way === "on" ? ["/Create", "/F", "/SC", "DAILY", "/ST", "09:00", "/TN", TASK, "/TR", `conhost.exe --headless "${process.execPath}" "${fileURLToPath(import.meta.url)}"`] : way === "off" ? ["/Delete", "/F", "/TN", TASK] : null;
  if (!args) throw new Error("Dùng: timer on | timer off");
  execFileSync("schtasks", args, { stdio: "inherit" });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, arg] = process.argv.slice(2); let open = null;
  try {
    if (cmd === "timer") timer(arg);
    else if (cmd === "resume") { open = lock(); useLive(); saveLedger(resumed(loadLedger(), new Date().toISOString())); note("Owner cho chạy lại."); }
    else if (cmd && cmd !== "--dry-run") throw new Error("Lệnh lạ.");
    else { open = lock(); await beat(cmd === "--dry-run"); }
  } catch (e) {
    process.exitCode = 1;
    if (cmd === "timer") console.error(e.message);
    else if (!open) note(`Không chạy: ${e.message}`);
    else { note(`DỪNG: ${e.message}`); if (cmd !== "--dry-run") { const s = mca(["signal", "add", VENTURE, plain(`Dây chuyền nội dung dừng ngày ${new Date().toISOString().slice(0, 10)}: ${e.message}`), "--alert"]); if (!s.ok) note(`Không gửi được cảnh báo vào mca: ${s.err.slice(0, 200)}`); } }
  } finally { open?.(); }
}
