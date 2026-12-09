(function () {
  // Sự kiện mở quyền (Owner decision 06/12/2026, docs/design/ux-analysis/admin-event-2026-12-06.md; Admin board
  // nilp-Admin-Event approved 06/12). Second tab of the "Miễn phí và Premium" page (feature-access.js mounts it).
  // For a limited time every account may use the Premium / "Xem thử" guides an event names; afterwards each account is
  // back on its own plan. Contract: supabase/migrations/20261206090000_access_events.sql (get_access_events,
  // save_access_event, schedule_access_event, end_access_event_early, cancel_access_event, delete_access_event_draft,
  // set_access_event_max_days).
  // Rules:
  // - validate() returns the same codes as nilaza_private.access_event_errors, so the Owner sees a problem before the
  //   server refuses it; overlap and past-time checks mirror the RPCs;
  // - reading needs ai.read; drafts ai.manage or ai.read + content.draft; scheduling, editing an upcoming event, ending
  //   early, cancelling and the maximum length are Owner only (ai.manage);
  // - the server stores UTC; this screen shows and edits UTC+7 (fixed offset, no daylight saving);
  // - "running / upcoming" is decided with the server clock (serverNow from get_access_events, or the server time of
  //   the last write), never the browser clock;
  // - the scope picker lists only guides whose access tier is premium or premium-preview (content seed, the list the
  //   content Admin loads); a free guide is never an option.
  // scripts/admin-access-events.test.mjs runs the pure logic below.
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const MIGRATION = "20261206090000_access_events.sql";
  const DAY_OFFSET_MINUTES = 420;
  const MINUTE_MS = 60000, HOUR_MS = 60 * MINUTE_MS, DAY_MS = 24 * HOUR_MS, OFFSET_MS = DAY_OFFSET_MINUTES * MINUTE_MS;
  const DRAFT_RULE = "ai.manage|ai.read+content.draft";
  // Every RPC this screen calls, with the rule the Admin transport (workspace-guard.js) must hold for it.
  const RPCS = Object.freeze({
    get_access_events: "ai.read",
    save_access_event: DRAFT_RULE,
    schedule_access_event: "ai.manage",
    end_access_event_early: "ai.manage",
    cancel_access_event: "ai.manage",
    delete_access_event_draft: DRAFT_RULE,
    set_access_event_max_days: "ai.manage"
  });
  const LIMITS = Object.freeze({ nameMin: 3, nameMax: 80, scopeMax: 30, bonusMin: 0, bonusMax: 100, noteMax: 500, reasonMin: 10, reasonMax: 500, maxDaysMin: 1, maxDaysMax: 30, defaultMaxDays: 14, startGraceMinutes: 5 });
  const FIELDS = Object.freeze(["id", "name", "startsAt", "endsAt", "personaSlugs", "premiumBonusNil", "note"]);
  const STATUSES = Object.freeze(["draft", "scheduled", "ended", "cancelled"]);
  const STATES = Object.freeze(["draft", "upcoming", "running", "finished", "ended_early", "cancelled"]);
  const ELIGIBLE_TIERS = Object.freeze(["premium", "premium-preview"]);
  const SLUG = /^[a-z0-9][a-z0-9-]{1,59}$/;
  const STATE_LABEL = Object.freeze({ draft: "Bản nháp", upcoming: "Đã lên lịch", running: "Đang diễn ra", finished: "Đã kết thúc", ended_early: "Đã kết thúc sớm", cancelled: "Đã hủy" });
  const STATE_TAG = Object.freeze({ draft: "draft", upcoming: "upcoming", running: "running", finished: "ended", ended_early: "ended", cancelled: "ended" });
  const RULE_LINE = "Quyền của một người = gói của tài khoản, hoặc sự kiện đang diễn ra phủ nội dung đó. Sự kiện chỉ mở thêm, không bao giờ khóa bớt ai.";
  const initialTransport = { target: window.NilazaAdminTransportTarget || "", url: window.ENV?.SUPABASE_URL || "", key: window.ENV?.SUPABASE_ANON_KEY || "" };

  const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
  // Postgres char_length counts characters (code points); btrim() with no argument trims spaces only.
  const charLength = text => [...String(text)].length;
  const pgTrim = text => String(text).replace(/^ +| +$/g, "");

  // ---- Time (UTC stored, UTC+7 shown). No function here reads the browser clock.
  const parseTime = value => {
    if (value === null || value === undefined || value === "") return null;
    if (typeof value !== "string") return NaN;
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : NaN;
  };
  const pad = number => String(number).padStart(2, "0");
  function localParts(ms) {
    const shifted = new Date(ms + OFFSET_MS);
    return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate(), hour: shifted.getUTCHours(), minute: shifted.getUTCMinutes() };
  }
  // ISO (UTC) -> value of an <input type="datetime-local"> read as UTC+7 wall time.
  function toInputValue(iso) {
    const ms = parseTime(iso);
    if (ms === null || !Number.isFinite(ms)) return "";
    const p = localParts(ms);
    return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
  }
  // UTC+7 wall time from the input -> ISO (UTC). Empty -> null. Anything unreadable stays a string the validator (and
  // the server) report as bad_time.
  function fromInputValue(text) {
    const raw = String(text ?? "").trim();
    if (!raw) return null;
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (!match) return `invalid:${raw.slice(0, 40)}`;
    const [, year, month, day, hour, minute] = match.map(Number);
    const ms = Date.UTC(year, month - 1, day, hour, minute) - OFFSET_MS;
    if (!Number.isFinite(ms) || toInputValue(new Date(ms).toISOString()) !== `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}`) return `invalid:${raw.slice(0, 40)}`;
    return new Date(ms).toISOString();
  }
  function formatLocal(iso, withYear = true) {
    const ms = parseTime(iso);
    if (ms === null || !Number.isFinite(ms)) return "";
    const p = localParts(ms);
    return `${pad(p.hour)}:${pad(p.minute)} ${pad(p.day)}/${pad(p.month)}${withYear ? `/${p.year}` : ""}`;
  }
  // "08:00 21/12 → 08:00 28/12/2026" (UTC+7); the year is written once when both ends share it.
  function formatRange(startsAt, endsAt) {
    const start = parseTime(startsAt), end = parseTime(endsAt);
    const okStart = start !== null && Number.isFinite(start), okEnd = end !== null && Number.isFinite(end);
    if (!okStart && !okEnd) return "chưa đặt giờ";
    if (!okStart) return `chưa đặt giờ bắt đầu → ${formatLocal(endsAt)}`;
    if (!okEnd) return `${formatLocal(startsAt)} → chưa đặt giờ kết thúc`;
    const sameYear = localParts(start).year === localParts(end).year;
    return `${formatLocal(startsAt, !sameYear)} → ${formatLocal(endsAt)}`;
  }
  function durationText(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return "";
    const days = Math.floor(ms / DAY_MS), hours = Math.floor((ms % DAY_MS) / HOUR_MS), minutes = Math.floor((ms % HOUR_MS) / MINUTE_MS);
    if (days && hours) return `${days} ngày ${hours} giờ`;
    if (days) return `${days} ngày`;
    if (hours) return `${hours} giờ${minutes ? ` ${minutes} phút` : ""}`;
    return minutes ? `${minutes} phút` : "dưới 1 phút";
  }

  // ---- Validation. Mirror of nilaza_private.access_event_errors(input, max_days, strict): same checks, same codes.
  // knownSlugs (optional Set of every persona slug) stands in for "exists in public.personas".
  function validate(input, { maxDays = LIMITS.defaultMaxDays, strict = false, knownSlugs = null } = {}) {
    if (!isObject(input)) return ["not_an_object"];
    const problems = [];
    if (Object.keys(input).some(key => !FIELDS.includes(key))) problems.push("unknown_field");
    const name = pgTrim(input.name === undefined || input.name === null ? "" : typeof input.name === "string" ? input.name : JSON.stringify(input.name));
    if (charLength(name) < LIMITS.nameMin || charLength(name) > LIMITS.nameMax) problems.push("name_length");
    let start = parseTime(input.startsAt), end = parseTime(input.endsAt);
    if (Number.isNaN(start) || Number.isNaN(end)) { problems.push("bad_time"); start = null; end = null; }
    if (strict && (start === null || end === null)) problems.push("times_required");
    if (start !== null && end !== null) {
      if (end <= start) problems.push("end_before_start");
      else if (end - start > maxDays * DAY_MS) problems.push("too_long");
    }
    const slugs = input.personaSlugs;
    if (!Array.isArray(slugs)) {
      if (strict || slugs !== undefined) problems.push("scope_required");
    } else {
      if (slugs.length > LIMITS.scopeMax) problems.push("scope_too_large");
      if (strict && slugs.length === 0) problems.push("scope_required");
      const seen = new Set();
      for (const item of slugs) {
        if (item === null) { problems.push("unknown_persona"); continue; }
        const slug = typeof item === "string" ? item : JSON.stringify(item);
        if (!SLUG.test(slug)) { problems.push("bad_slug"); continue; }
        if (seen.has(slug)) { problems.push("duplicate_slug"); continue; }
        seen.add(slug);
        if (knownSlugs && !knownSlugs.has(slug)) problems.push("unknown_persona");
      }
    }
    const bonus = input.premiumBonusNil;
    if (bonus !== undefined && (typeof bonus !== "number" || !Number.isInteger(bonus) || bonus < LIMITS.bonusMin || bonus > LIMITS.bonusMax)) problems.push("bonus_range");
    const note = input.note;
    if (note !== undefined && note !== null && (typeof note !== "string" || charLength(note) > LIMITS.noteMax)) problems.push("note_length");
    return [...new Set(problems)].sort();
  }
  // Mirror of the extra checks in schedule_access_event / save_access_event (scheduled): a start up to 5 minutes in the
  // past is allowed ("start now"), the end must be in the future. nowMs is the server clock.
  function timeProblems(input, nowMs) {
    const problems = [];
    if (!Number.isFinite(nowMs)) return problems;
    const start = parseTime(input?.startsAt), end = parseTime(input?.endsAt);
    if (Number.isFinite(start) && start < nowMs - LIMITS.startGraceMinutes * MINUTE_MS) problems.push("start_in_past");
    if (Number.isFinite(end) && end <= nowMs) problems.push("end_in_past");
    return problems;
  }
  // Same rule as the access_events_no_overlap constraint: no two scheduled events share any moment, whatever their
  // scope (ranges are [start, end)). Returns the events in the way.
  function overlaps(candidate, events) {
    const start = parseTime(candidate?.startsAt), end = parseTime(candidate?.endsAt);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return [];
    return (Array.isArray(events) ? events : []).filter(event => {
      if (!isObject(event) || event.status !== "scheduled" || (candidate.id && event.id === candidate.id)) return false;
      const otherStart = parseTime(event.startsAt), otherEnd = parseTime(event.endsAt);
      return Number.isFinite(otherStart) && Number.isFinite(otherEnd) && start < otherEnd && otherStart < end;
    });
  }
  // Scope rule of this screen (not a SQL code): only Premium or "Xem thử" guides. personas = loaded persona list.
  function scopeProblems(slugs, personas) {
    if (!Array.isArray(slugs) || !Array.isArray(personas)) return [];
    const bySlug = new Map(personas.map(item => [item.slug, item]));
    return slugs.filter(slug => bySlug.has(slug) && !ELIGIBLE_TIERS.includes(bySlug.get(slug).tier)).map(slug => `free_persona:${slug}`);
  }
  // Same derivation as nilaza_private.access_event_json: state comes from the stored status and the server clock.
  function deriveState(event, nowMs) {
    if (!isObject(event)) return "draft";
    if (event.status === "draft") return "draft";
    if (event.status === "cancelled") return "cancelled";
    if (event.status === "ended") return "ended_early";
    if (!Number.isFinite(nowMs)) return STATES.includes(event.state) ? event.state : "upcoming";
    const start = parseTime(event.startsAt), end = parseTime(event.endsAt);
    if (Number.isFinite(start) && nowMs < start) return "upcoming";
    if (Number.isFinite(end) && nowMs < end) return "running";
    return "finished";
  }
  // Rights of the signed-in role (capability list from the Admin session).
  function permissions(capabilities) {
    const list = Array.isArray(capabilities) ? capabilities : [];
    const read = list.includes("ai.read"), owner = list.includes("ai.manage");
    return { read, owner, draft: owner || (read && list.includes("content.draft")) };
  }
  const OWNER_ONLY = "Chỉ Owner (quyền ai.manage) làm được việc này.";
  // What the role may do with one event in one state. Each entry: { id, label, allowed, reason }.
  function actionsFor(event, perms, state) {
    const p = perms || {};
    const list = [];
    const add = (id, label, allowed, reason = "") => list.push({ id, label, allowed: Boolean(allowed), reason: allowed ? "" : reason });
    add("view", "Xem", p.read, "Cần quyền xem AI (ai.read).");
    if (state === "draft") {
      add("edit", "Sửa", p.draft, "Cần quyền lưu nháp (ai.manage, hoặc ai.read + content.draft).");
      add("delete", "Xóa nháp…", p.draft, "Cần quyền lưu nháp (ai.manage, hoặc ai.read + content.draft).");
      add("schedule", "Lên lịch…", p.owner, "Cần Owner duyệt: chỉ Owner lên lịch.");
    } else if (state === "upcoming") {
      add("edit", "Sửa", p.owner, "Sự kiện đã lên lịch: chỉ Owner sửa.");
      add("cancel", "Hủy lịch…", p.owner, OWNER_ONLY);
    } else if (state === "running") {
      add("endEarly", "Kết thúc sớm…", p.owner, OWNER_ONLY);
    }
    if (state !== "draft") add("duplicate", "Nhân bản", p.draft, "Cần quyền lưu nháp (ai.manage, hoặc ai.read + content.draft).");
    return list;
  }

  // ---- Messages. One Vietnamese sentence per server code.
  function describeCode(code, context = {}) {
    const maxDays = Number.isInteger(context.maxDays) ? context.maxDays : LIMITS.defaultMaxDays;
    const [head, ...rest] = String(code).split(":");
    switch (head) {
      case "not_an_object": return "Dữ liệu sự kiện bị hỏng; tải lại trang rồi thử lại.";
      case "unknown_field": return "Dữ liệu gửi đi có trường lạ; tải lại trang rồi thử lại.";
      case "bad_id": return "Mã sự kiện không hợp lệ; tải lại trang.";
      case "name_length": return `Tên sự kiện cần từ ${LIMITS.nameMin} đến ${LIMITS.nameMax} ký tự.`;
      case "bad_time": return "Giờ bắt đầu hoặc giờ kết thúc không đọc được; chọn lại ngày giờ.";
      case "times_required": return "Cần đủ giờ bắt đầu và giờ kết thúc. Không có giờ kết thúc thì không lên lịch được.";
      case "end_before_start": return "Giờ kết thúc phải sau giờ bắt đầu.";
      case "too_long": return `Sự kiện dài hơn mức tối đa ${maxDays} ngày. Rút ngắn hoặc chia thành hai sự kiện.`;
      case "scope_required": return "Chọn ít nhất một Người dẫn cho phạm vi.";
      case "scope_too_large": return `Phạm vi tối đa ${LIMITS.scopeMax} Người dẫn.`;
      case "bad_slug": return "Có mã Người dẫn không đúng dạng; bỏ chọn Người dẫn đó.";
      case "duplicate_slug": return "Một Người dẫn bị chọn hai lần; tải lại trang rồi chọn lại.";
      case "unknown_persona": return "Có Người dẫn không còn trong dữ liệu nội dung; bỏ chọn Người dẫn đó.";
      case "bonus_range": return `Nil thưởng cho tài khoản Premium phải là số nguyên từ ${LIMITS.bonusMin} đến ${LIMITS.bonusMax} mỗi ngày.`;
      case "note_length": return `Lý do tối đa ${LIMITS.noteMax} ký tự.`;
      case "start_in_past": return `Giờ bắt đầu đã qua hơn ${LIMITS.startGraceMinutes} phút. Chọn giờ bắt đầu từ bây giờ trở đi.`;
      case "end_in_past": return "Giờ kết thúc đã qua. Chọn giờ kết thúc trong tương lai.";
      case "reason_length": return `Lý do cần từ ${LIMITS.reasonMin} đến ${LIMITS.reasonMax} ký tự.`;
      case "max_days_or_reason": return `Độ dài tối đa phải từ ${LIMITS.maxDaysMin} đến ${LIMITS.maxDaysMax} ngày và lý do từ ${LIMITS.reasonMin} đến ${LIMITS.reasonMax} ký tự.`;
      case "free_persona": return `${context.personaName?.(rest.join(":")) || rest.join(":")} đang là Miễn phí. Sự kiện chỉ mở Người dẫn Premium hoặc «Xem thử»; bỏ chọn Người dẫn này.`;
      case "overlap": return context.overlapText || "Trùng giờ với một sự kiện đã lên lịch. Mỗi lúc chỉ chạy được một sự kiện; chọn giờ khác.";
      case "personas_unavailable": return "Chưa tải được danh sách Người dẫn nên chưa kiểm được phạm vi. Bấm Tải lại.";
      case "unsaved": return "Còn thay đổi chưa lưu. Bấm Lưu bản nháp trước.";
      case "not_saved": return "Bản nháp chưa được lưu lên máy chủ. Bấm Lưu bản nháp trước.";
      default: return `Máy chủ không nhận (mã ${String(code).slice(0, 40)}).`;
    }
  }
  // Short title of a blocking alert ("Không thể lên lịch · …").
  function blockTitle(code, context = {}) {
    const head = String(code).split(":")[0];
    const titles = { too_long: `quá ${Number.isInteger(context.maxDays) ? context.maxDays : LIMITS.defaultMaxDays} ngày`, overlap: "trùng giờ", times_required: "thiếu giờ", bonus_range: "thưởng quá mức tối đa", scope_required: "chưa chọn Người dẫn", start_in_past: "giờ bắt đầu đã qua", end_in_past: "giờ kết thúc đã qua", end_before_start: "giờ kết thúc trước giờ bắt đầu", name_length: "tên chưa hợp lệ", free_persona: "có Người dẫn Miễn phí", unsaved: "còn thay đổi chưa lưu", not_saved: "chưa lưu bản nháp" };
    return titles[head] || "chưa hợp lệ";
  }
  const MESSAGE_TEXT = Object.freeze({
    access_event_overlap: "Trùng giờ với một sự kiện đã lên lịch. Mỗi lúc chỉ chạy được một sự kiện; chọn giờ khác.",
    access_event_not_found: "Không tìm thấy sự kiện này nữa (có thể vừa bị xóa). Bấm Tải lại.",
    access_event_not_draft: "Sự kiện này không còn là bản nháp (có thể vừa được lên lịch). Bấm Tải lại.",
    access_event_not_editable: "Sự kiện đã bắt đầu, đã kết thúc hoặc đã hủy nên không sửa được nữa. Muốn làm lại, dùng «Nhân bản».",
    access_event_not_running: "Sự kiện không còn đang diễn ra (có thể vừa hết giờ hoặc đã được kết thúc). Bấm Tải lại.",
    access_event_not_upcoming: "Sự kiện đã bắt đầu hoặc không còn trong lịch nên không hủy được. Nếu đang diễn ra, dùng «Kết thúc sớm»."
  });
  // The server raises 'invalid_access_event' (codes in the detail, comma separated) or 'access_event_*'. Only
  // known-shape text is read; anything else falls back to the SQLSTATE.
  function serverReason(error) {
    const texts = [error?.serverMessage, error?.message].filter(text => typeof text === "string");
    const message = texts.find(text => text === "invalid_access_event" || Object.prototype.hasOwnProperty.call(MESSAGE_TEXT, text)) || "";
    const detail = [error?.serverDetails, error?.details, error?.detail].find(text => typeof text === "string") || "";
    const codes = message === "invalid_access_event" ? detail.split(",").map(text => text.trim()).filter(text => /^[a-z_]{2,40}$/.test(text)) : [];
    return { message, codes };
  }
  const FALLBACK = Object.freeze({
    load: "Chưa tải được danh sách sự kiện. Bấm Thử lại.",
    save: "Chưa lưu được bản nháp. Tải lại rồi thử lại.",
    schedule: "Lên lịch chưa thành công. Bản nháp vẫn còn nguyên và chưa có quyền nào bị đổi.",
    endEarly: "Chưa kết thúc được sự kiện. Sự kiện vẫn đang diễn ra; tải lại rồi thử lại.",
    cancel: "Chưa hủy được lịch. Sự kiện vẫn trong lịch; tải lại rồi thử lại.",
    delete: "Chưa xóa được bản nháp. Tải lại rồi thử lại.",
    maxDays: "Chưa đổi được độ dài tối đa. Tải lại rồi thử lại."
  });
  function errorMessage(error, action, context = {}) {
    const lead = action === "schedule" ? `${FALLBACK.schedule} ` : "";
    if (error?.missingFunction) return `Máy chủ chưa có hàm sự kiện (migration ${MIGRATION} chưa áp). Chưa có gì bị đổi.`;
    if (error?.code === "42501") {
      if (action === "save" && context.upcoming) return "Sự kiện đã lên lịch: chỉ Owner (quyền ai.manage) sửa được.";
      if (action === "save" || action === "delete") return "Tài khoản này chưa có quyền lưu nháp sự kiện (cần ai.manage, hoặc ai.read + content.draft).";
      if (action === "load") return "Cần quyền xem AI (ai.read).";
      return `${lead}${OWNER_ONLY}`;
    }
    const { message, codes } = serverReason(error);
    if (codes.length) return `${lead}Máy chủ không nhận: ${codes.map(code => describeCode(code, context)).join(" ")}`;
    if (message) return `${lead}${MESSAGE_TEXT[message]}`;
    if (error?.code === "22023") return `${lead}Máy chủ không nhận yêu cầu: dữ liệu chưa hợp lệ, trùng giờ với sự kiện khác, hoặc sự kiện vừa đổi trạng thái. Bấm Tải lại rồi xem lại.`;
    return FALLBACK[action] || FALLBACK.load;
  }
  const nilText = bonus => `Free trừ ví Nil · ${Number.isInteger(bonus) && bonus > 0 ? `Premium +${bonus} Nil/ngày` : "Premium không thưởng"}`;
  const nilLong = bonus => `Tài khoản Miễn phí trừ thẳng vào ví Nil Miễn phí của mình. ${Number.isInteger(bonus) && bonus > 0 ? `Tài khoản Premium được cộng thêm ${bonus} Nil mỗi ngày làm mới, không cộng dồn.` : "Tài khoản Premium không được thưởng Nil."}`;

  // ---- Page state.
  let invalidated = false, active = null, epoch = 0;
  // The form survives a tab switch (same account and server); it is dropped when either changes.
  let form = { owner: "", view: "list", detailId: null, values: null, dirty: false };
  const can = capability => window.NilazaAdminSession?.capabilities?.includes(capability) === true;
  const perms = () => permissions(window.NilazaAdminSession?.capabilities);
  async function requireRule(rule) {
    const require = window.NilazaRequireCapability;
    if (!require) return false;
    for (const option of rule.split("|")) {
      let ok = true;
      for (const capability of option.split("+")) if (!await require(capability)) { ok = false; break; }
      if (ok) return true;
    }
    return false;
  }
  const rpc = (name, params) => window.NilazaAdminRpc(name, params, RPCS[name]);
  function scope() {
    if ((window.ENV?.SUPABASE_URL || "") !== initialTransport.url || (window.ENV?.SUPABASE_ANON_KEY || "") !== initialTransport.key) invalidated = true;
    return { account: window.NilazaAdminSession?.userId || "", target: initialTransport.target };
  }
  function current(snapshot, version) {
    const now = scope();
    return Boolean(active && version === epoch && !invalidated && can("ai.read") && now.account === snapshot.account
      && now.target === snapshot.target && active.container.isConnected);
  }
  function reportUnsaved() { window.NilazaUnsaved?.set("access-events", form.dirty ? 1 : 0); }
  function resetForm(owner) { form = { owner, view: "list", detailId: null, values: null, dirty: false }; reportUnsaved(); }
  function environmentLabel() { return window.NilazaDescribeEnvironment?.(window.ENV)?.label || "CHƯA RÕ MÔI TRƯỜNG"; }
  const events = () => active?.data?.events || [];
  const findEvent = id => events().find(event => event.id === id) || null;
  const nowMs = () => active?.data?.serverNowMs ?? NaN;
  const maxDays = () => active?.data?.maxDays ?? LIMITS.defaultMaxDays;
  const stateOf = event => deriveState(event, nowMs());
  const personaList = () => (Array.isArray(active?.personas) ? active.personas : []);
  const knownSlugs = () => (active?.personaStatus === "ok" ? new Set(personaList().map(item => item.slug)) : null);
  const personaName = slug => personaList().find(item => item.slug === slug)?.name || slug;
  const context = () => ({ maxDays: maxDays(), personaName });

  function cleanEvent(value) {
    if (!isObject(value) || typeof value.id !== "string" || typeof value.name !== "string" || !STATUSES.includes(value.status)) return null;
    for (const key of ["startsAt", "endsAt", "originalEndsAt"]) if (Number.isNaN(parseTime(value[key] ?? null))) return null;
    const slugs = Array.isArray(value.personaSlugs) ? value.personaSlugs.filter(slug => typeof slug === "string") : [];
    return { ...value, personaSlugs: slugs, premiumBonusNil: Number.isInteger(value.premiumBonusNil) ? value.premiumBonusNil : 0 };
  }
  function cleanList(value) {
    if (!isObject(value) || !Array.isArray(value.events)) throw Error("invalid_response");
    const serverNowMs = parseTime(value.serverNow);
    if (!Number.isFinite(serverNowMs)) throw Error("invalid_response");
    const days = Number.isInteger(value.maxDays) && value.maxDays >= LIMITS.maxDaysMin && value.maxDays <= LIMITS.maxDaysMax ? value.maxDays : LIMITS.defaultMaxDays;
    return { maxDays: days, serverNowMs, events: value.events.map(cleanEvent).filter(Boolean) };
  }
  // A write returns the row with updatedAt = server time; it moves the server clock forward.
  function upsertEvent(event) {
    const clean = cleanEvent(event);
    if (!clean) throw Error("invalid_acknowledgement");
    const list = events().filter(item => item.id !== clean.id);
    active.data.events = [clean, ...list];
    const stamp = parseTime(clean.updatedAt);
    if (Number.isFinite(stamp) && !(stamp <= active.data.serverNowMs)) active.data.serverNowMs = stamp;
    return clean;
  }

  // ---- Form values <-> payload.
  function emptyValues() { return { id: null, name: "", start: "", end: "", slugs: [], bonus: "0", note: "" }; }
  function valuesFromEvent(event, duplicate = false) {
    return {
      id: duplicate ? null : event.id,
      name: duplicate ? [...`${event.name} (bản sao)`].slice(0, LIMITS.nameMax).join("") : event.name,
      start: duplicate ? "" : toInputValue(event.startsAt),
      end: duplicate ? "" : toInputValue(event.endsAt),
      slugs: [...event.personaSlugs],
      bonus: String(event.premiumBonusNil ?? 0),
      note: duplicate ? "" : event.note || ""
    };
  }
  function parseBonus(raw) {
    const text = String(raw ?? "").trim();
    if (!text) return 0;
    return /^-?\d+(?:[.,]\d+)?$/.test(text) ? Number(text.replace(",", ".")) : text;
  }
  function payloadFromValues(values) {
    const payload = {
      name: String(values.name ?? ""),
      startsAt: fromInputValue(values.start),
      endsAt: fromInputValue(values.end),
      personaSlugs: [...values.slugs],
      premiumBonusNil: parseBonus(values.bonus),
      note: String(values.note ?? "").trim() ? String(values.note) : null
    };
    if (values.id) payload.id = values.id;
    return payload;
  }
  function overlapText(list) {
    if (!list.length) return "";
    const first = list[0];
    return `«${first.name}» đã lên lịch ${formatRange(first.startsAt, first.endsAt)} (UTC+7). Mỗi lúc chỉ chạy được một sự kiện: chọn giờ không chồng lên khoảng đó.`;
  }
  // Problems that stop saving, and problems that stop scheduling (for a draft) — same rules as the server.
  function checkValues(values) {
    const payload = payloadFromValues(values);
    const existing = values.id ? findEvent(values.id) : null;
    const upcoming = Boolean(existing && existing.status === "scheduled");
    const known = knownSlugs();
    const scopeIssues = scopeProblems(payload.personaSlugs, personaList());
    const conflicts = overlaps(payload, events());
    const save = [...validate(payload, { maxDays: maxDays(), strict: upcoming, knownSlugs: known }), ...scopeIssues];
    if (upcoming) save.push(...timeProblems(payload, nowMs()), ...(conflicts.length ? ["overlap"] : []));
    const schedule = [...new Set([...validate(payload, { maxDays: maxDays(), strict: true, knownSlugs: known }), ...scopeIssues, ...timeProblems(payload, nowMs()),
      ...(conflicts.length ? ["overlap"] : []), ...(active?.personaStatus === "ok" ? [] : ["personas_unavailable"])])];
    return { payload, upcoming, save: [...new Set(save)], schedule, conflicts };
  }

  // ---- Rendering helpers.
  const tag = state => `<span class="ae-tag ae-tag--${STATE_TAG[state] || "draft"}" data-ae-state="${escape(state)}">${escape(STATE_LABEL[state] || state)}</span>`;
  const ICON = { block: "×", warn: "!", ok: "✓", info: "i" };
  function alertBox(kind, title, body, attrs = "") {
    const role = kind === "block" ? "alert" : "status";
    return `<div class="ae-alert ae-alert--${kind}" role="${role}" ${attrs}><span class="ae-icon" aria-hidden="true">${ICON[kind]}</span><span><strong>${escape(title)}</strong>${body ? ` ${escape(body)}` : ""}</span></div>`;
  }
  const kv = rows => `<table class="config-table ae-kv"><tbody>${rows.map(([key, value]) => `<tr><th scope="row">${escape(key)}</th><td>${escape(value)}</td></tr>`).join("")}</tbody></table>`;
  function scopeSummary(slugs) {
    if (!slugs.length) return "Chưa chọn Người dẫn";
    const known = slugs.map(slug => personaList().find(item => item.slug === slug));
    const allPreview = known.every(item => item?.tier === "premium-preview");
    return `${slugs.length} Người dẫn${allPreview ? " «Xem thử»" : ""}`;
  }
  const scopeNames = slugs => slugs.map(personaName).join(", ");
  function actionButtons(event, state, where) {
    const list = actionsFor(event, perms(), state).filter(item => item.id !== "view" || where === "list");
    const shown = where === "list" ? list.filter(item => item.allowed) : list;
    return shown.map(item => `<button type="button" class="button ${item.id === "view" || item.id === "duplicate" || item.id === "edit" ? "ghost" : ""}" data-ae-action="${item.id}" data-ae-id="${escape(event.id)}" ${item.allowed && !active.busy ? "" : "disabled"} ${item.reason ? `aria-describedby="ae-why-${item.id}-${escape(event.id)}"` : ""}>${escape(item.label)}</button>${item.reason ? `<small class="helper" id="ae-why-${item.id}-${escape(event.id)}">${escape(item.reason)}</small>` : ""}`).join("");
  }
  function progress(event) {
    const start = parseTime(event.startsAt), end = parseTime(event.endsAt), now = nowMs();
    if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(now) || end <= start) return "";
    const totalDays = Math.max(1, Math.ceil((end - start) / DAY_MS));
    const day = Math.min(totalDays, Math.max(1, Math.floor((now - start) / DAY_MS) + 1));
    const percent = Math.max(0, Math.min(100, Math.round(((now - start) / (end - start)) * 100)));
    return `<div class="ae-progress-row"><span class="helper">Tiến độ: ngày ${day} trên ${totalDays} (theo giờ máy chủ)</span><div class="ae-progress" role="progressbar" aria-label="Tiến độ sự kiện" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div><span class="helper">${percent}%</span></div>`;
  }
  function serverClockLine() {
    return Number.isFinite(nowMs()) ? `<p class="helper" data-ae-clock>Giờ máy chủ lúc tải: ${escape(formatLocal(new Date(nowMs()).toISOString()))} (UTC+7). Trạng thái «đang diễn ra / sắp tới» tính theo giờ này; bấm Tải lại để cập nhật.</p>` : "";
  }

  // ---- Views.
  function renderList() {
    const p = perms();
    const list = events();
    const running = list.find(event => stateOf(event) === "running");
    const createButton = p.draft ? `<button type="button" class="button primary" data-ae-new ${active.busy ? "disabled" : ""}>Tạo sự kiện</button>` : "";
    const summary = running
      ? alertBox("ok", `Đang có 1 sự kiện: ${running.name} · còn ${durationText(parseTime(running.endsAt) - nowMs()) || "dưới 1 phút"}`, `Mọi tài khoản đang được dùng ${scopeSummary(running.personaSlugs)} đến ${formatLocal(running.endsAt)} (UTC+7). Hết giờ, quyền tự trở về gói của từng tài khoản.`, "data-ae-running-alert")
      : alertBox("info", "Không có sự kiện nào đang diễn ra.", "Mọi tài khoản đang dùng đúng gói của mình.", "data-ae-running-alert");
    const runningCard = running ? `<section class="code-card" aria-labelledby="ae-running-title" data-ae-running-card><h3 id="ae-running-title">Đang diễn ra · ${escape(running.name)} ${tag("running")}</h3>
      ${kv([["Phạm vi", `${scopeSummary(running.personaSlugs)}: ${scopeNames(running.personaSlugs)}`], ["Thời gian", `${formatRange(running.startsAt, running.endsAt)}, giờ Việt Nam (UTC+7)`], ["Nil trong sự kiện", nilLong(running.premiumBonusNil)], ["Lý do", running.note || "—"]])}
      ${progress(running)}<div class="ae-actions">${actionButtons(running, "running", "card")}<button type="button" class="button ghost" data-ae-action="view" data-ae-id="${escape(running.id)}">Xem chi tiết</button></div></section>` : "";
    const rules = `<section class="code-card" aria-labelledby="ae-rules-title"><h3 id="ae-rules-title">Quy tắc an toàn</h3><ul class="helper ae-list">
      <li>Chỉ Owner lên lịch hoặc kết thúc sớm; người khác chỉ tạo bản nháp.</li>
      <li>Bắt buộc có giờ kết thúc, tối đa ${maxDays()} ngày. Không có sự kiện «vô thời hạn».</li>
      <li>Không hai sự kiện nào chồng giờ lên nhau.</li>
      <li>Máy chủ tự tính theo giờ, không cần ai bấm hay app đang mở. Giờ lưu theo UTC, hiển thị UTC+7.</li>
      <li>Chỉ phủ những Người dẫn đã chọn. Không có lựa chọn «mở mọi thứ Premium».</li>
      <li>Không đọc được lịch sự kiện thì dùng gói thật; không ai bị khóa nội dung mà gói của họ đã cho.</li>
      <li>Mọi bước ghi nhật ký: ai, lúc nào, trước và sau, lý do.</li></ul></section>`;
    const settings = renderSettings();
    const rows = list.map(event => {
      const state = stateOf(event);
      return `<tr data-ae-row="${escape(event.id)}"><th scope="row">${escape(event.name)}</th><td>${escape(scopeSummary(event.personaSlugs))}${event.personaSlugs.length ? `<br><small class="muted">${escape(scopeNames(event.personaSlugs))}</small>` : ""}</td>
        <td>${escape(formatRange(event.startsAt, event.endsAt))}</td><td>${escape(nilText(event.premiumBonusNil))}</td><td>${tag(state)}</td><td><div class="ae-actions">${actionButtons(event, state, "list")}</div></td></tr>`;
    }).join("");
    const table = list.length
      ? `<table class="config-table ae-table"><caption class="visually-hidden">Tất cả sự kiện mở quyền</caption><thead><tr><th scope="col">Sự kiện</th><th scope="col">Phạm vi</th><th scope="col">Thời gian (UTC+7)</th><th scope="col">Nil trong sự kiện</th><th scope="col">Trạng thái</th><th scope="col"><span class="visually-hidden">Thao tác</span></th></tr></thead><tbody>${rows}</tbody></table>
        ${p.owner ? "" : '<p class="helper" data-ae-owner-only>Bạn tạo và sửa được bản nháp. Lên lịch, sửa sự kiện đã lên lịch, hủy lịch và kết thúc sớm chỉ Owner (quyền ai.manage).</p>'}`
      : `<div data-ae-empty><h4>Chưa có sự kiện nào</h4><p class="helper">Sự kiện mở tạm một số Người dẫn Premium cho mọi người dùng trong thời gian ngắn, hết giờ tự trở về gói thật. Chưa có sự kiện nào được tạo.</p>${p.draft ? `<div class="ae-actions"><button type="button" class="button primary" data-ae-new>Tạo sự kiện đầu tiên</button></div>` : '<p class="muted">Bạn chỉ có quyền xem.</p>'}</div>`;
    return `<div class="ae-top"><div class="ae-actions">${createButton}<button type="button" class="button ghost" data-ae-reload ${active.busy ? "disabled" : ""}>Tải lại</button></div></div>
      ${summary}<p class="helper" data-ae-rule><strong>${escape(RULE_LINE)}</strong></p>
      <p class="helper">Mỗi Người dẫn là Miễn phí hay Premium do ô «Gói truy cập» ở trang Người dẫn quyết định. <button type="button" class="button link" data-ae-go="#/content/personas">Mở trang Người dẫn</button></p>
      ${serverClockLine()}
      <div class="ae-grid">${runningCard}${rules}${settings}</div>
      <section class="code-card" aria-labelledby="ae-all-title"><h3 id="ae-all-title">Tất cả sự kiện</h3>${table}</section>`;
  }
  function renderSettings() {
    const days = maxDays();
    if (!can("ai.manage")) return `<section class="code-card" aria-labelledby="ae-settings-title"><h3 id="ae-settings-title">Độ dài tối đa</h3><p data-ae-max-days>Một sự kiện dài tối đa ${days} ngày.</p><p class="helper">Chỉ Owner (quyền ai.manage) đổi được con số này.</p></section>`;
    const s = active.settings;
    const daysOk = /^\d+$/.test(String(s.days).trim()) && Number(s.days) >= LIMITS.maxDaysMin && Number(s.days) <= LIMITS.maxDaysMax;
    const reasonOk = reasonValid(s.reason);
    return `<section class="code-card" aria-labelledby="ae-settings-title"><h3 id="ae-settings-title">Độ dài tối đa</h3><p data-ae-max-days>Hiện tại: tối đa ${days} ngày mỗi sự kiện. Sự kiện đã lên lịch giữ độ dài đã được kiểm lúc lên lịch.</p>
      <div class="config-field"><label for="ae-max-days">Số ngày tối đa (${LIMITS.maxDaysMin}–${LIMITS.maxDaysMax})</label><input class="input ae-number" id="ae-max-days" inputmode="numeric" data-ae-setting="days" value="${escape(s.days)}"></div>
      <div class="config-field"><label for="ae-max-days-reason">Lý do (bắt buộc, ${LIMITS.reasonMin}–${LIMITS.reasonMax} ký tự, lưu vào nhật ký)</label><textarea class="input" id="ae-max-days-reason" rows="2" maxlength="500" data-ae-setting="reason">${escape(s.reason)}</textarea></div>
      <div class="ae-actions"><button type="button" class="button" data-ae-save-max-days ${daysOk && reasonOk && Number(s.days) !== days && !active.busy ? "" : "disabled"}>Lưu độ dài tối đa</button></div></section>`;
  }
  function renderProblems(check) {
    const ctx = { ...context(), overlapText: overlapText(check.conflicts) };
    const save = check.save.length
      ? `<div class="warning-card" role="alert" data-ae-save-problems><p><strong>Còn ${check.save.length} lỗi, chưa lưu được:</strong></p><ul>${check.save.map(code => `<li data-ae-error="${escape(code)}">${escape(describeCode(code, ctx))}</li>`).join("")}</ul></div>`
      : '<p class="helper" role="status" data-ae-save-problems>Bản nháp hợp lệ theo cùng quy tắc máy chủ kiểm.</p>';
    if (check.upcoming) return save;
    const schedule = check.schedule.length
      ? `<div class="ae-stack" data-ae-schedule-problems>${check.schedule.map(code => alertBox("block", `Không thể lên lịch · ${blockTitle(code, ctx)}`, describeCode(code, ctx), `data-ae-block="${escape(code)}"`)).join("")}</div>`
      : `<div data-ae-schedule-problems>${alertBox("ok", "Đủ điều kiện lên lịch", "Theo giờ máy chủ lúc tải; máy chủ kiểm lại khi lên lịch.")}</div>`;
    return save + schedule;
  }
  function renderConsequence(check) {
    const payload = check.payload;
    const start = parseTime(payload.startsAt), end = parseTime(payload.endsAt);
    const length = Number.isFinite(start) && Number.isFinite(end) && end > start ? durationText(end - start) : "thời gian đã đặt";
    const n = payload.personaSlugs.length;
    const bonus = Number.isInteger(payload.premiumBonusNil) ? payload.premiumBonusNil : 0;
    return `<section class="code-card" aria-labelledby="ae-consequence-title" data-ae-consequence><h3 id="ae-consequence-title">Người dùng sẽ thấy</h3><ul class="helper ae-list">
      <li>Tài khoản Miễn phí: ${n ? `${n} Người dẫn được chọn` : "các Người dẫn được chọn"} bỏ nhãn «Premium» và trò chuyện được trong ${escape(length)} bằng ví Nil Miễn phí của mình, kèm dòng báo ngày kết thúc.</li>
      <li>Tài khoản Premium: ${bonus > 0 ? `được cộng thêm ${bonus} Nil mỗi ngày làm mới, không cộng dồn` : "không đổi gì, không thưởng Nil"}.</li>
      <li>Hết giờ: lượt trả lời đang chạy vẫn xong, từ lượt sau không gửi tiếp. Cuộc trò chuyện cũ vẫn đọc lại được, bản nháp đang gõ được giữ.</li>
      <li>Không có lời mời mua tự bật sau khi hết giờ.</li>
      <li>Khung an toàn và số 115 luôn hoạt động, bất kể hạng tài khoản hay sự kiện.</li></ul>
      <p class="helper" data-ae-not-built>Chưa làm xong: ví Nil chưa đọc số Nil thưởng (chỉ được lưu), và màn trong app cho sự kiện chưa dựng.</p></section>`;
  }
  function renderScope(values) {
    if (active.personaStatus !== "ok") return `<p class="warning-card" role="status" data-ae-personas-error>Chưa tải được danh sách Người dẫn. Bấm Tải lại. Các Người dẫn đã chọn: ${escape(values.slugs.join(", ") || "chưa có")}.</p>`;
    const eligible = personaList().filter(item => ELIGIBLE_TIERS.includes(item.tier) && item.status !== "archived");
    const extra = values.slugs.filter(slug => !eligible.some(item => item.slug === slug));
    const row = (slug, title, sub, checked, invalid) => `<label class="ae-check${invalid ? " invalid" : ""}"><input type="checkbox" data-ae-slug="${escape(slug)}" ${checked ? "checked" : ""}><span><strong>${escape(title)}</strong><br><small class="helper">${escape(sub)}</small></span></label>`;
    const rows = eligible.map(item => row(item.slug, item.name, `${item.slug} · đang ${item.tier === "premium-preview" ? "«Xem thử»" : "Premium"}`, values.slugs.includes(item.slug), false)).join("")
      + extra.map(slug => row(slug, personaName(slug), `${slug} · không còn là Premium hay «Xem thử»: bỏ chọn`, true, true)).join("");
    return `<fieldset class="ae-scope"><legend>Phạm vi: Người dẫn được mở</legend><p class="helper">Chọn theo từng Người dẫn. Chỉ liệt kê Người dẫn đang ở hạng Premium hoặc «Xem thử»; Người dẫn Miễn phí không cần sự kiện.</p>
      ${eligible.length ? rows : '<p class="muted" data-ae-no-eligible>Chưa có Người dẫn nào ở hạng Premium hoặc «Xem thử».</p>'}</fieldset>`;
  }
  function renderForm() {
    const p = perms();
    const values = form.values;
    const existing = values.id ? findEvent(values.id) : null;
    const existingState = existing ? stateOf(existing) : "draft";
    const upcoming = existing?.status === "scheduled";
    const editable = upcoming ? p.owner && existingState === "upcoming" : p.draft;
    const check = checkValues(values);
    const disabled = editable ? "" : "disabled";
    const title = values.id ? `Sửa «${existing?.name || values.name}»` : "Tạo sự kiện mở quyền";
    const scheduleReason = !p.owner ? "Cần Owner duyệt: chỉ Owner lên lịch. Bấm Lưu bản nháp để gửi Owner xem." : !values.id ? "Lưu bản nháp trước, rồi mới lên lịch." : form.dirty ? "Còn thay đổi chưa lưu. Lưu bản nháp trước khi lên lịch." : "";
    const buttons = editable ? `<button type="button" class="button" data-ae-save ${active.busy || check.save.length ? "disabled" : ""}>${upcoming ? "Lưu thay đổi" : "Lưu bản nháp"}</button>
        ${upcoming ? "" : `<button type="button" class="button primary" data-ae-action="schedule" data-ae-id="${escape(values.id || "")}" ${p.owner && values.id && !form.dirty && !check.schedule.length && !active.busy ? "" : "disabled"} aria-describedby="ae-schedule-why">Lên lịch…${p.owner ? "" : " · chỉ Owner"}</button>`}
        ${values.id && !upcoming ? `<button type="button" class="button ghost" data-ae-action="delete" data-ae-id="${escape(values.id)}" ${active.busy ? "disabled" : ""}>Xóa nháp…</button>` : ""}` : "";
    return `<div class="ae-top"><h3 class="ae-title">${escape(title)} ${existing ? tag(existingState) : ""}</h3><div class="ae-actions"><button type="button" class="button ghost" data-ae-back>Quay lại danh sách</button></div></div>
      ${editable ? "" : alertBox("info", upcoming ? "Chỉ xem" : "Chỉ xem", upcoming ? "Sự kiện đã lên lịch chỉ Owner (quyền ai.manage) sửa, và chỉ trước giờ bắt đầu." : "Lưu nháp cần ai.manage, hoặc ai.read + content.draft.")}
      ${upcoming && editable ? alertBox("warn", "Đang sửa sự kiện đã lên lịch", "Thay đổi có hiệu lực ngay khi lưu và vẫn phải qua mọi quy tắc lên lịch.") : ""}
      <form class="ae-form" data-ae-form novalidate>
      <section class="code-card" aria-labelledby="ae-info-title"><h3 id="ae-info-title">Thông tin</h3>
        <div class="config-field"><label for="ae-name">Tên sự kiện (chỉ Admin thấy, ${LIMITS.nameMin}–${LIMITS.nameMax} ký tự)</label><input class="input" id="ae-name" maxlength="${LIMITS.nameMax}" data-ae-field="name" value="${escape(values.name)}" ${disabled}></div>
        ${renderScope(values)}
        <div class="config-field"><label for="ae-start">Bắt đầu (giờ Việt Nam, UTC+7)</label><input class="input" type="datetime-local" id="ae-start" data-ae-field="start" value="${escape(values.start)}" ${disabled}></div>
        <div class="config-field"><label for="ae-end">Kết thúc (giờ Việt Nam, UTC+7)</label><input class="input" type="datetime-local" id="ae-end" data-ae-field="end" value="${escape(values.end)}" ${disabled} aria-describedby="ae-duration"><small class="helper" id="ae-duration" data-ae-duration>${escape(durationLine(check.payload))}</small></div>
      </section>
      <section class="code-card" aria-labelledby="ae-nil-title"><h3 id="ae-nil-title">Nil trong sự kiện</h3>
        <p class="helper">Tài khoản Miễn phí: trò chuyện với Người dẫn trong phạm vi trừ thẳng vào ví Nil Miễn phí được cộng mỗi chu kỳ, như mọi lượt khác. Khác một điểm: Nil này dùng được cả với Người dẫn Premium trong phạm vi. Hết Nil thì vào chế độ Nhẹ như thường.</p>
        <div class="config-field"><label for="ae-bonus">Nil thưởng cho tài khoản Premium mỗi ngày (Nil)</label><input class="input ae-number" id="ae-bonus" inputmode="numeric" data-ae-field="bonus" value="${escape(values.bonus)}" ${disabled} aria-describedby="ae-bonus-help"><small class="helper" id="ae-bonus-help">Cộng vào lúc làm mới dữ liệu hằng ngày, chỉ trong thời gian sự kiện; không cộng dồn. Nhập 0 nếu không thưởng. Tối đa ${LIMITS.bonusMax}.</small></div>
      </section>
      <section class="code-card" aria-labelledby="ae-note-title"><h3 id="ae-note-title">Lý do</h3>
        <div class="config-field"><label for="ae-note">Lý do (lưu vào nhật ký, tối đa ${LIMITS.noteMax} ký tự)</label><textarea class="input" id="ae-note" rows="2" maxlength="${LIMITS.noteMax}" data-ae-field="note" ${disabled}>${escape(values.note)}</textarea></div>
      </section>
      ${renderConsequence(check)}
      <section class="code-card" aria-label="Lưu và lên lịch"><div data-ae-problems>${renderProblems(check)}</div>
        <p class="helper" data-ae-dirty ${form.dirty ? "" : "hidden"}>Còn thay đổi chưa lưu.</p>
        <div class="ae-actions">${buttons}</div>
        ${upcoming ? "" : `<p class="helper" id="ae-schedule-why" data-ae-schedule-why>${escape(scheduleReason)}</p>`}
        <p class="helper" role="status" aria-live="polite" data-ae-message>${escape(active.message || "")}</p></section></form>`;
  }
  function durationLine(payload) {
    const start = parseTime(payload.startsAt), end = parseTime(payload.endsAt);
    const length = Number.isFinite(start) && Number.isFinite(end) && end > start ? `${durationText(end - start)}. ` : "";
    return `${length}Tối đa ${maxDays()} ngày; không có giờ kết thúc thì không lên lịch được.`;
  }
  function renderDetail() {
    const event = findEvent(form.detailId);
    if (!event) return `<div class="ae-top"><div class="ae-actions"><button type="button" class="button ghost" data-ae-back>Quay lại danh sách</button></div></div>${alertBox("warn", "Không tìm thấy sự kiện này", "Có thể vừa bị xóa. Bấm Tải lại.")}`;
    const state = stateOf(event);
    let banner = "";
    if (state === "running") banner = alertBox("ok", `Đang diễn ra · còn ${durationText(parseTime(event.endsAt) - nowMs()) || "dưới 1 phút"}`, `Mọi tài khoản đang được dùng ${scopeSummary(event.personaSlugs)} đến ${formatLocal(event.endsAt)} (UTC+7).`);
    else if (state === "upcoming") banner = alertBox("info", `Đã lên lịch · bắt đầu ${formatLocal(event.startsAt)} (UTC+7)`, "Có thể hủy lịch trước giờ bắt đầu. Sau khi đã bắt đầu, chỉ có «Kết thúc sớm».");
    else if (state === "finished") banner = alertBox("ok", `Đã kết thúc · ${formatLocal(event.endsAt)}`, "Đúng giờ đã đặt. Quyền của mọi tài khoản đã trở về gói thật.");
    else if (state === "ended_early") banner = alertBox("ok", `Đã kết thúc sớm · ${formatLocal(event.endedAt || event.endsAt)}`, `Giờ đặt ban đầu ${formatLocal(event.originalEndsAt) || "—"}. Quyền của mọi tài khoản đã trở về gói thật. Lý do: ${event.endReason || "—"}`);
    else if (state === "cancelled") banner = alertBox("info", `Đã hủy lịch · ${formatLocal(event.endedAt) || "—"}`, `Sự kiện chưa từng chạy. Lý do: ${event.endReason || "—"}`);
    else banner = alertBox("info", "Bản nháp", "Người dùng chưa thấy gì. Chỉ Owner lên lịch.");
    return `<div class="ae-top"><h3 class="ae-title">${escape(event.name)} ${tag(state)}</h3><div class="ae-actions"><button type="button" class="button ghost" data-ae-back>Quay lại danh sách</button></div></div>
      ${banner}
      <section class="code-card" aria-label="Chi tiết sự kiện" data-ae-detail="${escape(event.id)}">
      ${kv([["Phạm vi", event.personaSlugs.length ? `${scopeSummary(event.personaSlugs)}: ${scopeNames(event.personaSlugs)}` : "Chưa chọn Người dẫn"], ["Thời gian", `${formatRange(event.startsAt, event.endsAt)}, giờ Việt Nam (UTC+7)`], ["Nil trong sự kiện", nilLong(event.premiumBonusNil)], ["Lý do", event.note || "—"], ["Lên lịch lúc", formatLocal(event.scheduledAt) || "—"]])}
      ${state === "running" ? progress(event) : ""}
      ${state === "finished" || state === "ended_early" ? '<p class="helper" data-ae-no-results>Kết quả (số tài khoản đã thử, chi phí AI, mua gói sau sự kiện) chưa đo được: chưa có nguồn số liệu cho sự kiện.</p>' : ""}
      <div class="ae-actions">${actionButtons(event, state, "detail")}</div></section>
      <p class="helper" role="status" aria-live="polite" data-ae-message>${escape(active.message || "")}</p>`;
  }
  function reasonValid(text) { const length = charLength(String(text ?? "").trim()); return length >= LIMITS.reasonMin && length <= LIMITS.reasonMax; }
  function dialogBlockers(dialog) {
    const event = findEvent(dialog.id);
    if (!event) return ["missing"];
    const state = stateOf(event);
    if (dialog.type === "schedule") {
      if (state !== "draft") return ["state"];
      const payload = { id: event.id, name: event.name, startsAt: event.startsAt, endsAt: event.endsAt, personaSlugs: event.personaSlugs, premiumBonusNil: event.premiumBonusNil };
      return [...new Set([...validate(payload, { maxDays: maxDays(), strict: true, knownSlugs: knownSlugs() }), ...scopeProblems(event.personaSlugs, personaList()), ...timeProblems(payload, nowMs()),
        ...(overlaps(payload, events()).length ? ["overlap"] : []), ...(active.personaStatus === "ok" ? [] : ["personas_unavailable"]), ...(form.dirty && form.values?.id === event.id ? ["unsaved"] : [])])];
    }
    if (dialog.type === "endEarly") return state === "running" ? [] : ["state"];
    if (dialog.type === "cancel") return state === "upcoming" ? [] : ["state"];
    if (dialog.type === "delete") return state === "draft" ? [] : ["state"];
    return ["state"];
  }
  const needsReason = type => type !== "delete";
  function confirmReady(dialog) { return !dialogBlockers(dialog).length && (!needsReason(dialog.type) || reasonValid(dialog.reason)) && !active.busy; }
  function renderDialog() {
    const dialog = active.dialog;
    if (!dialog) return "";
    const event = findEvent(dialog.id);
    if (!event) return "";
    const state = stateOf(event);
    const blockers = dialogBlockers(dialog);
    const ctx = { ...context(), overlapText: overlapText(overlaps(event, events())) };
    const start = parseTime(event.startsAt), end = parseTime(event.endsAt);
    const length = Number.isFinite(start) && Number.isFinite(end) && end > start ? durationText(end - start) : "";
    let eyebrow, title, body, reasonLabel = "", confirm;
    if (dialog.type === "schedule") {
      eyebrow = "Xác nhận lên lịch"; title = `Lên lịch «${event.name}»?`; confirm = "Lên lịch";
      const startsNow = Number.isFinite(start) && Number.isFinite(nowMs()) && start <= nowMs() && !blockers.includes("start_in_past");
      body = kv([["Phạm vi", `${event.personaSlugs.length} Người dẫn: ${scopeNames(event.personaSlugs)}`], ["Thời gian", `${formatRange(event.startsAt, event.endsAt)} (UTC+7)${length ? `, ${length}` : ""}`], ["Ai được hưởng", "Mọi tài khoản đã đăng nhập; tài khoản Premium không đổi gì về quyền"], ["Nil trong sự kiện", nilLong(event.premiumBonusNil)]])
        + (startsNow ? alertBox("warn", "Bắt đầu ngay", `Giờ bắt đầu ${formatLocal(event.startsAt)} đã tới. Sự kiện có hiệu lực ngay khi lên lịch.`) : "")
        + '<p class="helper">Có thể hủy lịch trước giờ bắt đầu. Sau khi đã bắt đầu, chỉ có «Kết thúc sớm». Mọi bước được ghi nhật ký.</p>';
      reasonLabel = `Câu xác nhận của Owner (bắt buộc, ${LIMITS.reasonMin}–${LIMITS.reasonMax} ký tự, lưu vào nhật ký)`;
    } else if (dialog.type === "endEarly") {
      eyebrow = "Kết thúc sớm"; title = `Kết thúc sớm «${event.name}»?`; confirm = "Kết thúc sự kiện";
      body = alertBox("info", "Chỉ dùng khi có sự cố", "Ví dụ lỗi hệ thống, nội dung sai hoặc chi phí tăng bất thường. Người dùng sẽ thấy thông báo đợt mở này khép lại sớm hơn thời điểm đã báo. Nếu chỉ vì lý do kinh doanh, hãy đặt đúng ngày kết thúc ngay từ lúc lên lịch.", "data-ae-early-hint")
        + `<ul class="ae-list"><li>Có hiệu lực ngay khi bấm (giờ máy chủ). Giờ kết thúc đã đặt: ${escape(formatLocal(event.endsAt))} (UTC+7).</li>
        <li>Lượt trả lời đang chạy vẫn xong; từ lượt sau, tài khoản Miễn phí không trò chuyện được với ${event.personaSlugs.length} Người dẫn này.</li>
        <li>Cuộc trò chuyện đã có vẫn đọc lại được, bản nháp đang gõ được giữ; chỉ không gửi tiếp được.</li>
        <li>Kết thúc sớm không nói lý do với khách. Nil thưởng cho Premium thôi cộng từ lần làm mới kế tiếp.</li>
        <li>Tài khoản Premium không đổi gì về quyền.</li>
        <li>Không hoàn tác: muốn mở lại phải tạo sự kiện mới (nút «Nhân bản»).</li></ul>`;
      reasonLabel = `Lý do (bắt buộc, ${LIMITS.reasonMin}–${LIMITS.reasonMax} ký tự, khách không thấy)`;
    } else if (dialog.type === "cancel") {
      eyebrow = "Hủy lịch"; title = `Hủy lịch «${event.name}»?`; confirm = "Hủy lịch sự kiện";
      body = `<ul class="ae-list"><li>Sự kiện chưa bắt đầu (bắt đầu ${escape(formatLocal(event.startsAt))}, UTC+7). Hủy xong, không ai được mở thêm gì; quyền của mọi tài khoản vẫn theo gói thật.</li>
        <li>Sự kiện được giữ trong danh sách với trạng thái «Đã hủy». Không hoàn tác: muốn làm lại, dùng «Nhân bản».</li></ul>`;
      reasonLabel = `Lý do (bắt buộc, ${LIMITS.reasonMin}–${LIMITS.reasonMax} ký tự)`;
    } else {
      eyebrow = "Xóa bản nháp"; title = `Xóa bản nháp «${event.name}»?`; confirm = "Xóa bản nháp";
      body = '<p>Bản nháp bị xóa hẳn, không khôi phục được. Bản nháp chưa từng chạy nên không quyền nào của người dùng bị đổi. Việc xóa được ghi nhật ký.</p>';
    }
    const blockList = blockers.length ? `<div class="ae-stack" data-ae-dialog-blockers>${blockers.map(code => code === "state" || code === "missing"
      ? alertBox("block", "Không làm được nữa", `Sự kiện đang ở trạng thái «${STATE_LABEL[state] || state}». Đóng hộp này và bấm Tải lại.`)
      : alertBox("block", `Không thể ${dialog.type === "schedule" ? "lên lịch" : "tiếp tục"} · ${blockTitle(code, ctx)}`, describeCode(code, ctx), `data-ae-block="${escape(code)}"`)).join("")}</div>` : "";
    const reasonField = needsReason(dialog.type) ? `<div class="config-field"><label for="ae-reason">${escape(reasonLabel)}</label><textarea class="input" id="ae-reason" rows="3" maxlength="${LIMITS.reasonMax}">${escape(dialog.reason)}</textarea></div>` : "";
    return `<div class="modal-backdrop ai-feature-dialog-backdrop"><section class="modal ae-dialog" id="ae-dialog" role="dialog" aria-modal="true" aria-labelledby="ae-dialog-title" aria-describedby="ae-dialog-body" tabindex="-1" data-ae-dialog="${dialog.type}">
      <div class="modal-header"><div><p class="eyebrow">${escape(eyebrow)}</p><h2 id="ae-dialog-title">${escape(title)}</h2></div></div>
      <div class="ae-dialog-body" id="ae-dialog-body"><p class="pill">Đang ghi vào: ${escape(environmentLabel())}</p>${body}${blockList}${reasonField}
      <p class="helper" role="status" aria-live="polite" data-ae-dialog-message>${escape(dialog.message || "")}</p></div>
      <div class="modal-actions"><button type="button" class="button ghost" data-ae-dialog-cancel>Quay lại</button><button type="button" class="button primary" data-ae-confirm ${confirmReady(dialog) ? "" : "disabled"}>${escape(confirm)}</button></div>
    </section></div>`;
  }
  function render() {
    if (!active) return;
    const { container } = active;
    if (invalidated || !can("ai.read")) {
      container.innerHTML = `<div class="warning-card" role="status">${invalidated ? "Máy chủ đã thay đổi. Tải lại trang." : "Cần quyền xem AI (ai.read)."}</div>`;
      return;
    }
    const heading = `<div class="detail-heading"><div><p class="eyebrow">Miễn phí và Premium</p><h2 id="access-events-title">Sự kiện mở quyền</h2></div><span class="pill" role="status" aria-live="polite">${escape(active.statusText)}</span></div>`;
    let body;
    if (active.status === "idle" || active.status === "loading") body = '<section class="code-card" aria-busy="true" data-ae-loading><h3>Đang tải sự kiện…</h3></section>';
    else if (active.status === "missing") body = `${alertBox("warn", "Máy chủ chưa có lịch sự kiện", `Migration ${MIGRATION} chưa áp, hoặc Admin chưa được nối hàm sự kiện. Chưa tạo hay lên lịch được sự kiện nào; mọi tài khoản dùng gói thật.`, "data-ae-missing")}<div class="ae-actions"><button type="button" class="button ghost" data-ae-reload>Kiểm tra lại</button></div>`;
    else if (active.status === "error") body = `${alertBox("block", "Chưa tải được danh sách sự kiện", `${active.loadError || "Kết nối máy chủ lỗi."} Không có gì bị đổi, nên đừng hiểu là chưa có sự kiện nào.`, "data-ae-load-error")}<div class="ae-actions"><button type="button" class="button ghost" data-ae-reload>Thử lại</button></div>`;
    else if (form.view === "form" && form.values) body = renderForm();
    else if (form.view === "detail") body = renderDetail();
    else body = `${renderList()}<p class="helper" role="status" aria-live="polite" data-ae-message>${escape(active.message || "")}</p>`;
    container.innerHTML = `<div class="ae-page">${heading}${body}</div>${active.status === "ok" ? renderDialog() : ""}`;
    if (active.dialog && !active.dialog.focused) {
      (container.querySelector("#ae-reason") || container.querySelector("#ae-dialog"))?.focus();
      active.dialog.focused = true;
    } else if (active.focus) {
      container.querySelector(active.focus)?.focus();
      active.focus = null;
    }
  }
  // Light refresh while typing: problems, duration, consequences and buttons only, so the field keeps focus.
  function refreshLive() {
    if (!active || form.view !== "form" || !form.values) return;
    const check = checkValues(form.values);
    const root = active.container;
    const problems = root.querySelector("[data-ae-problems]");
    if (problems) problems.innerHTML = renderProblems(check);
    const duration = root.querySelector("[data-ae-duration]");
    if (duration) duration.textContent = durationLine(check.payload);
    const consequence = root.querySelector("[data-ae-consequence]");
    if (consequence) consequence.outerHTML = renderConsequence(check);
    root.querySelector("[data-ae-dirty]")?.removeAttribute("hidden");
    const save = root.querySelector("[data-ae-save]");
    if (save) save.disabled = active.busy || check.save.length > 0;
    const schedule = root.querySelector('[data-ae-form] [data-ae-action="schedule"]');
    if (schedule) schedule.disabled = true;
    const why = root.querySelector("[data-ae-schedule-why]");
    if (why && perms().owner) why.textContent = form.values.id ? "Còn thay đổi chưa lưu. Lưu bản nháp trước khi lên lịch." : "Lưu bản nháp trước, rồi mới lên lịch.";
  }

  // ---- Server.
  async function loadPersonas() {
    if (active.personaStatus === "ok") return;
    try {
      const response = await fetch("./generated/content-seed.json", { cache: "no-store" });
      if (!response.ok) throw Error("seed_unavailable");
      const seed = await response.json();
      active.personas = (Array.isArray(seed?.personas) ? seed.personas : [])
        .filter(item => isObject(item) && typeof item.slug === "string" && SLUG.test(item.slug))
        .map(item => ({ slug: item.slug, tier: typeof item.accessTier === "string" ? item.accessTier : "free", status: String(item.status || ""), name: isObject(item.name) ? item.name.vi || item.name.en || item.slug : String(item.name || item.slug) }));
      active.personaStatus = "ok";
    } catch {
      active.personas = []; active.personaStatus = "error";
    }
  }
  async function load() {
    if (!active || active.busy) return false;
    const snapshot = scope(), version = ++epoch;
    if (invalidated || !snapshot.account || typeof window.NilazaAdminRpc !== "function") { active.statusText = "Chưa xác minh được phiên đăng nhập"; render(); return false; }
    active.busy = true; active.statusText = "Đang tải…"; if (active.status !== "ok") active.status = "loading"; render();
    if (!await window.NilazaRequireCapability?.("ai.read") || !current(snapshot, version)) { if (active && version === epoch) { active.busy = false; active.statusText = "Cần quyền ai.read"; render(); } return false; }
    const personas = loadPersonas();
    let ok = false;
    try {
      const result = await rpc("get_access_events", {});
      await personas;
      if (!current(snapshot, version)) return false;
      active.data = cleanList(result);
      if (!can("ai.manage") || !active.settings.touched) active.settings = { days: String(active.data.maxDays), reason: "", touched: false };
      active.status = "ok"; active.statusText = "Đã tải"; active.loadError = ""; ok = true;
    } catch (error) {
      await personas;
      if (!current(snapshot, version)) return false;
      // An RPC the Admin transport does not allow yet is reported like a missing function: nothing can be read or written.
      const notWired = error?.message === "Untrusted admin RPC";
      active.status = error?.missingFunction || notWired ? "missing" : "error";
      active.statusText = active.status === "missing" ? "Chưa có trên máy chủ" : "Tải chưa được";
      active.loadError = active.status === "error" ? errorMessage(error, "load") : "";
    } finally { if (current(snapshot, version)) { active.busy = false; render(); } }
    return ok;
  }
  async function saveEvent() {
    if (!active || active.busy || active.status !== "ok" || form.view !== "form" || !form.values) return;
    const check = checkValues(form.values);
    const p = perms();
    if (check.upcoming ? !p.owner : !p.draft) return;
    if (check.save.length) { active.message = "Còn lỗi; sửa các mục báo đỏ rồi lưu lại."; render(); return; }
    const sent = JSON.stringify(form.values);
    const snapshot = scope(), version = ++epoch;
    active.busy = true; active.message = "Đang lưu…"; render();
    try {
      if (!await requireRule(check.upcoming ? "ai.manage" : DRAFT_RULE) || !current(snapshot, version)) return;
      const result = await rpc("save_access_event", { event_input: check.payload });
      if (!current(snapshot, version)) return;
      const saved = upsertEvent(result);
      if (JSON.stringify(form.values) === sent) { form.values = valuesFromEvent(saved); form.dirty = false; reportUnsaved(); }
      else form.values.id = saved.id;
      active.message = check.upcoming ? `Đã lưu thay đổi của «${saved.name}». Sự kiện vẫn trong lịch: ${formatRange(saved.startsAt, saved.endsAt)} (UTC+7).` : `Đã lưu bản nháp «${saved.name}». Người dùng chưa thấy gì thay đổi.`;
    } catch (error) {
      if (!current(snapshot, version)) return;
      active.message = errorMessage(error, "save", { ...context(), upcoming: check.upcoming });
    } finally { if (current(snapshot, version)) { active.busy = false; render(); } }
  }
  async function saveMaxDays() {
    if (!active || active.busy || active.status !== "ok" || !can("ai.manage")) return;
    const days = Number(String(active.settings.days).trim()), reason = String(active.settings.reason).trim();
    if (!Number.isInteger(days) || days < LIMITS.maxDaysMin || days > LIMITS.maxDaysMax || !reasonValid(reason)) { active.message = describeCode("max_days_or_reason"); render(); return; }
    const snapshot = scope(), version = ++epoch;
    active.busy = true; active.message = "Đang lưu độ dài tối đa…"; render();
    try {
      if (!await window.NilazaRequireCapability?.("ai.manage") || !current(snapshot, version)) return;
      const result = await rpc("set_access_event_max_days", { days_input: days, reason_input: reason });
      if (!current(snapshot, version)) return;
      if (!isObject(result) || result.maxDays !== days) throw Error("invalid_acknowledgement");
      active.data.maxDays = days;
      active.settings = { days: String(days), reason: "", touched: false };
      active.message = `Đã đổi độ dài tối đa thành ${days} ngày. Sự kiện đã lên lịch giữ nguyên.`;
    } catch (error) {
      if (!current(snapshot, version)) return;
      active.message = errorMessage(error, "maxDays", context());
    } finally { if (current(snapshot, version)) { active.busy = false; render(); } }
  }
  const DIALOG_ACTIONS = Object.freeze({ schedule: "schedule", endEarly: "endEarly", cancel: "cancel", delete: "delete" });
  async function openDialog(type, id, trigger) {
    if (!active || active.busy || active.status !== "ok" || !DIALOG_ACTIONS[type]) return;
    const p = perms();
    if (type === "delete" ? !p.draft : !p.owner) return;
    // Fresh list and server clock first, so the sheet states the real time and state.
    if (!form.dirty || type !== "schedule") { if (!await load() || !active) return; }
    const event = findEvent(id);
    if (!event) { active.message = MESSAGE_TEXT.access_event_not_found; render(); return; }
    active.dialog = { type, id, reason: "", message: "", focused: false, returnTo: trigger };
    render();
  }
  function closeDialog() {
    if (!active?.dialog) return;
    const { type, id, returnTo } = active.dialog;
    active.dialog = null;
    render();
    const target = (returnTo && [...active.container.querySelectorAll(`[data-ae-action="${type}"]`)].find(item => item.dataset.aeId === id)) || active.container.querySelector("[data-ae-back], [data-ae-reload]");
    target?.focus();
  }
  async function confirmDialog() {
    if (!active?.dialog || active.busy) return;
    const dialog = active.dialog;
    if (!confirmReady(dialog)) { render(); return; }
    const event = findEvent(dialog.id), reason = String(dialog.reason).trim();
    const snapshot = scope(), version = ++epoch;
    active.busy = true; dialog.message = "Đang gửi…"; render();
    try {
      if (!await requireRule(dialog.type === "delete" ? DRAFT_RULE : "ai.manage") || !current(snapshot, version)) return;
      let result;
      if (dialog.type === "schedule") result = await rpc("schedule_access_event", { event_id_input: event.id, note_input: reason });
      else if (dialog.type === "endEarly") result = await rpc("end_access_event_early", { event_id_input: event.id, reason_input: reason });
      else if (dialog.type === "cancel") result = await rpc("cancel_access_event", { event_id_input: event.id, reason_input: reason });
      else result = await rpc("delete_access_event_draft", { event_id_input: event.id });
      if (!current(snapshot, version)) return;
      if (dialog.type === "delete") {
        if (!isObject(result) || result.deleted !== true) throw Error("invalid_acknowledgement");
        active.data.events = events().filter(item => item.id !== event.id);
        if (form.values?.id === event.id) { form.values = null; form.dirty = false; reportUnsaved(); }
        form.view = "list"; form.detailId = null;
        active.message = `Đã xóa bản nháp «${event.name}».`;
      } else {
        const saved = upsertEvent(result);
        if (form.values?.id === saved.id && !form.dirty) form.values = null;
        form.view = "detail"; form.detailId = saved.id;
        active.message = dialog.type === "schedule" ? `Đã lên lịch «${saved.name}»: ${formatRange(saved.startsAt, saved.endsAt)} (UTC+7). Có thể hủy lịch trước giờ bắt đầu.`
          : dialog.type === "endEarly" ? `Đã kết thúc sớm «${saved.name}» lúc ${formatLocal(saved.endsAt)} (UTC+7). Từ lượt trò chuyện sau, quyền của mọi tài khoản trở về gói thật.`
            : `Đã hủy lịch «${saved.name}». Không ai bị ảnh hưởng.`;
      }
      active.dialog = null;
      active.focus = "[data-ae-back], [data-ae-reload]";
    } catch (error) {
      if (!current(snapshot, version)) return;
      dialog.message = errorMessage(error, DIALOG_ACTIONS[dialog.type], { ...context(), overlapText: overlapText(overlaps(event, events())) });
      dialog.focused = true;
    } finally { if (current(snapshot, version)) { active.busy = false; render(); if (active.dialog) active.container.querySelector("[data-ae-dialog-message]")?.focus?.(); } }
  }

  // ---- Navigation inside the tab.
  function leaveForm() {
    if (form.dirty && window.confirm?.("Bỏ các thay đổi chưa lưu của sự kiện này?") === false) return false;
    form.values = null; form.dirty = false; reportUnsaved();
    return true;
  }
  function openForm(values) {
    if (form.view === "form" && form.values && !leaveForm()) return;
    form.values = values; form.dirty = false; form.view = "form"; form.detailId = null; reportUnsaved();
    active.message = ""; active.focus = "#ae-name"; render();
  }
  function showList() { form.view = "list"; form.detailId = null; active.message = ""; active.focus = "[data-ae-new], [data-ae-reload]"; render(); }
  function onClick(event) {
    const target = event.target;
    if (target.closest("[data-ae-dialog-cancel]")) { closeDialog(); return; }
    if (target.closest("[data-ae-confirm]")) { void confirmDialog(); return; }
    if (active.dialog) return;
    const go = target.closest("[data-ae-go]");
    if (go) {
      if (form.dirty && window.confirm?.("Bỏ các thay đổi chưa lưu của sự kiện này?") === false) return;
      if (window.parent !== window) window.parent.location.hash = go.dataset.aeGo;
      else window.location.href = `./index.html${go.dataset.aeGo}`;
      return;
    }
    if (target.closest("[data-ae-reload]")) {
      if (form.view === "form" && form.dirty && window.confirm?.("Tải lại danh sách? Thay đổi chưa lưu trong biểu mẫu được giữ.") === false) return;
      active.message = ""; void load(); return;
    }
    if (target.closest("[data-ae-new]")) { if (perms().draft) openForm(emptyValues()); return; }
    if (target.closest("[data-ae-back]")) { if (form.view !== "form" || leaveForm()) showList(); return; }
    if (target.closest("[data-ae-save]")) { void saveEvent(); return; }
    if (target.closest("[data-ae-save-max-days]")) { void saveMaxDays(); return; }
    const button = target.closest("[data-ae-action]");
    if (!button || button.disabled) return;
    const action = button.dataset.aeAction, id = button.dataset.aeId;
    const item = findEvent(id);
    if (!item) return;
    const allowed = actionsFor(item, perms(), stateOf(item)).find(entry => entry.id === action)?.allowed;
    if (!allowed) return;
    if (action === "view") { if (form.view === "form" && !leaveForm()) return; form.view = "detail"; form.detailId = id; active.message = ""; active.focus = "[data-ae-back]"; render(); return; }
    if (action === "edit") { openForm(valuesFromEvent(item)); return; }
    if (action === "duplicate") { openForm(valuesFromEvent(item, true)); return; }
    void openDialog(action, id, true);
  }
  function onInput(event) {
    const target = event.target;
    if (target.id === "ae-reason" && active.dialog) {
      active.dialog.reason = target.value;
      const confirm = active.container.querySelector("[data-ae-confirm]");
      if (confirm) confirm.disabled = !confirmReady(active.dialog);
      return;
    }
    const setting = target.dataset.aeSetting;
    if (setting && can("ai.manage")) {
      active.settings[setting] = target.value; active.settings.touched = true;
      const days = Number(String(active.settings.days).trim());
      const button = active.container.querySelector("[data-ae-save-max-days]");
      if (button) button.disabled = active.busy || !/^\d+$/.test(String(active.settings.days).trim()) || days < LIMITS.maxDaysMin || days > LIMITS.maxDaysMax || days === maxDays() || !reasonValid(active.settings.reason);
      return;
    }
    const field = target.dataset.aeField;
    if (field && form.view === "form" && form.values && !active.busy) {
      form.values[field] = target.value;
      form.dirty = true; reportUnsaved(); refreshLive();
    }
  }
  function onChange(event) {
    const target = event.target;
    const slug = target.dataset.aeSlug;
    if (slug && form.view === "form" && form.values && !active.busy && !target.disabled) {
      const slugs = form.values.slugs.filter(item => item !== slug);
      if (target.checked) slugs.push(slug);
      form.values.slugs = slugs;
      form.dirty = true; reportUnsaved();
      // A guide that is no longer eligible disappears once unchecked; anything else keeps focus in place.
      if (!target.checked && target.closest(".ae-check.invalid")) { active.focus = "#ae-name"; render(); } else refreshLive();
      return;
    }
    if (target.dataset.aeField && form.view === "form") onInput(event);
  }
  // Focus stays inside an open confirm sheet; Escape closes it.
  function onKeydown(event) {
    if (!active?.dialog) return;
    if (event.key === "Escape") { event.preventDefault(); closeDialog(); return; }
    if (event.key !== "Tab") return;
    const dialog = active.container.querySelector("#ae-dialog");
    const focusable = dialog ? [...dialog.querySelectorAll("button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [href]")] : [];
    if (!focusable.length) { event.preventDefault(); dialog?.focus(); return; }
    const first = focusable[0], last = focusable[focusable.length - 1];
    const inside = dialog.contains(event.target);
    if (event.shiftKey && (event.target === first || !inside)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (event.target === last || !inside)) { event.preventDefault(); first.focus(); }
  }

  function clear() {
    epoch++;
    if (active) active.container.innerHTML = '<p role="status">Phiên đã thay đổi. Mở lại tab Sự kiện mở quyền để tiếp tục.</p>';
    active = null;
  }
  window.NilazaAccessEvents = Object.freeze({
    clear,
    rpcs: RPCS,
    limits: LIMITS,
    dayOffsetMinutes: DAY_OFFSET_MINUTES,
    eligibleTiers: ELIGIBLE_TIERS,
    ruleLine: RULE_LINE,
    validate,
    timeProblems,
    overlaps,
    scopeProblems,
    deriveState,
    permissions,
    actionsFor,
    describeCode,
    errorMessage,
    toInputValue,
    fromInputValue,
    formatLocal,
    formatRange,
    durationText,
    payloadFromValues,
    mount(container) {
      const now = scope();
      if (form.owner !== `${now.account}|${now.target}`) resetForm(`${now.account}|${now.target}`);
      if (active && active.container === container && active.account === now.account) { render(); return; }
      clear();
      active = { container, account: now.account, data: { maxDays: LIMITS.defaultMaxDays, serverNowMs: NaN, events: [] }, personas: [], personaStatus: "idle", settings: { days: "", reason: "", touched: false },
        status: "idle", statusText: "Chưa tải", loadError: "", busy: false, dialog: null, message: "", focus: null };
      const guard = handler => event => { if (!active || active.container !== container || invalidated || !can("ai.read")) return; handler(event); };
      container.onclick = guard(onClick);
      container.oninput = guard(onInput);
      container.onchange = guard(onChange);
      container.onkeydown = guard(onKeydown);
      container.onsubmit = event => event.preventDefault();
      render();
      void load();
    }
  });
  window.addEventListener("hashchange", () => { if (active && !/^#access(?:\?|$)/.test(location.hash)) clear(); });
})();
