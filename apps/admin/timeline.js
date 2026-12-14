(function () {
  // Lịch sử thao tác (A3, spec 04/11 §3.15, row D10; Admin vòng 3 lô 1: board admin-v3-History H1/H3/H4).
  // Reads get_admin_timeline (hub.read, migration 20261113100100) through the signed-in session helper.
  // One merged timeline: filters (area, person, kind, date range) run in the browser on the rows already loaded
  // (50 per page, "Xem cũ hơn" loads older ones). Each row opens a detail panel that shows ONLY the
  // configuration fields the function allows out of the database (see DETAIL_FIELDS); it never shows user content.
  // Read only: restoring a content item lives on that item's "Lịch sử" panel. When the RPC is not on the server yet,
  // the page says which migration the Owner must apply.
  const MIGRATION = "20261113100100_admin_timeline.sql";
  const PAGE = 50;
  const CLAMP_CHARS = 120;
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const actionLabels = {
    "content.item.draft": "Lưu nháp nội dung",
    "content.item.restore": "Khôi phục phiên bản cũ thành nháp",
    "content.item.discard": "Bỏ nháp nội dung",
    "content.items.publish": "Phát hành nội dung",
    "content.bundle.draft_saved": "Lưu nháp cả gói nội dung",
    "content.bundle.published": "Phát hành cả gói nội dung",
    "content.bundle.rolled_back": "Quay lại gói nội dung cũ",
    "ai.feature_switch": "Bật/tắt tính năng AI",
    "ai.feature_config.draft": "Lưu nháp cấu hình AI",
    "ai.feature_config.publish": "Phát hành cấu hình AI",
    "ai.model_route.publish": "Phát hành chuỗi model",
    "ai.astrology_prompt.publish": "Phát hành prompt Chiêm tinh",
    "ai.trace_qa_capture.store": "Lưu bản ghi kiểm thử AI",
    "ai.trace_qa_capture.view": "Xem bản ghi kiểm thử AI",
    "safety.review": "Duyệt sự kiện an toàn",
    "role.insert": "Cấp quyền",
    "role.update": "Đổi quyền",
    "role.delete": "Gỡ quyền",
    // Thành viên & quyền (14/11)
    "role.set": "Đổi vai trò thành viên",
    "role.revoke": "Thu hồi quyền thành viên",
    "role.invite": "Mời / thêm thành viên"
  };
  const roleLabels = { owner: "Owner", admin: "Quản trị", editor: "Biên tập viên", safety_reviewer: "Kiểm duyệt an toàn" };
  const roleText = value => String(value).split(",").map(role => roleLabels[role.trim()] || role.trim()).join(", ");
  const kindLabels = { persona: "Người dẫn", deck: "Bộ bài", card: "Lá bài", frontend: "Văn bản trong app", asset: "Hình ảnh" };
  // Areas by action prefix (Owner-approved board): content.* → Nội dung; ai.* → AI; safety.* and role.* → Vận hành; the rest → Khác.
  const AREAS = [["content", "Nội dung"], ["ai", "AI"], ["ops", "Vận hành (An toàn & quyền)"], ["other", "Khác"]];
  const LABELS = [["publish", "Phát hành"], ["draft", "Lưu nháp"], ["rollback", "Quay lại"], ["trial", "Chạy thử"], ["role", "Đổi quyền"], ["toggle", "Bật/tắt"], ["safety", "Duyệt an toàn"], ["other", "Khác"]];
  const areaText = id => (AREAS.find(item => item[0] === id) || AREAS[3])[1];
  const labelText = id => (LABELS.find(item => item[0] === id) || LABELS[7])[1];
  // The only keys of `details` this page ever reads. They mirror the allowlist inside get_admin_timeline.
  const DETAIL_FIELDS = Object.freeze(["feature", "version", "kind", "key", "items", "status", "enabled", "role", "bundleVersion", "previousVersion", "restoredFromVersion", "archivedVersion"]);
  const NO_BEFORE_AFTER = "Không có chi tiết trước/sau cho thao tác này";

  function areaOf(action) {
    const text = String(action ?? "");
    if (text.startsWith("content.")) return "content";
    if (text.startsWith("ai.")) return "ai";
    if (text.startsWith("safety.") || text.startsWith("role.")) return "ops";
    return "other";
  }
  function labelIdOf(action) {
    const text = String(action ?? "").toLowerCase();
    if (text.startsWith("role.")) return "role";
    if (text.startsWith("safety.")) return "safety";
    if (/dry_run|dry-run|preview|trial/.test(text)) return "trial";
    if (/feature_switch|\.toggle|\.switch/.test(text)) return "toggle";
    if (/restore|rolled_back|rollback/.test(text)) return "rollback";
    if (/publish/.test(text)) return "publish";
    if (/draft/.test(text)) return "draft";
    return "other";
  }
  const labelOf = action => labelText(labelIdOf(action));
  // Both sources read admin_audit_logs, so this chip is only a hint for people used to the old "Thao tác AI" tab.
  const sourceOf = action => String(action ?? "").startsWith("ai.") ? "Thao tác AI" : "Chung";
  const actionText = action => actionLabels[action] || String(action ?? "");
  function actorKeyOf(row) {
    if (row && typeof row.actorEmail === "string" && row.actorEmail) return row.actorEmail;
    return row && row.actorId ? "__deleted" : "__system";
  }
  const actorText = row => row && row.actorEmail ? String(row.actorEmail) : (row && row.actorId ? "Tài khoản đã xóa" : "Hệ thống");
  const actorTextOfKey = key => key === "__deleted" ? "Tài khoản đã xóa" : key === "__system" ? "Hệ thống" : key;

  // "YYYY-MM-DD" → local midnight, or null when empty/invalid.
  function parseDay(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ""));
    if (!match) return null;
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  }
  // Inclusive range in local time: start = 00:00 of `from`, end (exclusive) = 00:00 of the day after `to`.
  function dayRange(from, to) {
    const start = parseDay(from);
    const last = parseDay(to);
    const end = last ? new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1) : null;
    return { start, end };
  }
  function filterRows(rows, filters = {}) {
    const list = Array.isArray(rows) ? rows : [];
    const { start, end } = dayRange(filters.from, filters.to);
    const area = filters.area && filters.area !== "all" ? filters.area : "";
    const actor = filters.actor || "";
    const label = filters.label && filters.label !== "all" ? filters.label : "";
    return list.filter(row => {
      if (!row) return false;
      if (area && areaOf(row.action) !== area) return false;
      if (actor && actorKeyOf(row) !== actor) return false;
      if (label && labelIdOf(row.action) !== label) return false;
      if (start || end) {
        const time = new Date(row.createdAt).getTime();
        if (!Number.isFinite(time)) return false;
        if (start && time < start.getTime()) return false;
        if (end && time >= end.getTime()) return false;
      }
      return true;
    });
  }

  const dayText = value => { const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? "")); return match ? `${match[3]}/${match[2]}/${match[1]}` : ""; };
  const timeText = value => {
    const when = new Date(value);
    if (!Number.isFinite(when.getTime())) return String(value ?? "");
    try { return when.toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return when.toLocaleString("vi-VN"); }
  };
  // Plain text of a configuration value; never objects (they could carry anything).
  function safeText(value) {
    if (typeof value === "string") return value.trim().slice(0, 200);
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    if (typeof value === "boolean") return value ? "true" : "false";
    return "";
  }
  const hasValue = value => safeText(value) !== "";
  const isVersion = value => typeof value === "number" && Number.isFinite(value);
  function itemText(value) {
    const [kind, ...rest] = String(value).split("/");
    return kindLabels[kind] ? `${kindLabels[kind]} ${rest.join("/")}` : String(value);
  }
  // Reads only DETAIL_FIELDS from row.details. Returns the Trước/Sau pair only when both versions truly exist.
  function detailOf(row) {
    const source = row && row.details && typeof row.details === "object" && !Array.isArray(row.details) ? row.details : {};
    const d = {};
    for (const field of DETAIL_FIELDS) if (Object.prototype.hasOwnProperty.call(source, field)) d[field] = source[field];
    const pair = isVersion(d.previousVersion) && isVersion(d.version) ? { before: d.previousVersion, after: d.version } : null;
    const lines = [];
    if (hasValue(d.feature)) lines.push(["Tính năng", safeText(d.feature)]);
    if (hasValue(d.kind)) lines.push(["Loại", kindLabels[safeText(d.kind)] || safeText(d.kind)]);
    if (hasValue(d.key)) lines.push(["Khóa", safeText(d.key)]);
    if (Array.isArray(d.items)) {
      const items = d.items.filter(item => typeof item === "string" || typeof item === "number").map(safeText).filter(Boolean);
      if (items.length) lines.push(["Mục", items.length <= 3 ? items.map(itemText).join(", ") : `${items.length} mục`]);
    }
    if (hasValue(d.status)) lines.push(["Trạng thái", safeText(d.status)]);
    if (typeof d.enabled === "boolean") lines.push(["Bật/tắt", d.enabled ? "Bật" : "Tắt"]);
    if (hasValue(d.role)) lines.push(["Vai trò", roleText(safeText(d.role))]);
    if (!pair && isVersion(d.version)) lines.push(["Phiên bản", `bản ${d.version}`]);
    if (!pair && isVersion(d.previousVersion)) lines.push(["Phiên bản trước", `bản ${d.previousVersion}`]);
    if (isVersion(d.restoredFromVersion)) lines.push(["Khôi phục từ", `bản ${d.restoredFromVersion}`]);
    if (isVersion(d.bundleVersion)) lines.push(["Gói nội dung", `v${d.bundleVersion}`]);
    if (isVersion(d.archivedVersion)) lines.push(["Bản đã lưu trữ", `bản ${d.archivedVersion}`]);
    return { pair, lines };
  }
  function targetText(row) {
    const d = row && row.details && typeof row.details === "object" && !Array.isArray(row.details) ? row.details : {};
    const parts = [];
    if (hasValue(d.kind) && hasValue(d.key)) parts.push(`${kindLabels[safeText(d.kind)] || safeText(d.kind)} ${safeText(d.key)}`);
    if (Array.isArray(d.items)) {
      const items = d.items.filter(item => typeof item === "string" || typeof item === "number").map(safeText).filter(Boolean);
      if (items.length) parts.push(items.length <= 3 ? items.map(itemText).join(", ") : `${items.length} mục`);
    }
    if (hasValue(d.feature)) parts.push(`Tính năng ${safeText(d.feature)}`);
    if (hasValue(d.role)) parts.push(`Vai trò ${roleText(safeText(d.role))}`);
    if (isVersion(d.version)) parts.push(`phiên bản ${d.version}`);
    if (isVersion(d.bundleVersion)) parts.push(`gói v${d.bundleVersion}`);
    if (isVersion(d.restoredFromVersion)) parts.push(`từ phiên bản ${d.restoredFromVersion}`);
    if (typeof d.enabled === "boolean") parts.push(d.enabled ? "bật" : "tắt");
    if (hasValue(d.status)) parts.push(`trạng thái ${safeText(d.status)}`);
    return parts.join(" · ");
  }

  let state = fresh();
  let epoch = 0;
  let actorSignature = null;
  function defaultFilters() { return { area: "all", actor: "", label: "all", from: "", to: "" }; }
  function fresh() { return { status: "idle", rows: [], more: false, filters: defaultFilters(), missing: false, expanded: new Set(), reasonOpen: new Set() }; }
  const $ = id => document.getElementById(id);
  function status(text) { const line = $("timeline-status"); if (line) line.textContent = text; }
  const rowKey = (row, index) => `${row.source || ""}:${row.id ?? `i${index}`}`;
  const filtersActive = () => { const f = state.filters; return f.area !== "all" || !!f.actor || f.label !== "all" || !!parseDay(f.from) || !!parseDay(f.to); };

  function summaryText(shown) {
    const f = state.filters;
    const parts = [f.area === "all" ? "tất cả khu vực" : areaText(f.area)];
    if (f.actor) parts.push(actorTextOfKey(f.actor));
    if (f.label !== "all") parts.push(`loại ${labelText(f.label)}`);
    const from = dayText(f.from), to = dayText(f.to);
    if (from && to) parts.push(`${from} – ${to}`); else if (from) parts.push(`từ ${from}`); else if (to) parts.push(`đến ${to}`);
    parts.push(`${shown} trong ${state.rows.length} dòng đã tải${state.more ? " (còn dòng cũ hơn chưa tải)" : ""}`);
    return `Đang hiện: ${parts.join(" · ")}`;
  }
  function updateSummary(shown) {
    const line = $("timeline-summary");
    if (line) line.textContent = state.rows.length || state.status === "ok" ? summaryText(shown) : "";
  }
  function updateActors() {
    const select = $("timeline-actor");
    if (!select) return;
    const keys = [...new Set(state.rows.map(actorKeyOf))];
    if (state.filters.actor && !keys.includes(state.filters.actor)) keys.push(state.filters.actor);
    keys.sort((a, b) => actorTextOfKey(a).localeCompare(actorTextOfKey(b), "vi"));
    const signature = keys.join("\u0001");
    if (signature === actorSignature) { select.value = state.filters.actor; return; }
    actorSignature = signature;
    select.innerHTML = `<option value="">Tất cả mọi người</option>${keys.map(key => `<option value="${escape(key)}">${escape(actorTextOfKey(key))}</option>`).join("")}`;
    select.value = state.filters.actor;
  }
  function syncControls() {
    const map = { "timeline-filter": state.filters.area, "timeline-kind": state.filters.label, "timeline-from": state.filters.from, "timeline-to": state.filters.to };
    for (const [id, value] of Object.entries(map)) { const el = $(id); if (el) el.value = value; }
    updateActors();
  }
  function updateMore() {
    const slot = $("timeline-more-slot");
    if (!slot) return;
    let button = slot.querySelector("[data-timeline-more]");
    if (!state.more || state.missing) { if (button) button.remove(); return; }
    if (!button) {
      slot.innerHTML = `<button type="button" class="button timeline-more" data-timeline-more>Xem cũ hơn</button>`;
      button = slot.querySelector("[data-timeline-more]");
    }
    button.disabled = state.status === "loading";
  }

  function detailHtml(row, id) {
    const info = detailOf(row);
    const target = targetText(row);
    const area = areaText(areaOf(row.action));
    const rows = [
      ["Lúc", timeText(row.createdAt)],
      ["Người", actorText(row)],
      ["Khu vực", area],
      ["Nhãn", labelOf(row.action)],
      ["Nguồn", sourceOf(row.action)]
    ];
    if (target) rows.push(["Đối tượng", target]);
    rows.push(["Lý do", row.note ? String(row.note) : "Không ghi lý do"]);
    const facts = rows.map(([name, value]) => `<div><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join("");
    const pair = info.pair
      ? `<div class="tl-pair"><div><span class="tl-pair-head">Trước</span><strong>bản ${escape(info.pair.before)}</strong></div><div><span class="tl-pair-head">Sau</span><strong>bản ${escape(info.pair.after)}</strong></div></div><p class="muted tl-note">Nhật ký chỉ ghi số bản; giá trị chi tiết xem ở màn của mục đó.</p>`
      : `<p class="muted tl-note" data-timeline-nodiff>${escape(NO_BEFORE_AFTER)}</p>`;
    const values = info.lines.length
      ? `<h3>Giá trị cấu hình ghi lại</h3><dl class="tl-values">${info.lines.map(([name, value]) => `<div><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join("")}</dl>`
      : "";
    return `<div class="tl-detail-body" id="${escape(id)}"><dl class="tl-facts">${facts}</dl>${pair}${values}<p class="muted tl-note">Chỉ hiện giá trị cấu hình. Không bao giờ hiện nội dung của người dùng.</p></div>`;
  }
  function rowHtml(row, index) {
    const key = rowKey(row, index);
    const open = state.expanded.has(key);
    const reasonOpen = state.reasonOpen.has(key);
    const detailId = `tl-detail-${index}`;
    const reasonId = `tl-reason-${index}`;
    const target = targetText(row);
    const area = areaOf(row.action);
    const note = row.note ? String(row.note) : "";
    const long = note.length > CLAMP_CHARS || note.split("\n").length > 3;
    const label = labelOf(row.action);
    const when = timeText(row.createdAt);
    return `<tbody class="tl-row" role="rowgroup" data-timeline-row data-key="${escape(key)}" data-action="${escape(row.action)}" data-area="${escape(area)}">`
      + `<tr role="row" class="tl-summary">`
      + `<td role="cell" data-label="Thời gian" class="tl-time"><time datetime="${escape(row.createdAt)}">${escape(when)}</time></td>`
      + `<td role="cell" data-label="Người" class="tl-who">${escape(actorText(row))}</td>`
      + `<td role="cell" data-label="Khu vực"><span class="tl-chip tl-area tl-area-${escape(area)}">${escape(areaText(area))}</span></td>`
      + `<td role="cell" data-label="Hành động" class="tl-action"><strong>${escape(actionText(row.action))}</strong>${target ? `<span class="target">${escape(target)}</span>` : ""}`
      + `<button type="button" class="tl-toggle" data-timeline-toggle aria-expanded="${open}" aria-controls="${escape(detailId)}" aria-label="${open ? "Ẩn" : "Xem"} chi tiết: ${escape(actionText(row.action))}, ${escape(when)}">${open ? "Ẩn chi tiết" : "Xem chi tiết"}</button></td>`
      + `<td role="cell" data-label="Lý do" class="tl-note-cell">${note ? `<div class="tl-reason note${reasonOpen ? " open" : ""}" id="${escape(reasonId)}" data-timeline-reason>${escape(note)}</div><button type="button" class="tl-more-reason" data-timeline-reason-toggle aria-expanded="${reasonOpen}" aria-controls="${escape(reasonId)}"${long || reasonOpen ? "" : " hidden"}>${reasonOpen ? "Thu gọn" : "Xem thêm"}</button>` : `<span class="muted">Không ghi lý do</span>`}</td>`
      + `<td role="cell" data-label="Nhãn và nguồn"><div class="tl-chips"><span class="tl-chip tl-label">${escape(label)}</span><span class="tl-chip tl-source">${escape(sourceOf(row.action))}</span></div></td>`
      + `</tr>`
      + `<tr role="row" class="tl-detail"${open ? "" : " hidden"}><td role="cell" colspan="6">${detailHtml(row, detailId)}</td></tr>`
      + `</tbody>`;
  }
  function tableHtml(rows) {
    return `<table class="tl-table" role="table" aria-label="Lịch sử thao tác, mới nhất ở trên"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Thời gian</th><th role="columnheader" scope="col">Người</th><th role="columnheader" scope="col">Khu vực</th><th role="columnheader" scope="col">Hành động</th><th role="columnheader" scope="col">Lý do</th><th role="columnheader" scope="col">Nhãn và nguồn</th></tr></thead>${rows.map(rowHtml).join("")}</table>`;
  }
  // Show "Xem thêm" for reasons that really overflow the 3-line clamp (long words, narrow screens).
  function measureReasons() {
    const container = $("timeline-content");
    if (!container) return;
    for (const reason of container.querySelectorAll("[data-timeline-reason]")) {
      const button = reason.parentElement && reason.parentElement.querySelector("[data-timeline-reason-toggle]");
      if (button && button.hidden && !reason.classList.contains("open") && reason.scrollHeight > reason.clientHeight + 1) button.hidden = false;
    }
  }

  function render() {
    const container = $("timeline-content");
    if (!container) return;
    const reload = $("timeline-reload");
    if (reload) reload.disabled = state.status === "loading";
    const filters = $("timeline-filters");
    const summary = $("timeline-summary");
    if (state.missing) {
      if (filters) filters.hidden = true;
      if (summary) summary.hidden = true;
      container.innerHTML = `<article class="overview-card not-applied" data-timeline-missing><p class="eyebrow">Chưa áp dụng — cần backend (bước A3)</p><h2>Dòng thời gian chung</h2><p class="muted">Máy chủ chưa có hàm dòng thời gian. Cần Owner áp dụng migration <code>${escape(MIGRATION)}</code>.</p><p class="muted">Trong lúc chờ: thao tác cấu hình AI xem ở mục “Thao tác AI”.</p><button type="button" class="button link" data-go="#/ai-studio/audit">Xem thao tác AI</button></article>`;
      updateMore();
      return;
    }
    if (filters) filters.hidden = false;
    if (summary) summary.hidden = false;
    updateActors();
    container.setAttribute("aria-busy", state.status === "loading" ? "true" : "false");
    if (state.status === "error" && !state.rows.length) {
      updateSummary(0);
      container.innerHTML = `<div class="overview-card tl-state" role="alert" data-timeline-error><p>Không tải được lịch sử thao tác.</p><button type="button" class="button" data-timeline-retry>Thử lại</button></div>`;
      updateMore();
      return;
    }
    if (state.status === "loading" && !state.rows.length) {
      updateSummary(0);
      container.innerHTML = `<div class="tl-skeleton" data-timeline-loading aria-hidden="true">${"<div class=\"tl-skel-row\"><span></span><span></span><span></span></div>".repeat(5)}</div>`;
      updateMore();
      return;
    }
    if (!state.rows.length) {
      updateSummary(0);
      container.innerHTML = state.status === "ok" ? `<div class="overview-card tl-state" data-timeline-empty><p>Chưa có thao tác nào.</p><p class="muted">Khi có người lưu nháp, phát hành, đổi cấu hình AI hay duyệt an toàn, dòng mới sẽ hiện ở đây.</p></div>` : "";
      updateMore();
      return;
    }
    const shown = filterRows(state.rows, state.filters);
    updateSummary(shown.length);
    const banner = state.status === "error" ? `<div class="tl-inline-error" role="alert" data-timeline-error><span>Không tải thêm được.</span> <button type="button" class="button" data-timeline-retry data-append>Thử lại</button></div>` : "";
    if (!shown.length) {
      const swapped = parseDay(state.filters.from) && parseDay(state.filters.to) && parseDay(state.filters.from) > parseDay(state.filters.to);
      container.innerHTML = `${banner}<div class="overview-card tl-state" data-timeline-filter-empty><p>Không có thao tác khớp bộ lọc.</p>${swapped ? `<p class="muted">Ngày bắt đầu đang sau ngày kết thúc.</p>` : state.more ? `<p class="muted">Còn dòng cũ hơn chưa tải; bấm “Xem cũ hơn” để tìm tiếp.</p>` : ""}<button type="button" class="button" data-timeline-clear>Xóa bộ lọc</button></div>`;
      updateMore();
      return;
    }
    container.innerHTML = `${banner}<div class="tl-table-wrap">${tableHtml(shown)}</div>`;
    updateMore();
    measureReasons();
  }

  async function load({ append = false } = {}) {
    if (state.status === "loading") return;
    const session = await window.NilazaAdminSessionPromise;
    const account = window.NilazaAdminSession?.userId || "";
    if (!session || !account || typeof window.NilazaAdminRpc !== "function") { status("Chưa xác minh được phiên đăng nhập. Tải lại trang hoặc đăng nhập lại."); return; }
    const version = ++epoch;
    const before = append ? state.rows[state.rows.length - 1]?.createdAt || null : null;
    if (!append) { const { filters } = state; state = fresh(); state.filters = filters; }
    const firstNew = append ? state.rows.length : 0;
    state.status = "loading";
    status("Đang tải…");
    render();
    try {
      const data = await window.NilazaAdminRpc("get_admin_timeline", { p_limit: PAGE, p_before: before }, "hub.read");
      if (version !== epoch || window.NilazaAdminSession?.userId !== account) return;
      if (!Array.isArray(data)) throw Error("invalid_response");
      const rows = data.filter(row => row && typeof row.action === "string" && typeof row.createdAt === "string");
      state.rows = append ? [...state.rows, ...rows] : rows;
      state.more = rows.length >= PAGE;
      state.status = "ok";
      status(`Cập nhật lúc ${new Date().toLocaleTimeString("vi-VN")} · ${state.rows.length} thao tác.`);
    } catch (error) {
      if (version !== epoch) return;
      if (error?.missingFunction) { state.missing = true; state.status = "ok"; status("Chưa áp dụng trên máy chủ này."); }
      else { state.status = "error"; status("Không tải được lịch sử thao tác."); }
    }
    const hadFocus = !!document.activeElement && document.activeElement.matches && document.activeElement.matches("[data-timeline-more]");
    render();
    // The "Xem cũ hơn" button disappears after the last page: keep keyboard focus on the first newly loaded row.
    if (hadFocus && !state.more && append) {
      const shown = filterRows(state.rows, state.filters);
      const target = shown.find(row => state.rows.indexOf(row) >= firstNew);
      const key = target ? rowKey(target, state.rows.indexOf(target)) : "";
      const button = key && [...document.querySelectorAll("[data-timeline-row]")].find(el => el.dataset.key === key)?.querySelector("[data-timeline-toggle]");
      if (button) button.focus();
    }
  }
  function resetFilters() { state.filters = defaultFilters(); syncControls(); render(); }
  window.NilazaClearSensitiveAdminState = () => { epoch++; state = fresh(); actorSignature = null; const select = $("timeline-filter"); if (select) select.value = "all"; syncControls(); status("Phiên đã thay đổi. Bấm Tải lại để xem lịch sử."); render(); };
  document.addEventListener("click", event => {
    if (event.target.closest("#timeline-reload")) { void load(); return; }
    if (event.target.closest("[data-timeline-more]")) { void load({ append: true }); return; }
    const retry = event.target.closest("[data-timeline-retry]");
    if (retry) { void load({ append: retry.hasAttribute("data-append") }); return; }
    if (event.target.closest("#timeline-clear")) { resetFilters(); status(summaryText(filterRows(state.rows, state.filters).length)); return; }
    if (event.target.closest("[data-timeline-clear]")) { resetFilters(); status(summaryText(filterRows(state.rows, state.filters).length)); const clear = $("timeline-clear"); if (clear) clear.focus(); return; }
    const toggle = event.target.closest("[data-timeline-toggle]");
    if (toggle) {
      // Toggled in place (no re-render) so keyboard focus stays on the button.
      const group = toggle.closest("[data-timeline-row]");
      const key = group.dataset.key;
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Ẩn chi tiết" : "Xem chi tiết";
      toggle.setAttribute("aria-label", toggle.getAttribute("aria-label").replace(/^(Ẩn|Xem)/, open ? "Ẩn" : "Xem"));
      const detail = group.querySelector(".tl-detail");
      if (detail) detail.hidden = !open;
      if (open) state.expanded.add(key); else state.expanded.delete(key);
      return;
    }
    const reasonToggle = event.target.closest("[data-timeline-reason-toggle]");
    if (reasonToggle) {
      const group = reasonToggle.closest("[data-timeline-row]");
      const reason = group.querySelector("[data-timeline-reason]");
      const open = reasonToggle.getAttribute("aria-expanded") !== "true";
      reasonToggle.setAttribute("aria-expanded", String(open));
      reasonToggle.textContent = open ? "Thu gọn" : "Xem thêm";
      if (reason) reason.classList.toggle("open", open);
      if (open) state.reasonOpen.add(group.dataset.key); else state.reasonOpen.delete(group.dataset.key);
      return;
    }
    const go = event.target.closest("[data-go]");
    if (!go) return;
    if (window.parent !== window) window.parent.location.hash = go.dataset.go;
    else window.location.href = `./index.html${go.dataset.go}`;
  });
  document.addEventListener("change", event => {
    const id = event.target.id;
    const value = event.target.value;
    const f = state.filters;
    if (id === "timeline-filter") f.area = value === "all" || AREAS.some(item => item[0] === value) ? value : "all";
    else if (id === "timeline-actor") f.actor = value || "";
    else if (id === "timeline-kind") f.label = value === "all" || LABELS.some(item => item[0] === value) ? value : "all";
    else if (id === "timeline-from") f.from = parseDay(value) ? value : "";
    else if (id === "timeline-to") f.to = parseDay(value) ? value : "";
    else return;
    render();
    status(summaryText(filterRows(state.rows, state.filters).length));
  });
  document.addEventListener("submit", event => { if (event.target.closest && event.target.closest("#timeline-filters")) event.preventDefault(); });
  window.addEventListener("resize", () => measureReasons());
  window.addEventListener("focus", () => { if (state.status === "idle") void load(); });
  window.NilazaTimeline = Object.freeze({
    load, render, get state() { return state; },
    areaOf, labelOf, sourceOf, actorKeyOf, dayRange, parseDay, filterRows, detailOf, targetText, escape,
    DETAIL_FIELDS, AREAS: AREAS.map(item => item.slice()), LABELS: LABELS.map(item => item.slice())
  });
  render();
  void load();
})();
