(function () {
  // Bộ chọn hạng, giai đoạn quan sát (lô 1a). Owner approved the design 16/12/2026 (boards admin-v4-Router / -States / -Notes) and
  // the lot 17-18/12/2026; proposal docs/proposals/PERSONA_TIER_ROUTER_OBSERVE_2026-12-15.vi.md.
  // The page edits one small versioned setting {enabled, samplePercent, policyNoted} (Lưu nháp -> Xem lại & phát hành through
  // get_ai_persona_router_observe / save_ai_persona_router_observe_draft / publish_ai_persona_router_observe, migration
  // 20261218090000) and shows aggregate results (get_ai_persona_router_observe_results).
  // Rules:
  // - observation only: it never changes a tier, a prompt or a reply, so this page says so and has no effect on users;
  // - validate() returns the same codes as nilaza_private.ai_persona_router_observe_errors;
  // - reading needs ai.read; saving a draft ai.manage or ai.read + content.draft; publishing ai.manage (Owner);
  // - results are counts only (no account, no message text); groups under 10 are hidden by the server and shown as such;
  // - a blocked button explains why instead of staying silent (same lesson as the tiers page, PR 216).
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const MIGRATION = "20261218090000_persona_router_observe.sql";
  const MIGRATION_NOTE = `Máy chủ chưa áp migration ${MIGRATION} nên chưa lưu hay phát hành được. Chat vẫn chạy bình thường và không đo gì.`;
  const DEPLOY_NOTE = "Số đo chỉ được ghi khi ai-persona-chat đã được deploy bản biết đọc cài đặt này (cần Owner duyệt deploy). Bản cũ bỏ qua cài đặt.";
  const DRAFT_RULE = "ai.manage|ai.read+content.draft";
  const SAMPLE_OPTIONS = Object.freeze([1, 5, 10, 25, 50, 100]);
  const POLICY_SENTENCE = "Để hiểu người dẫn nào cần được chăm thêm, Nilaza đếm số liệu tổng hợp về hình thức câu hỏi (độ dài, có nhắc tên sách). Không ai đọc thêm tin của bạn, tin không được gửi đi đâu khác, và câu trả lời không thay đổi.";
  const HIDDEN_BELOW = 10;
  const TIER_NAMES = Object.freeze({ standard: "Thường", deep_knowledge: "Tri thức sâu", premium: "Cao cấp" });
  const initialTransport = { target: window.NilazaAdminTransportTarget || "", url: window.ENV?.SUPABASE_URL || "", key: window.ENV?.SUPABASE_ANON_KEY || "" };

  const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const clone = value => JSON.parse(JSON.stringify(value));

  // Mirror of nilaza_private.ai_persona_router_observe_errors: same checks, same codes.
  function validate(config) {
    if (!isObject(config)) return ["config_not_object"];
    const errors = [];
    for (const key of Object.keys(config)) if (!["enabled", "samplePercent", "policyNoted"].includes(key)) errors.push(`unknown_key:${key.slice(0, 40)}`);
    if (typeof config.enabled !== "boolean") errors.push("enabled");
    if (typeof config.samplePercent !== "number" || !Number.isFinite(config.samplePercent)) errors.push("samplePercent");
    else if (!Number.isInteger(config.samplePercent) || config.samplePercent < 0 || config.samplePercent > 100) errors.push("samplePercent");
    else if (config.enabled === true && config.samplePercent < 1) errors.push("samplePercent_when_enabled");
    if (Object.prototype.hasOwnProperty.call(config, "policyNoted") && typeof config.policyNoted !== "boolean") errors.push("policyNoted");
    return errors;
  }
  function describeError(code) {
    if (code === "config_not_object") return "Cấu hình bị hỏng; tải lại trang.";
    if (code === "enabled") return "Công tắc Đo quan sát không hợp lệ.";
    if (code === "samplePercent") return "Mức lấy mẫu phải là số nguyên từ 0 đến 100.";
    if (code === "samplePercent_when_enabled") return "Khi bật đo, mức lấy mẫu phải từ 1% trở lên.";
    if (code === "policyNoted") return "Ô đánh dấu chính sách riêng tư không hợp lệ.";
    if (code.startsWith("unknown_key:")) return `Trường lạ trong cấu hình: ${code.slice(12)}.`;
    return `Lỗi cấu hình: ${code}.`;
  }
  // What runs when no version is published: observation is off.
  function defaultConfig() { return { enabled: false, samplePercent: 10, policyNoted: false }; }
  function formConfig(config) {
    const base = isObject(config) ? clone(config) : {};
    return { enabled: base.enabled === true, samplePercent: Number.isInteger(base.samplePercent) ? base.samplePercent : 10, policyNoted: base.policyNoted === true };
  }
  const runningText = config => config && config.enabled === true && config.samplePercent >= 1 ? `Bật, lấy mẫu ${config.samplePercent}%` : "Tắt";
  const sampleText = config => `${config.samplePercent}% số lượt`;
  function diffRows(before, after) {
    const a = formConfig(before), b = formConfig(after);
    const items = [
      ["Đo quan sát", a.enabled ? "Bật" : "Tắt", b.enabled ? "Bật" : "Tắt"],
      ["Lấy mẫu", sampleText(a), sampleText(b)],
      ["Đã đưa câu vào chính sách riêng tư", a.policyNoted ? "Rồi" : "Chưa", b.policyNoted ? "Rồi" : "Chưa"]
    ];
    return items.map(([key, from, to]) => ({ key, from, to, changed: from !== to }));
  }

  // ---- Results helpers (aggregate numbers from the server).
  const percentOf = (part, whole) => whole > 0 ? `${Math.round(100 * part / whole)}%` : "—";
  function tierLabel(key) { return TIER_NAMES[key] || key; }

  // ---- Page state.
  let invalidated = false, active = null, epoch = 0, personasCache = null;
  let form = { owner: "", config: null, note: "", dirty: false };
  // workspace-guard blanks window.NilazaAdminSession during every foreground re-check; the page keeps the last verified
  // account and capabilities for showing and handling the UI. Saving and publishing still await a fresh check.
  let lastAccess = null;
  const liveSession = () => { const session = window.NilazaAdminSession; if (session?.userId) lastAccess = { userId: session.userId, capabilities: session.capabilities }; return session || null; };
  const can = capability => { const session = liveSession() || lastAccess; return session?.capabilities?.includes(capability) === true; };
  const canDraft = () => can("ai.manage") || (can("ai.read") && can("content.draft"));
  async function requireDraft() {
    const require = window.NilazaRequireCapability;
    if (!require) return false;
    if (await require("ai.manage")) return true;
    return await require("ai.read") && await require("content.draft");
  }
  function scope() {
    if ((window.ENV?.SUPABASE_URL || "") !== initialTransport.url || (window.ENV?.SUPABASE_ANON_KEY || "") !== initialTransport.key) invalidated = true;
    return { account: (liveSession() || lastAccess)?.userId || "", target: initialTransport.target };
  }
  function current(snapshot, version) {
    const now = scope();
    return Boolean(active && version === epoch && !invalidated && can("ai.read") && now.account === snapshot.account
      && now.target === snapshot.target && active.container.isConnected);
  }
  function reportUnsaved() { window.NilazaUnsaved?.set("persona-router-observe", form.dirty ? 1 : 0); }
  function resetForm(owner) { form = { owner, config: null, note: "", dirty: false }; reportUnsaved(); }
  function environmentLabel() { return window.NilazaDescribeEnvironment?.(window.ENV)?.label || "CHƯA RÕ MÔI TRƯỜNG"; }
  function rows() {
    const list = active?.rows || [];
    return { activeRow: list.find(row => row.status === "active") || null, draftRow: list.find(row => row.status === "draft") || null };
  }
  function cleanRows(value) {
    if (!Array.isArray(value)) throw Error("invalid_response");
    return value.filter(row => isObject(row) && Number.isInteger(row.version) && ["draft", "active", "archived"].includes(row.status) && isObject(row.config))
      .sort((a, b) => b.version - a.version);
  }
  function cleanResults(value) {
    if (!isObject(value) || !Array.isArray(value.byPersona)) throw Error("invalid_response");
    return value;
  }
  function personaName(slug) {
    const persona = active?.personas?.find(item => item.id === slug);
    return persona ? persona.name : slug;
  }
  function editConfig() {
    if (!form.config) {
      const { activeRow, draftRow } = rows();
      form.config = formConfig((draftRow || activeRow)?.config ?? null);
      form.note = draftRow && typeof draftRow.note === "string" ? draftRow.note : "";
    }
    return form.config;
  }
  const NOT_VERIFIED = "Chưa xác minh được phiên đăng nhập hoặc quyền, nên chưa gửi gì lên máy chủ. Đợi vài giây rồi bấm lại.";
  const SESSION_CHANGED = "Phiên đăng nhập đã đổi trong lúc xử lý, nên chưa ghi gì. Tải lại trang rồi thử lại.";
  const clockTime = () => new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  function say(kind, text) { if (!active) return; active.messageKind = kind; active.message = text; active.focusMessage = true; }
  function errorMessage(error, action) {
    if (error?.code === "42501") return action === "publish" ? "Tài khoản này không có quyền ai.manage (chỉ Owner phát hành)." : "Tài khoản này chưa có quyền lưu nháp (cần ai.manage, hoặc ai.read + content.draft).";
    if (error?.code === "22023") return action === "publish" ? "Máy chủ không nhận: bản nháp đã thay đổi, không còn hợp lệ hoặc ghi chú chưa đủ 10–500 ký tự. Tải lại rồi xem lại." : "Máy chủ không nhận cấu hình này. Kiểm tra các mục báo đỏ.";
    return action === "publish" ? "Chưa phát hành được. Tải lại rồi thử lại." : "Chưa lưu được nháp. Tải lại rồi thử lại.";
  }

  // ---- Rendering.
  function publishAllowed(dialog) {
    const length = String(dialog?.note ?? "").trim().length;
    return length >= 10 && length <= 500;
  }
  function renderErrors(problems) {
    if (!problems.length) return '<p class="helper" data-pro-errors role="status">Cấu hình hợp lệ theo cùng quy tắc máy chủ kiểm.</p>';
    return `<div class="warning-card" data-pro-errors role="alert"><p><strong>Còn ${problems.length} lỗi, chưa lưu được:</strong></p><ul>${problems.map(code => `<li data-pro-error="${escape(code)}">${escape(describeError(code))}</li>`).join("")}</ul></div>`;
  }
  function renderSettings(config, editable) {
    const options = SAMPLE_OPTIONS.map(value => `<option value="${value}" ${config.samplePercent === value ? "selected" : ""}>${value}% số lượt</option>`).join("")
      + (SAMPLE_OPTIONS.includes(config.samplePercent) ? "" : `<option value="${escape(config.samplePercent)}" selected>${escape(config.samplePercent)}% số lượt (ngoài danh sách)</option>`);
    return `<section class="code-card" aria-labelledby="pro-observe-title"><h3 id="pro-observe-title">Đo quan sát (1a)</h3>
      <p class="helper">Máy chủ ghi một số đo kỹ thuật theo hình thức câu hỏi (độ dài, có nhắc tên sách) cho một phần lượt chat, để so với hạng đang áp dụng. Không đo cảm xúc, không đổi câu trả lời nào.</p>
      <label class="ctx-toggle" for="pro-enabled"><input type="checkbox" role="switch" id="pro-enabled" data-pro-enabled ${config.enabled ? "checked" : ""} ${editable ? "" : "disabled"}> Đo quan sát</label>
      <div class="config-grid">
        <div class="config-field"><label for="pro-sample">Lấy mẫu</label><select class="input" id="pro-sample" data-pro-sample ${editable ? "" : "disabled"}>${options}</select></div>
        <div class="config-field"><label for="pro-scope">Áp dụng cho</label><select class="input" id="pro-scope" disabled><option selected>Mọi người dẫn trò chuyện 1-1</option></select></div>
      </div>
      <p class="helper">Tin chạm tín hiệu khủng hoảng không bao giờ được đo. Số đo không chứa nội dung tin nhắn và không gắn với tài khoản.</p>
      <p class="helper" data-pro-lock><strong>Không ảnh hưởng người dùng.</strong> Hạng áp dụng vẫn theo bảng «Hạng model người dẫn». Tắt công tắc là dừng ngay (trong khoảng 1 phút), không cần deploy.</p></section>
      <section class="code-card" aria-labelledby="pro-policy-title"><h3 id="pro-policy-title">Câu cho chính sách riêng tư <small class="muted">(nháp, chưa hiển thị cho khách)</small></h3>
      <blockquote data-pro-policy-sentence>${escape(POLICY_SENTENCE)}</blockquote>
      <label class="ctx-toggle" for="pro-policy"><input type="checkbox" id="pro-policy" data-pro-policy ${config.policyNoted ? "checked" : ""} ${editable ? "" : "disabled"}> Đã đưa câu này vào chính sách riêng tư (cần rà nội dung trước)</label>
      <p class="helper">Ô này chỉ là ghi nhớ của Owner; nó không tự đổi chính sách. Khi bật đo mà chưa đánh dấu, hộp xem lại sẽ nhắc.</p></section>`;
  }
  function renderResults() {
    const state = active.resultsStatus;
    const tag = '<small class="muted" data-pro-live>Live</small>';
    const head = '<section class="code-card" aria-labelledby="pro-results-title"><h3 id="pro-results-title">Kết quả 7 ngày</h3>';
    if (state === "loading" || state === "idle") return `${head}<p class="muted">Đang tải số đo…</p></section>`;
    if (state === "missing") return `${head}<p class="warning-card" role="note">Chưa áp migration nên chưa có số đo.</p></section>`;
    if (state === "error") return `${head}<p class="warning-card" role="alert">Chưa tải được số đo. Việc tắt hay bật đo ở trên vẫn dùng được. <button type="button" class="button ghost" data-pro-results-retry>Thử lại</button></p></section>`;
    const results = active.results;
    const box = '<p class="helper" data-pro-nothing><strong>Chưa kết luận gì.</strong> Số này chỉ cho thấy luật khác hạng hiện tại ở đâu. Độ đúng được đo riêng trên bộ câu có nhãn, không đo trên tin thật.</p>';
    if (results.hidden === true || typeof results.measured !== "number") {
      return `${head}<p class="muted" data-pro-results-hidden>Chưa đủ số đo để hiện (dưới ${HIDDEN_BELOW} lượt đo trong 7 ngày). Khi bật đo, số sẽ hiện ở đây.</p>${box}</section>`;
    }
    const tiles = [
      ["Lượt đã đo", String(results.measured), `trên ${results.turns ?? 0} lượt chat trong 7 ngày`],
      ["Luật cho là cần kỹ hơn", percentOf(results.needsDepth, results.measured), "theo luật dựa trên hình thức câu hỏi"],
      [`Đang chạy hạng ${tierLabel("deep_knowledge")}`, percentOf(results.appliedDeep, results.measured), "theo bảng Hạng model người dẫn"],
      ["Luật và hạng không khớp", percentOf(results.differs, results.measured), "luật khác hạng đang chạy"]
    ].map(([label, value, hint]) => `<div class="stat-tile" data-pro-tile><span class="muted">${escape(label)} ${tag}</span><strong>${escape(value)}</strong><small class="helper">${escape(hint)}</small></div>`).join("");
    const body = results.byPersona.map(item => item.hidden === true
      ? `<tr data-pro-persona-row="${escape(item.slug)}"><th scope="row">${escape(personaName(item.slug))}</th><td>${escape(tierLabel(item.appliedTier))}</td><td colspan="3">Ẩn (dưới ${HIDDEN_BELOW})</td></tr>`
      : `<tr data-pro-persona-row="${escape(item.slug)}"><th scope="row">${escape(personaName(item.slug))}</th><td>${escape(tierLabel(item.appliedTier))}</td><td>${escape(item.n)}</td><td>${escape(item.raisePct)}%</td><td>${escape(item.lowerPct)}%</td></tr>`).join("");
    return `${head}
      <div class="stat-grid">${tiles}</div>${box}
      <table class="config-table"><caption class="visually-hidden">Số đo theo người dẫn</caption>
        <thead><tr><th scope="col">Người dẫn</th><th scope="col">Hạng áp dụng</th><th scope="col">Số lượt</th><th scope="col">Luật: cần kỹ hơn, đang ${escape(tierLabel("standard"))}</th><th scope="col">Luật: thường, đang chạy ${escape(tierLabel("deep_knowledge"))}</th></tr></thead>
        <tbody>${body || `<tr><td colspan="5">Chưa có nhóm nào đủ ${HIDDEN_BELOW} lượt.</td></tr>`}</tbody></table>
      <p class="helper">Thống kê tổng hợp theo người dẫn, không theo tài khoản. Nhóm dưới ${HIDDEN_BELOW} lượt được ẩn để không lần ngược ra một người.</p></section>`;
  }
  function renderGemini() {
    return `<section class="code-card" aria-labelledby="pro-gemini-title" data-pro-gemini><h3 id="pro-gemini-title">Gemini Decision (1b) <span class="pill">Chưa bật</span></h3>
      <p class="helper">Bước sau, chưa làm trong lô này. Nút bên dưới bị khóa cho tới khi đủ điều kiện.</p>
      <button type="button" class="button" disabled>Bật Gemini Decision</button>
      <h4>Điều kiện trước khi mở</h4>
      <ul>
        <li>Owner duyệt Google là bên nhận dữ liệu mới, chỉ dùng khóa trả phí.</li>
        <li>Chính sách riêng tư và Data safety của Google Play đã cập nhật.</li>
        <li>Khóa do Owner đặt trên máy chủ.</li>
        <li>Đã có đủ số đo 1a và luật hiện tại chưa đủ tốt.</li>
      </ul>
      <p class="helper"><strong>Chỉ gửi tin hiện tại</strong> — tối đa 1.500 ký tự. Không mã tài khoản, không lịch sử, không nhật ký, không tin có tín hiệu khủng hoảng.</p></section>`;
  }
  function renderDialog() {
    const dialog = active.dialog;
    if (!dialog) return "";
    const { activeRow, draftRow } = rows();
    if (!draftRow) return "";
    const diff = diffRows(activeRow ? activeRow.config : null, draftRow.config);
    const changed = diff.filter(row => row.changed).length;
    const after = formConfig(draftRow.config);
    const warn = after.enabled && !after.policyNoted ? '<p class="warning-card" role="note" data-pro-policy-warning>Bạn đang bật đo nhưng chưa đánh dấu «đã đưa câu vào chính sách riêng tư». Số đo không gửi dữ liệu đi đâu và không có tên tài khoản, nhưng nên rà chính sách trước khi bật rộng.</p>' : "";
    const table = diff.map(row => `<tr class="${row.changed ? "changed" : ""}" data-pro-diff="${escape(row.key)}"><th scope="row">${escape(row.key)}</th><td>${escape(row.from)}</td><td>${escape(row.to)}</td><td>${row.changed ? "Đổi" : "Giữ nguyên"}</td></tr>`).join("");
    return `<div class="modal-backdrop ai-feature-dialog-backdrop"><section class="modal ai-feature-dialog" id="pro-dialog" role="dialog" aria-modal="true" aria-labelledby="pro-dialog-title" tabindex="-1">
      <div class="modal-header"><div><p class="eyebrow">Xem lại trước khi phát hành</p><h2 id="pro-dialog-title">Bộ chọn hạng (đo quan sát), phiên bản ${draftRow.version}</h2></div></div>
      <p class="pill" id="pro-dialog-environment">Đang ghi vào: ${escape(environmentLabel())}</p>
      <p>${activeRow ? `Phiên bản nháp ${draftRow.version} thay phiên bản đang chạy ${activeRow.version}; bản cũ được lưu trữ, không bị xóa.` : `Phiên bản nháp ${draftRow.version} thay trạng thái mặc định (đang tắt).`} ${changed} mục thay đổi. Có tác dụng trong khoảng 1 phút. Không đổi hạng, prompt hay câu trả lời của ai.</p>
      <table class="config-table diff-table"><thead><tr><th scope="col">Mục</th><th scope="col">${activeRow ? "Đang chạy" : "Mặc định"}</th><th scope="col">Sau khi phát hành</th><th scope="col">Thay đổi</th></tr></thead><tbody>${table}</tbody></table>
      ${warn}
      <p class="helper">${escape(DEPLOY_NOTE)}</p>
      <div class="config-field"><label for="pro-publish-note">Ghi chú phát hành (bắt buộc, 10–500 ký tự)</label><textarea class="input" id="pro-publish-note" rows="3" maxlength="500">${escape(dialog.note)}</textarea></div>
      <div class="modal-actions"><button type="button" class="button ghost" data-pro-dialog-cancel>Hủy</button><button type="button" class="button primary" data-pro-publish ${publishAllowed(dialog) && !active.busy ? "" : "disabled"}>Phát hành phiên bản ${draftRow.version}</button></div>
    </section></div>`;
  }
  function renderHistory() {
    const list = active.rows || [];
    if (!list.length) return "";
    const body = list.slice(0, 10).map(row => `<tr><th scope="row">${row.version}</th><td>${row.status === "active" ? "Đang chạy" : row.status === "draft" ? "Nháp" : "Đã lưu trữ"}</td><td>${escape(runningText(row.config))}</td><td>${escape(row.publishedAt || row.updatedAt || row.createdAt || "")}</td><td>${escape(row.note || "")}</td></tr>`).join("");
    return `<section class="code-card" aria-labelledby="pro-history-title"><h3 id="pro-history-title">Các phiên bản</h3>
      <table class="config-table"><caption class="visually-hidden">Các phiên bản của bộ chọn hạng</caption><thead><tr><th scope="col">Phiên bản</th><th scope="col">Trạng thái</th><th scope="col">Cài đặt</th><th scope="col">Thời điểm</th><th scope="col">Ghi chú</th></tr></thead><tbody>${body}</tbody></table></section>`;
  }
  function render() {
    if (!active) return;
    const { container } = active;
    if (invalidated || !can("ai.read")) {
      container.innerHTML = `<div class="warning-card" role="status">${invalidated ? "Máy chủ đã thay đổi. Tải lại trang." : "Cần quyền xem AI (ai.read)."}</div>`;
      return;
    }
    const heading = `<div class="detail-heading"><div><p class="eyebrow">AI · Trò chuyện với người dẫn</p><h2 id="persona-router-observe-title">Bộ chọn hạng</h2></div><span class="pill" role="status" aria-live="polite">${escape(active.statusText)}</span></div>`;
    const intro = '<p>Bộ chọn hạng sẽ giúp chọn đúng hạng model cho từng tin nhắn. Hiện đang ở giai đoạn <strong>quan sát</strong>: chỉ đếm, chưa quyết định gì thay hạng đã gán cho từng người dẫn.</p>';
    if (active.status === "loading" || active.status === "idle") { container.innerHTML = `<div class="pro-page">${heading}${intro}<p class="muted">Đang tải cấu hình…</p></div>`; return; }
    const { activeRow, draftRow } = rows();
    const editable = canDraft() && active.status === "ok";
    const manage = can("ai.manage");
    const config = editConfig();
    const problems = validate(config);
    const problem = active.status === "missing" ? `<div class="warning-card" role="note" data-pro-missing><p><strong>Chưa áp migration.</strong> ${escape(MIGRATION_NOTE)}</p></div>`
      : active.status === "error" ? '<div class="warning-card" role="alert"><p>Chưa tải được cấu hình. Chat vẫn chạy bình thường; việc đo giữ nguyên như cũ. <button type="button" class="button ghost" id="pro-reload-inline">Thử lại</button></p></div>' : "";
    const runningConfig = activeRow ? activeRow.config : null;
    const chip = !draftRow ? "Không có nháp" : form.dirty ? "Có thay đổi chưa lưu" : "Nháp chưa phát hành";
    const statusLine = active.status === "ok"
      ? `<p data-pro-running><span class="pill" data-pro-chip>${escape(chip)}</span> Hiện đang chạy: <strong>${escape(runningText(runningConfig))}</strong>${activeRow ? ` (phiên bản ${activeRow.version}${activeRow.publishedAt ? `, phát hành ${escape(activeRow.publishedAt)}` : ""})` : " (chưa phát hành phiên bản nào)"}.${draftRow ? ` Bản nháp: ${escape(runningText(draftRow.config))}.` : ""}</p>` : "";
    const blocked = !draftRow || form.dirty;
    const actions = editable ? `<div class="config-field"><label for="pro-note">Ghi chú nháp (không bắt buộc)</label><input class="input" id="pro-note" maxlength="500" data-pro-note value="${escape(form.note)}"></div>
        <p class="helper" data-pro-dirty ${form.dirty ? "" : "hidden"}>Còn thay đổi chưa lưu. Bấm Lưu nháp${manage ? " trước khi phát hành" : ""}.</p>
        <div class="param-row">
          <button type="button" class="button ghost" data-pro-save ${active.busy || problems.length ? "disabled" : ""}>${active.pending === "save" ? "Đang lưu…" : "Lưu nháp"}</button>
          ${form.dirty ? '<button type="button" class="button ghost" data-pro-discard>Bỏ thay đổi</button>' : ""}
          ${manage ? `<button type="button" class="button primary${blocked ? " is-blocked" : ""}" data-pro-review ${active.busy ? "disabled" : ""} ${blocked ? 'aria-disabled="true"' : ""}>${active.pending === "publish" ? "Đang phát hành…" : "Xem lại & phát hành"}</button>` : ""}
        </div>
        ${manage ? "" : `<p class="helper" data-pro-owner-only>Chỉ Owner (quyền ai.manage) phát hành. ${draftRow ? "Bản nháp đã lưu, chờ Owner xem lại." : "Bấm Lưu nháp để gửi bản nháp cho Owner xem lại."}</p>`}`
      : active.status === "ok" ? '<p class="muted" data-pro-readonly>Bạn chỉ có quyền xem. Lưu nháp cần ai.manage hoặc ai.read + content.draft; phát hành chỉ Owner (ai.manage).</p>'
      : '<p class="muted">Chỉ xem: chưa chỉnh được cho tới khi máy chủ có bảng cấu hình.</p>';
    container.innerHTML = `<div class="pro-page pmt-page">${heading}${intro}${problem}${statusLine}
      <div class="param-row"><button type="button" class="button ghost" id="pro-reload" ${active.busy ? "disabled" : ""}>Tải lại</button></div>
      ${renderSettings(config, editable)}
      <section class="code-card" aria-label="Lưu và phát hành">${active.status === "ok" ? renderErrors(problems) : ""}${actions}
        <p class="${active.messageKind === "error" ? "warning-card" : "helper"} pro-message" role="${active.messageKind === "error" ? "alert" : "status"}" aria-live="polite" data-pro-message data-pro-message-kind="${escape(active.messageKind || "")}">${active.messageKind === "ok" ? "✓ " : ""}${escape(active.message || "")}</p></section>
      ${renderResults()}
      ${renderGemini()}
      ${renderHistory()}</div>${renderDialog()}`;
    if (active.dialog && !active.dialog.keepFocus) { container.querySelector("#pro-publish-note")?.focus(); active.dialog.keepFocus = true; }
    if (active.focusMessage && !active.dialog) {
      active.focusMessage = false;
      const target = container.querySelector("[data-pro-message]");
      if (target && active.message) target.scrollIntoView?.({ block: "center", behavior: "auto" });
    }
  }
  // Light refresh while typing: errors and buttons only, so a field keeps focus.
  function refreshLive() {
    if (!active) return;
    const problems = validate(form.config);
    const box = active.container.querySelector("[data-pro-errors]");
    if (box) box.outerHTML = renderErrors(problems);
    active.container.querySelector("[data-pro-dirty]")?.removeAttribute("hidden");
    const save = active.container.querySelector("[data-pro-save]");
    if (save) save.disabled = active.busy || problems.length > 0;
    const review = active.container.querySelector("[data-pro-review]");
    if (review) { review.setAttribute("aria-disabled", "true"); review.classList.add("is-blocked"); }
    const chip = active.container.querySelector("[data-pro-chip]");
    if (chip) chip.textContent = "Có thay đổi chưa lưu";
  }
  function markDirty(full) {
    form.dirty = true; reportUnsaved();
    if (full) render(); else refreshLive();
  }

  // ---- Server.
  async function loadPersonas() {
    if (active.personas) return;
    if (personasCache) { active.personas = personasCache; return; }
    try {
      const response = await fetch("./generated/content-seed.json", { cache: "no-store" });
      if (!response.ok) throw Error("seed_unavailable");
      const seed = await response.json();
      active.personas = (Array.isArray(seed?.personas) ? seed.personas : []).filter(item => isObject(item) && typeof item.id === "string")
        .map(item => ({ id: item.id, name: typeof item.name === "object" ? item.name?.vi || item.name?.en || item.id : String(item.name || item.id) }));
      personasCache = active.personas;
    } catch {
      active.personas = [];
    }
  }
  async function loadResults(snapshot, version) {
    active.resultsStatus = "loading";
    try {
      const result = await window.NilazaAdminRpc("get_ai_persona_router_observe_results", { days_input: 7 }, "ai.read");
      if (!current(snapshot, version)) return;
      active.results = cleanResults(result); active.resultsStatus = "ok";
    } catch (error) {
      if (!current(snapshot, version)) return;
      active.results = null; active.resultsStatus = error?.missingFunction ? "missing" : "error";
    }
  }
  async function load() {
    if (!active || active.busy) return;
    const snapshot = scope(), version = ++epoch;
    if (invalidated || !snapshot.account || typeof window.NilazaAdminRpc !== "function") { active.statusText = "Chưa xác minh được phiên đăng nhập"; render(); return; }
    active.busy = true; active.statusText = "Đang tải…"; active.status = "loading"; active.resultsStatus = "loading"; render();
    if (!await window.NilazaRequireCapability?.("ai.read") || !current(snapshot, version)) { if (active && version === epoch) { active.busy = false; active.statusText = "Cần quyền ai.read"; render(); } return; }
    const personas = loadPersonas();
    try {
      const result = await window.NilazaAdminRpc("get_ai_persona_router_observe", {}, "ai.read");
      if (!current(snapshot, version)) return;
      active.rows = cleanRows(result); active.status = "ok"; active.statusText = "Đã tải";
    } catch (error) {
      if (!current(snapshot, version)) return;
      active.rows = []; active.status = error?.missingFunction ? "missing" : "error";
      active.statusText = active.status === "missing" ? "Chưa áp migration" : "Tải chưa được; thử lại";
    }
    if (active.status === "missing") active.resultsStatus = "missing";
    else await loadResults(snapshot, version);
    await personas;
    if (!current(snapshot, version)) return;
    if (!form.dirty) form.config = null;
    active.busy = false;
    render();
  }
  async function saveDraft() {
    if (!active || active.busy || active.status !== "ok" || !canDraft()) return;
    const config = clone(editConfig()), problems = validate(config);
    if (problems.length) { say("error", "Còn lỗi trong cấu hình; sửa các mục báo đỏ rồi lưu lại."); render(); return; }
    const note = String(form.note ?? "").trim();
    if (note.length > 500) { say("error", "Ghi chú nháp tối đa 500 ký tự."); render(); return; }
    const snapshot = scope(), version = ++epoch;
    active.busy = true; active.pending = "save"; say("busy", "Đang lưu nháp…"); render();
    try {
      if (!await requireDraft()) { say("error", NOT_VERIFIED); return; }
      if (!current(snapshot, version)) { say("error", SESSION_CHANGED); return; }
      const result = await window.NilazaAdminRpc("save_ai_persona_router_observe_draft", { config_input: config, note_input: note || null }, DRAFT_RULE);
      if (!current(snapshot, version)) return;
      if (!isObject(result) || result.status !== "draft" || !Number.isInteger(result.version) || !isObject(result.config)) throw Error("invalid_acknowledgement");
      active.rows = [result, ...active.rows.filter(row => row.status !== "draft")].sort((a, b) => b.version - a.version);
      if (JSON.stringify(form.config) === JSON.stringify(config)) { form.dirty = false; form.config = null; reportUnsaved(); }
      say("ok", `Đã lưu nháp phiên bản ${result.version}. Chưa có gì thay đổi cho người dùng.`);
      active.statusText = `Đã lưu nháp phiên bản ${result.version} lúc ${clockTime()}`;
    } catch (error) {
      if (version !== epoch || !active) return;
      if (error?.missingFunction) { active.status = "missing"; active.statusText = "Chưa áp migration"; say("error", MIGRATION_NOTE); }
      else say("error", error?.message === "Admin session unavailable" && !error?.code ? NOT_VERIFIED : errorMessage(error, "save"));
    } finally { if (active && version === epoch) { active.busy = false; active.pending = null; render(); } }
  }
  async function publish() {
    if (!active || active.busy || !active.dialog) return;
    const note = active.dialog.note.trim(), { draftRow } = rows();
    if (!draftRow || !publishAllowed(active.dialog)) { render(); return; }
    const snapshot = scope(), version = ++epoch;
    active.busy = true; active.pending = "publish"; say("busy", "Đang phát hành…"); render();
    try {
      if (!await window.NilazaRequireCapability?.("ai.manage")) { say("error", NOT_VERIFIED); return; }
      if (!current(snapshot, version)) { say("error", SESSION_CHANGED); return; }
      const result = await window.NilazaAdminRpc("publish_ai_persona_router_observe", { version_input: draftRow.version, note_input: note }, "ai.manage");
      if (!current(snapshot, version)) return;
      if (!isObject(result) || result.status !== "active" || result.version !== draftRow.version) throw Error("invalid_acknowledgement");
      active.rows = active.rows.map(row => row.version === result.version ? { ...row, ...result } : row.status === "active" ? { ...row, status: "archived" } : row);
      active.dialog = null;
      if (!form.dirty) form.config = null;
      say("ok", `Đã phát hành phiên bản ${result.version}. Có tác dụng trong khoảng 1 phút.`);
      active.statusText = `Đã phát hành phiên bản ${result.version} lúc ${clockTime()}`;
    } catch (error) {
      if (version !== epoch || !active) return;
      if (error?.missingFunction) { active.status = "missing"; active.dialog = null; }
      else say("error", error?.message === "Admin session unavailable" && !error?.code ? NOT_VERIFIED : errorMessage(error, "publish"));
    } finally { if (active && version === epoch) { active.busy = false; active.pending = null; render(); } }
  }
  async function retryResults() {
    if (!active || active.busy) return;
    const snapshot = scope(), version = ++epoch;
    active.resultsStatus = "loading"; render();
    await loadResults(snapshot, version);
    if (current(snapshot, version)) render();
  }
  function openDialog() {
    if (!active || active.busy || !can("ai.manage")) return;
    if (form.dirty) { say("error", "Bạn đã sửa sau lần lưu nháp gần nhất (kể cả ô ghi chú nháp), nên chưa phát hành được bản đang hiện. Bấm Lưu nháp trước, rồi bấm Xem lại & phát hành."); render(); return; }
    if (!rows().draftRow) { say("error", "Chưa có bản nháp trên máy chủ. Bấm Lưu nháp trước, rồi mới phát hành."); render(); return; }
    active.dialog = { note: "" };
    render();
  }
  function closeDialog() {
    if (!active?.dialog) return;
    active.dialog = null;
    render();
    active.container.querySelector("[data-pro-review]")?.focus();
  }

  // ---- Edits.
  function editable() { return Boolean(active && active.status === "ok" && canDraft() && !active.busy); }
  function onInput(event) {
    const target = event.target;
    if (target.id === "pro-publish-note" && active.dialog) {
      active.dialog.note = target.value;
      const confirm = active.container.querySelector("[data-pro-publish]");
      if (confirm) confirm.disabled = active.busy || !publishAllowed(active.dialog);
      return;
    }
    if (!editable()) return;
    editConfig();
    if (target.hasAttribute("data-pro-note")) { form.note = target.value; markDirty(false); }
  }
  function onChange(event) {
    if (!editable()) return;
    const target = event.target, config = editConfig();
    if (target.hasAttribute("data-pro-enabled")) { config.enabled = target.checked; markDirty(false); return; }
    if (target.hasAttribute("data-pro-policy")) { config.policyNoted = target.checked; markDirty(false); return; }
    if (target.hasAttribute("data-pro-sample")) { config.samplePercent = Number(target.value); markDirty(false); }
  }
  function onClick(event) {
    const target = event.target;
    if (target.closest("#pro-reload, #pro-reload-inline")) { if (!form.dirty || window.confirm?.("Bỏ các thay đổi chưa lưu và tải lại?") !== false) { form.dirty = false; form.config = null; reportUnsaved(); void load(); } return; }
    if (target.closest("[data-pro-results-retry]")) { void retryResults(); return; }
    if (target.closest("[data-pro-review]")) { openDialog(); return; }
    if (target.closest("[data-pro-dialog-cancel]")) { closeDialog(); return; }
    if (target.closest("[data-pro-publish]")) { void publish(); return; }
    if (target.closest("[data-pro-save]")) { void saveDraft(); return; }
    if (!editable()) return;
    if (target.closest("[data-pro-discard]")) { form.dirty = false; form.config = null; reportUnsaved(); active.messageKind = "info"; active.message = "Đã bỏ thay đổi chưa lưu."; render(); }
  }

  function clear() {
    epoch++;
    if (active) active.container.innerHTML = '<p role="status">Phiên đã thay đổi. Mở lại mục Bộ chọn hạng để tiếp tục.</p>';
    active = null;
  }
  window.NilazaPersonaRouterObserve = Object.freeze({
    clear,
    validate,
    describeError,
    defaultConfig,
    diffRows,
    runningText,
    mount(container) {
      const now = scope();
      if (form.owner !== `${now.account}|${now.target}`) resetForm(`${now.account}|${now.target}`);
      if (active && active.container === container && active.account === now.account) { render(); return; }
      clear();
      active = { container, account: now.account, rows: [], personas: null, status: "idle", statusText: "Chưa tải", resultsStatus: "idle", results: null, busy: false, dialog: null, message: "" };
      const guard = handler => event => { if (!active || active.container !== container || invalidated || !can("ai.read")) return; handler(event); };
      container.onclick = guard(onClick);
      container.oninput = guard(onInput);
      container.onchange = guard(onChange);
      container.onsubmit = event => event.preventDefault();
      container.onkeydown = event => { if (event.key === "Escape" && active?.dialog) { event.preventDefault(); closeDialog(); } };
      render();
      void load();
    }
  });
  window.addEventListener("hashchange", () => { if (active && !/^#router-observe(?:\?|$)/.test(location.hash)) clear(); });
})();
