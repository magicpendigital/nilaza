(function () {
  // Bộ chọn model (admin-v5, Owner duyệt thiết kế 24/12/2026). One shared control for every place in AI Studio that needs a
  // model code: the 1+1 route editor (app.js), the step chains (model-providers.js) and the persona tiers
  // (persona-model-tiers.js). Codes come only from the providers' own lists, read through the admin-ai-provider-models Edge
  // Function (ai.read); there is no free-text code field. Without a list the current code stays and cannot be changed.
  //
  // Hosts print html({ id, provider, value, ... }) into their page. A choice sets the trigger button's value and fires a
  // normal bubbling "change" event from it, so hosts keep the change handlers they already had.
  const PROVIDERS = Object.freeze({ openrouter: "OpenRouter", anthropic: "Anthropic", gemini: "Google Gemini", openai: "OpenAI", deepseek: "DeepSeek" });
  const STATES = ["ok", "stale", "not_configured", "bad_key", "no_credit", "unreachable"];
  const CACHE_MS = 10 * 60 * 1000, TIMEOUT_MS = 20000;
  const CHANGED = "nilaza:provider-models";
  const FALLBACK_ADVICE = "Dự phòng chỉ chạy khi bước chính lỗi hoặc bị bỏ qua. Với tính năng tâm sự và báo cáo cá nhân, hãy chọn dự phòng có chất lượng và giọng gần bước chính.";
  const FALLBACK_LOG = "Mỗi lần dùng dự phòng được ghi vào Nhật ký AI.";
  // Mirror of FEATURE_DATA_CLASS and DATA_CLASS_RANK in supabase/functions/_shared/provider-registry.ts;
  // scripts/admin-model-picker.test.mjs compares them with that file.
  const RANK = Object.freeze({ public: 0, personal: 1, sensitive: 2 });
  const FEATURE_CLASS = Object.freeze({
    persona_chat: "sensitive", oracle_router: "sensitive", ai_council: "sensitive", daily_insight: "sensitive", astrology_report: "sensitive",
    tarot_reading: "personal", tarot_note: "personal", reader_router: "personal", numerology_private_message: "sensitive", numerology_report: "sensitive"
  });

  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const providerName = provider => PROVIDERS[provider] || String(provider || "");

  // ---------- pure helpers (exported for tests) ----------
  const fold = text => String(text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
  function searchModels(models, query) {
    const words = fold(query).split(/\s+/).filter(Boolean);
    return words.length ? models.filter(model => { const text = fold(`${model.name} ${model.id}`); return words.every(word => text.includes(word)); }) : models.slice();
  }
  function distance(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, index) => index);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  }
  /** The model whose name or code has a word nearest to a mistyped search, or null when nothing is close. */
  function nearestModel(models, query) {
    const wanted = fold(query).trim();
    if (wanted.length < 3) return null;
    let best = null, score = Math.max(1, Math.floor(wanted.length / 3)) + 1;
    for (const model of models) {
      for (const word of fold(`${model.name} ${model.id}`).split(/[^a-z0-9.]+/)) {
        const value = word ? distance(wanted, word) : Infinity;
        if (value < score) { best = model; score = value; }
      }
    }
    return best;
  }
  const amount = value => value.toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const formatPrice = (input, output) => input === null && output === null ? "không rõ"
    : `vào ${input === null ? "không rõ" : amount(input)} · ra ${output === null ? "không rõ" : amount(output)} US$`;
  const formatContext = value => value === null ? "không rõ" : `${value.toLocaleString("vi-VN")} token`;
  const formatDay = day => { const [year, month, date] = String(day).split("-"); return `${date}/${month}/${year}`; };
  function formatTime(iso, now = Date.now()) {
    const date = new Date(iso ?? NaN);
    if (Number.isNaN(date.getTime())) return "";
    const clock = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
    const midnight = value => { const day = new Date(value); day.setHours(0, 0, 0, 0); return day.getTime(); };
    const days = Math.round((midnight(now) - midnight(date)) / 86400000);
    return days <= 0 ? clock : days === 1 ? `${clock} hôm qua` : `${clock} ngày ${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
  }
  /** What the control shows for a list: "loading", a list ("ok", "stale"), or the reason there is none. */
  function viewState(entry) {
    if (!entry || (entry.loading && !entry.models?.length)) return "loading";
    if ((entry.state === "ok" || entry.state === "stale") && entry.models.length) return entry.state;
    return ["not_configured", "bad_key", "no_credit"].includes(entry.state) ? entry.state : "unreachable";
  }
  /** "listed", "missing" (the provider no longer lists it), or "unknown" when the list cannot prove either. */
  function codeStateIn(entry, code) {
    if (!["ok", "stale"].includes(viewState(entry))) return "unknown";
    if (entry.models.some(model => model.id === code)) return "listed";
    return entry.truncated ? "unknown" : "missing";
  }
  /** How many times cheaper the fallback's listed input price is, from 5 times up; null when not or not known. */
  function cheaperTimes(primary, fallback) {
    const a = primary?.inputPerMillion, b = fallback?.inputPerMillion;
    return typeof a === "number" && typeof b === "number" && a > 0 && b > 0 && a / b >= 5 ? Math.round(a / b) : null;
  }
  const featureClass = feature => FEATURE_CLASS[feature] || "sensitive";
  const isPrivateTalk = feature => featureClass(feature) === "sensitive";
  /**
   * The data-class warning of one step, or null when the class is enough or not known.
   * The server skips a step for its data class only on routes with a step chain (runStepChain in model-router.ts). A plain
   * primary + fallback route still calls the provider, so there the text must say that the data is sent.
   */
  function classWarning({ provider, providerClass, feature, chained, receiver }) {
    const needed = featureClass(feature);
    if (RANK[providerClass] === undefined || RANK[providerClass] >= RANK[needed]) return null;
    const level = `${providerName(provider)} đang ở mức dữ liệu “${providerClass}”, tính năng này cần “${needed}”.`;
    const owner = "Mức dữ liệu do Owner tự đổi ở trang Nhà cung cấp; màn này không đổi hộ.";
    const what = needed === "sensitive" ? "tâm sự của người dùng" : "dữ liệu cá nhân của người dùng";
    return chained
      ? { chained, title: `Bước này sẽ bị bỏ qua: ${level} ${receiver ? `Người dùng thực nhận: ${providerName(receiver)}.` : "Không còn bước nào khác nhận được."}`,
        body: `Tính năng này gửi ${what}, nên chỉ nhà cung cấp được Owner cấp mức “${needed}” mới được nhận. ${owner}` }
      : { chained: false, title: `Bước này vẫn chạy, chưa bị chặn: ${level}`,
        body: `Tuyến một chính, một dự phòng chưa được máy chủ chặn theo mức dữ liệu, nên ${what} vẫn được gửi tới ${providerName(provider)}. ${owner}` };
  }
  /** Running chains whose first model step is skipped for its data class; private-talk features first. */
  function featuresOnFallback(routes, providers) {
    const row = name => providers.find(item => item.provider === name);
    const found = [];
    for (const route of routes) {
      const steps = (Array.isArray(route?.steps) ? route.steps : []).filter(step => PROVIDERS[step?.provider]);
      const first = row(steps[0]?.provider), needed = RANK[featureClass(route?.feature)];
      if (!first || !(RANK[first.allowedDataClass] < needed)) continue;
      const receiver = steps.slice(1).find(step => { const item = row(step.provider); return item && item.enabled && item.configured !== false && !item.circuitOpen && RANK[item.allowedDataClass] >= needed; });
      found.push({ feature: route.feature, provider: steps[0].provider, providerClass: first.allowedDataClass, receiver: receiver?.provider || null });
    }
    return found.sort((a, b) => Number(isPrivateTalk(b.feature)) - Number(isPrivateTalk(a.feature)));
  }

  // ---------- lists (browser memory only) ----------
  let owner = "", epoch = 0, wanted = new Set(), queued = false;
  const lists = new Map();
  const fields = new Map();
  let open = null, chosen = null;

  const text = (value, max) => typeof value === "string" ? value.slice(0, max) : "";
  const price = value => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
  /** One provider of the function's answer, or null when it does not have the agreed shape. */
  function cleanList(raw) {
    if (!raw || !PROVIDERS[raw.provider] || !STATES.includes(raw.state) || !Array.isArray(raw.models)) return null;
    const models = raw.models.filter(item => text(item?.id, 200)).map(item => ({
      id: text(item.id, 200), name: text(item.name, 200) || text(item.id, 200),
      contextWindow: Number.isInteger(item.contextWindow) && item.contextWindow > 0 ? item.contextWindow : null,
      inputPerMillion: price(item.inputPerMillion), outputPerMillion: price(item.outputPerMillion), isNew: item.isNew === true,
      retiresOn: /^\d{4}-\d{2}-\d{2}$/.test(item.retiresOn) ? item.retiresOn : null
    }));
    return { state: raw.state, fetchedAt: text(raw.fetchedAt, 40) || null, models, truncated: raw.truncated === true,
      suggested: (Array.isArray(raw.suggested) ? raw.suggested : []).filter(id => models.some(model => model.id === id)) };
  }
  function endpoint() {
    const base = typeof window.ENV?.SUPABASE_URL === "string" ? window.ENV.SUPABASE_URL.trim().replace(/\/$/, "") : "";
    return base ? `${base}/functions/v1/admin-ai-provider-models` : "";
  }
  const account = () => window.NilazaAdminSession?.userId || "";
  const scopeKey = () => `${account()}|${window.ENV?.SUPABASE_URL || ""}`;
  /** False while the session is being checked again (a hidden tab); clears the lists when account or server changed. */
  function scopeReady() {
    if (!account()) return false;
    if (owner !== scopeKey()) { lists.clear(); epoch++; owner = scopeKey(); }
    return true;
  }
  async function load(providers, refresh) {
    const version = epoch, at = Date.now();
    for (const provider of providers) lists.set(provider, { ...(lists.get(provider) || { state: "unreachable", models: [], suggested: [], fetchedAt: null, truncated: false }), loading: true, at });
    changed();
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let found = [];
    try {
      const response = await window.NilazaAdminRequest(`${endpoint()}?providers=${providers.join(",")}${refresh ? "&refresh=1" : ""}`,
        { method: "GET", headers: { "Content-Type": "application/json" }, signal: controller.signal }, "ai.read");
      const body = await response.json().catch(() => null);
      if (response.ok && body?.status === "ok" && Array.isArray(body.providers)) found = body.providers;
    } catch { /* no list: shown below as a state, never as a guess */ } finally { clearTimeout(timer); }
    if (version !== epoch) return;
    for (const provider of providers) {
      const clean = cleanList(found.find(item => item?.provider === provider)), old = lists.get(provider);
      // A list read earlier in this browser is still useful when the call fails now; it is marked as old.
      lists.set(provider, clean ? { ...clean, at, loading: false } : old?.models.length ? { ...old, state: "stale", loading: false } : { state: "unreachable", models: [], suggested: [], fetchedAt: null, truncated: false, at, loading: false });
    }
    changed();
  }
  function want(provider) {
    if (!PROVIDERS[provider]) return;
    wanted.add(provider);
    if (queued) return;
    queued = true;
    // One request for all fields of a page, after the host has finished rendering.
    queueMicrotask(() => {
      queued = false;
      const names = [...wanted]; wanted = new Set();
      if (typeof window.NilazaAdminRequest !== "function" || !endpoint()) {
        for (const name of names) if (!lists.has(name)) lists.set(name, { state: "unreachable", models: [], suggested: [], fetchedAt: null, truncated: false, at: Date.now(), loading: false });
        changed(); return;
      }
      if (!scopeReady()) return;
      const due = names.filter(name => { const entry = lists.get(name); return !entry || (!entry.loading && Date.now() - entry.at > CACHE_MS); });
      if (due.length) void load(due, false);
    });
  }
  function reload(provider) {
    if (typeof window.NilazaAdminRequest !== "function" || !endpoint() || !scopeReady() || lists.get(provider)?.loading) return;
    void load([provider], true);
  }
  function changed() {
    for (const id of [...fields.keys()]) redraw(id);
    window.dispatchEvent(new CustomEvent(CHANGED));
  }
  const find = (provider, code) => lists.get(provider)?.models.find(model => model.id === code) || null;

  // ---------- rendering ----------
  const CHIPS = { loading: "Đang lấy…", not_configured: "Chưa có khóa", bad_key: "Sai khóa", no_credit: "Hết tiền", stale: "Cũ", unreachable: "Chưa chọn được" };
  const chip = label => `<span class="a5-chip">${escape(label)}</span>`;
  const providersLink = label => `<a class="a5-link" href="#providers">${escape(label)}</a>`;
  const today = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; };
  const retireText = (day, tail) => day < today() ? `Nhà cung cấp báo đã ngừng từ ngày ${formatDay(day)}. Nên chọn model khác.` : `Nhà cung cấp báo sẽ ngừng ngày ${formatDay(day)}. ${tail}`;

  function rowsFor(field) {
    const entry = lists.get(field.provider);
    const inUse = [field.value, field.running].filter(Boolean);
    const suggested = [...new Set([...entry.suggested, ...inUse])].map(id => find(field.provider, id)).filter(Boolean);
    return { suggested, all: entry.models };
  }
  function visible(field) {
    const rows = rowsFor(field);
    return searchModels(open.tab === "all" ? rows.all : rows.suggested, open.query);
  }
  function optionHtml(field, model, index) {
    const selected = model.id === field.value;
    const tags = [model.id === field.running ? "Đang dùng" : "", model.isNew ? "Mới" : "", model.retiresOn ? `Sắp ngừng · ${formatDay(model.retiresOn)}` : ""].filter(Boolean);
    const unknown = model.contextWindow === null && model.inputPerMillion === null && model.outputPerMillion === null;
    return `<li role="option" id="${field.id}-o${index}" data-picker-option="${escape(model.id)}" aria-selected="${selected}" ${field.readonly ? 'aria-disabled="true"' : ""} ${index === open.active ? "data-active" : ""}>
      <span class="ck" aria-hidden="true">${selected ? "✓" : ""}</span>
      <span class="m"><span class="nm"><b>${escape(model.name)}</b>${tags.map(chip).join("")}</span>${model.name === model.id ? "" : `<span class="a5-id">${escape(model.id)}</span>`}</span>
      <span class="x"><span>Ngữ cảnh: <b>${escape(formatContext(model.contextWindow))}</b></span><span>Giá / 1 triệu token: <b>${escape(formatPrice(model.inputPerMillion, model.outputPerMillion))}</b></span></span>
      ${model.retiresOn ? `<span class="why">${escape(retireText(model.retiresOn, "Chọn được, nhưng nên có model thay thế trước ngày đó."))}</span>` : unknown ? '<span class="why">Nhà cung cấp không trả về ngữ cảnh và giá cho model này, nên để “không rõ” thay vì đoán.</span>' : ""}</li>`;
  }
  function listHtml(field) {
    const found = visible(field), rows = rowsFor(field), query = open.query.trim();
    if (open.active >= found.length) open.active = found.length ? 0 : -1;
    if (found.length) return `<ul class="a5-list" role="listbox" id="${field.id}-list" aria-label="Model của ${escape(providerName(field.provider))}">${found.map((model, index) => optionHtml(field, model, index)).join("")}</ul>`;
    const near = query ? nearestModel(rows.all, query) : null;
    return `<ul class="a5-list" role="listbox" id="${field.id}-list" aria-label="Model của ${escape(providerName(field.provider))}" hidden></ul>
      <div class="a5-msg"><div><b>${query ? `Không có model nào khớp “${escape(query)}”` : "Chưa có model gợi ý cho nhà cung cấp này"}</b><span>${query ? "Thử gõ ít chữ hơn, hoặc xem tab Tất cả." : "Xem tab Tất cả để chọn."}</span></div>
      <div class="act">${query ? '<button type="button" class="button ghost" data-picker-clear>Xóa tìm kiếm</button>' : ""}<button type="button" class="button ghost" data-picker-all>Xem tất cả (${rows.all.length})</button></div>
      ${near ? `<div class="a5-fix"><span>Có phải bạn muốn <b>${escape(near.name)}</b>?</span><button type="button" class="button ghost" data-picker-near="${escape(near.name)}">Tìm ${escape(near.name)}</button></div>` : ""}</div>`;
  }
  function messageHtml(field, view) {
    const name = escape(providerName(field.provider));
    const retry = '<button type="button" class="button ghost" data-picker-reload>Thử lại</button>';
    const message = {
      not_configured: [`Chưa có khóa của ${name} trên máy chủ`, "Vì vậy chưa lấy được danh sách model. Khóa do Owner đặt ở máy chủ; màn này không nhận và không hiện khóa.", providersLink("Mở trang Nhà cung cấp")],
      bad_key: [`${name} không nhận khóa hiện tại`, "Khóa có thể đã sai hoặc đã bị thu hồi. Model đang chạy thật có thể đang lỗi và rơi sang bước dự phòng.", retry + providersLink("Kiểm tra kết nối ở trang Nhà cung cấp")],
      no_credit: [`Tài khoản ${name} đã hết số dư`, `Nhà cung cấp không trả danh sách và có thể từ chối cả lượt gọi AI của người dùng. Nạp thêm ở ${name} rồi bấm Thử lại. Màn này không nạp tiền hộ.`, retry],
      unreachable: ["Chưa có danh sách để chọn", `Không gọi được ${name} và chưa có bản lưu. Bước này tạm không đổi được model. Model đang chạy vẫn giữ nguyên, các ô khác vẫn sửa được.`, retry],
      stale: [`Không gọi được ${name} lúc này`, "Đang hiện danh sách đã lưu. Có thể thiếu model mới; model đang chọn vẫn chọn lại được.", retry]
    }[view];
    return `<div class="a5-msg" data-kind="${view === "stale" ? "old" : "err"}" role="status"><div><b>${message[0]}</b><span>${message[1]}</span></div><div class="act">${message[2]}</div></div>`;
  }
  function popupHtml(field) {
    const entry = lists.get(field.provider), view = viewState(entry), name = escape(providerName(field.provider)), id = field.id;
    const hasList = view === "ok" || view === "stale", busy = Boolean(entry?.loading) || view === "loading";
    const rows = hasList ? rowsFor(field) : { suggested: [], all: [] };
    const title = view === "loading" ? `Đang lấy danh sách của ${name}…` : !hasList ? `Danh sách của ${name}` : view === "stale" ? `Danh sách đã lưu của ${name}`
      : field.readonly ? `Danh sách của ${name} (chỉ xem)` : open.query.trim() ? `Kết quả cho “${escape(open.query.trim())}”`
      : `Danh sách của ${name} · ${open.tab === "all" ? `${rows.all.length} model` : `${rows.suggested.length} model gợi ý`}`;
    const tab = (key, label, count) => `<button type="button" role="tab" id="${id}-tab-${key}" data-picker-tab="${key}" aria-selected="${open.tab === key}" aria-controls="${id}-body" tabindex="${open.tab === key ? 0 : -1}">${label} <span class="n">${count}</span></button>`;
    // tabindex="-1": a mouse press on a row must keep focus inside the picker. Without it the browser focuses the nearest
    // focusable ancestor (the Studio tab panel), the focusin rule below closes the list and the click is lost (29/12).
    return `<div class="a5-pop" role="dialog" tabindex="-1" id="${id}-pop" aria-label="Chọn model của ${name}">
      <div class="a5-pop__hd"><div class="a5-pop__ttl" data-picker-title>${title}</div>
        ${view === "stale" ? messageHtml(field, view) : ""}
        ${field.readonly && hasList ? '<p class="a5-view">Bạn chỉ xem danh sách. Chọn model và phát hành cần quyền quản lý AI.</p>' : ""}
        ${hasList ? `<label class="a5-lbl" for="${id}-q">Tìm theo tên hoặc mã</label>
        <input class="a5-in" id="${id}-q" type="text" role="combobox" autocomplete="off" spellcheck="false" aria-autocomplete="list" aria-expanded="true" aria-controls="${id}-list" ${open.active >= 0 ? `aria-activedescendant="${id}-o${open.active}"` : ""} placeholder="Ví dụ: sonnet" value="${escape(open.query)}" data-picker-search>
        <div class="a5-seg" role="tablist" aria-label="Nhóm model">${tab("suggested", "Gợi ý của Nilaza", rows.suggested.length)}${tab("all", "Tất cả", rows.all.length)}</div>` : ""}</div>
      <div id="${id}-body" class="a5-body" ${hasList ? `role="tabpanel" aria-labelledby="${id}-tab-${open.tab}"` : ""} data-picker-body>${hasList ? listHtml(field)
        : view === "loading" ? '<div role="status" class="a5-load"><span class="visually-hidden">Đang lấy…</span><div class="a5-sk" aria-hidden="true"><i></i><i></i></div><div class="a5-sk" aria-hidden="true"><i></i><i></i></div><p class="helper">Quá 8 giây, bạn sẽ thấy danh sách đã lưu hoặc nút “Thử lại”.</p></div>'
        : messageHtml(field, view)}</div>
      ${hasList ? '<p class="a5-legend"><b>Cách đọc các số.</b> <b>Ngữ cảnh</b> là lượng chữ model đọc được trong một lượt. <b>Token</b> là mẩu chữ mà model đếm. Giá là chi phí nhà vận hành, không phải giá gói của khách; đổi model không đổi giá hay hạn mức của khách.</p>' : ""}
      <div class="a5-foot"><span class="a5-foot__l">${busy ? "<span>Đang lấy…</span>" : entry?.fetchedAt ? `<span>Lấy lúc ${escape(formatTime(entry.fetchedAt))}</span>` : ""}<button type="button" class="a5-ref" data-picker-reload aria-disabled="${busy}" aria-busy="${busy}">Làm mới</button></span>${hasList ? "<span>Giá tham khảo, kiểm lại ở nhà cung cấp</span>" : ""}
        <button type="button" class="a5-ref" data-picker-close>Đóng</button></div></div>`;
  }
  function noteHtml(field) {
    const entry = lists.get(field.provider), view = viewState(entry), name = escape(providerName(field.provider));
    if (field.disabled) return field.help ? `<p class="a5-help">${escape(field.help)}</p>` : "";
    const state = codeStateIn(entry, field.value), model = find(field.provider, field.value);
    if (field.value && state === "missing") {
      return `<div class="a5-err" role="alert"><span>${chip("Không còn trong danh sách của nhà cung cấp")} Mã này không còn trong danh sách của ${name}. Chọn lại model trước khi phát hành.</span></div>
        ${field.readonly ? "" : '<div><button type="button" class="button ghost" data-picker-open>Chọn model khác</button></div>'}`;
    }
    if (view === "unreachable") return '<p class="a5-help">Chưa đổi được. Không có ô gõ mã, để tránh gõ sai.</p>';
    const done = chosen?.id === field.id && chosen.scope === field.scope && chosen.code === field.value ? `<p class="a5-ok">✓ Đã chọn ${escape(model?.name || field.value)}, chưa phát hành.</p>` : "";
    if (model?.retiresOn) {
      const other = entry.suggested.map(id => find(field.provider, id)).find(item => item && item.id !== model.id && !item.retiresOn);
      return `${done}<div class="a5-warn"><p><b>Model này ${model.retiresOn < today() ? "đã quá ngày ngừng" : "sắp ngừng ngày"} ${formatDay(model.retiresOn)}</b><br>Không chặn phát hành, nhưng nên chọn model thay thế sớm${other ? `, ví dụ ${escape(other.name)}` : ""}.</p>${field.readonly ? "" : '<div class="a5-warn__act"><button type="button" class="button ghost" data-picker-open="suggested">Xem gợi ý thay thế</button></div>'}</div>`;
    }
    if (done) return done;
    if (!field.value) return '<p class="a5-help">Chưa chọn model.</p>';
    return field.help ? `<p class="a5-help">${escape(field.help)}</p>` : "";
  }
  function inner(field) {
    const id = field.id, entry = lists.get(field.provider), view = viewState(entry), model = find(field.provider, field.value);
    const isOpen = open?.id === id, missing = Boolean(field.value) && !field.disabled && codeStateIn(entry, field.value) === "missing";
    const title = !field.value ? (field.disabled ? field.emptyText || "Không dùng" : "Chọn model") : missing ? "Không có tên dễ đọc vì mã đã bị gỡ" : model?.name || field.value;
    const label = !field.disabled && CHIPS[view] ? chip(CHIPS[view]) : "";
    return `<span class="a5-lbl${field.hideLabel ? " visually-hidden" : ""}" id="${id}-lb">${escape(field.label)}</span>
      <button type="button" class="a5-trig" id="${id}" value="${escape(field.value)}" data-picker-trigger aria-haspopup="dialog" aria-expanded="${isOpen}" ${isOpen ? `aria-controls="${id}-pop"` : ""} aria-labelledby="${id}-lb ${id}-nm" aria-describedby="${id}-note" ${missing ? "data-err" : ""} ${field.disabled ? "disabled" : ""} ${field.attrs || ""}>
        <span class="a5-trig__t" id="${id}-nm"><b>${escape(title)}</b>${field.value && title !== field.value ? `<span class="a5-id">${escape(field.value)}</span>` : ""}</span>${label}<span class="a5-caret" aria-hidden="true">▾</span></button>
      ${isOpen ? popupHtml(field) : ""}<div id="${id}-note" class="a5-notes">${noteHtml(field)}</div>`;
  }
  const box = id => document.querySelector(`[data-model-picker="${String(id).replace(/["\\]/g, "\\$&")}"]`);
  function redraw(id) {
    const field = fields.get(id), element = box(id);
    if (!element) { fields.delete(id); if (open?.id === id) open = null; return; }
    const focused = element.contains(document.activeElement) ? document.activeElement : null;
    const caret = focused?.matches("[data-picker-search]") ? [focused.selectionStart, focused.selectionEnd] : null;
    element.innerHTML = inner(field);
    if (!focused) return;
    const target = (focused.id && document.getElementById(focused.id)) || document.getElementById(open?.id === id ? `${id}-q` : id) || element.querySelector("[data-picker-close]");
    target?.focus();
    if (caret && target?.matches("[data-picker-search]")) target.setSelectionRange(...caret);
  }
  /** Only the list part, so the search field keeps its text, caret and IME state while typing. */
  function redrawList(field) {
    const element = box(field.id), input = element?.querySelector("[data-picker-search]");
    if (!input) return;
    element.querySelector("[data-picker-body]").innerHTML = listHtml(field);
    const name = providerName(field.provider), rows = rowsFor(field);
    element.querySelector("[data-picker-title]").textContent = open.query.trim() ? `Kết quả cho “${open.query.trim()}”` : `Danh sách của ${name} · ${open.tab === "all" ? `${rows.all.length} model` : `${rows.suggested.length} model gợi ý`}`;
    markActive(field);
  }
  function markActive(field) {
    const element = box(field.id), input = element?.querySelector("[data-picker-search]");
    element?.querySelectorAll("[data-picker-option]").forEach((item, index) => item.toggleAttribute("data-active", index === open.active));
    const active = document.getElementById(`${field.id}-o${open.active}`);
    if (active) { input?.setAttribute("aria-activedescendant", active.id); active.scrollIntoView?.({ block: "nearest" }); }
    else input?.removeAttribute("aria-activedescendant");
  }

  // ---------- behaviour ----------
  function show(id, tab) {
    const field = fields.get(id);
    if (!field || field.disabled) return;
    const before = open?.id;
    const entry = lists.get(field.provider), hasList = ["ok", "stale"].includes(viewState(entry));
    open = { id, query: "", tab: tab || (hasList && !rowsFor(field).suggested.length ? "all" : "suggested"), active: -1 };
    if (hasList) open.active = Math.max(0, visible(field).findIndex(model => model.id === field.value));
    if (before && before !== id) redraw(before);
    want(field.provider);
    redraw(id);
    (document.getElementById(`${id}-q`) || box(id)?.querySelector("[data-picker-close]"))?.focus();
    if (hasList) markActive(field);
  }
  function hide(focus) {
    if (!open) return;
    const { id } = open;
    open = null;
    redraw(id);
    if (focus) document.getElementById(id)?.focus();
  }
  function choose(field, code) {
    if (field.readonly || field.disabled || !find(field.provider, code)) return;
    const same = field.value === code;
    if (!same) { field.value = code; chosen = { id: field.id, scope: field.scope, code }; }
    hide(true);
    if (same) return;
    document.getElementById(field.id)?.dispatchEvent(new Event("change", { bubbles: true }));
    // The host has usually rendered the page again.
    document.getElementById(field.id)?.focus();
  }
  const fieldOf = target => fields.get(target?.closest?.("[data-model-picker]")?.dataset.modelPicker);

  document.addEventListener("click", event => {
    const field = fieldOf(event.target), hit = selector => event.target.closest?.(selector);
    if (!field) { if (open && event.target.isConnected) hide(false); return; }
    if (hit("[data-picker-trigger]")) { if (open?.id === field.id) hide(true); else show(field.id); return; }
    const opener = hit("[data-picker-open]");
    if (opener) { show(field.id, opener.dataset.pickerOpen || undefined); return; }
    if (hit("[data-picker-reload]")) { reload(field.provider); return; }
    if (open?.id !== field.id) return;
    if (hit("[data-picker-close]") || hit(".a5-link")) { hide(Boolean(hit("[data-picker-close]"))); return; }
    const option = hit("[data-picker-option]");
    if (option) { choose(field, option.dataset.pickerOption); return; }
    const tab = hit("[data-picker-tab]");
    if (tab) { switchTab(field, tab.dataset.pickerTab); return; }
    if (hit("[data-picker-all]")) { open.query = searchModels(rowsFor(field).all, open.query).length ? open.query : ""; switchTab(field, "all"); document.getElementById(`${field.id}-q`)?.focus(); return; }
    const near = hit("[data-picker-near]");
    if (near || hit("[data-picker-clear]")) {
      open.query = near ? near.dataset.pickerNear : "";
      if (near) open.tab = "all";
      open.active = 0; redraw(field.id); document.getElementById(`${field.id}-q`)?.focus(); markActive(field);
    }
  });
  function switchTab(field, tab) {
    open.tab = tab; open.active = 0;
    redraw(field.id); markActive(field);
  }
  document.addEventListener("input", event => {
    const field = event.target.matches?.("[data-picker-search]") && fieldOf(event.target);
    if (!field || open?.id !== field.id) return;
    event.stopPropagation();
    open.query = event.target.value.slice(0, 100); open.active = 0;
    redrawList(field);
  }, true);
  // The search text is not a setting: hosts must not see its change event.
  document.addEventListener("change", event => { if (event.target.matches?.("[data-picker-search]")) event.stopPropagation(); }, true);
  // Capture phase: the Studio page has its own document-wide arrow keys for role="tab" and its own Escape and Enter.
  document.addEventListener("keydown", event => {
    const field = fieldOf(event.target);
    if (!field || event.isComposing) return;
    const stop = () => { event.preventDefault(); event.stopPropagation(); };
    if (open?.id !== field.id) {
      if (event.target.matches("[data-picker-trigger]") && ["ArrowDown", "ArrowUp"].includes(event.key)) { stop(); show(field.id); }
      return;
    }
    if (event.key === "Escape") { stop(); hide(true); return; }
    if (event.target.matches("[data-picker-tab]")) {
      if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
        stop();
        const next = event.key === "Home" ? "suggested" : event.key === "End" ? "all" : open.tab === "all" ? "suggested" : "all";
        switchTab(field, next); document.getElementById(`${field.id}-tab-${next}`)?.focus();
      }
      return;
    }
    if (!event.target.matches("[data-picker-search]")) return;
    const found = visible(field);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      stop();
      if (found.length) { open.active = (open.active + (event.key === "ArrowDown" ? 1 : -1) + found.length) % found.length; markActive(field); }
    } else if (event.key === "Enter") { stop(); if (found[open.active]) choose(field, found[open.active].id); }
  }, true);
  document.addEventListener("focusin", event => { if (open && fieldOf(event.target)?.id !== open.id) hide(false); });

  window.NilazaModelPicker = Object.freeze({
    CHANGED, FALLBACK_ADVICE, FALLBACK_LOG, FEATURE_CLASS, RANK, PROVIDERS,
    searchModels, nearestModel, formatPrice, formatContext, formatTime, viewState, codeStateIn, cheaperTimes, classWarning, featuresOnFallback,
    featureClass, isPrivateTalk, providerName, cleanList,
    /**
     * Markup of one model field. id, label and attrs must be the host's own trusted text; provider and value are escaped.
     * running: the code that is live now; scope: what the choice belongs to (a feature), for fields that reuse one id; readonly: may open and read the list only; disabled: no provider or the page is busy.
     */
    html(options) {
      const field = { id: String(options.id), provider: String(options.provider || ""), value: String(options.value || ""), running: String(options.running || ""), label: options.label || "Model",
        help: options.help || "", hideLabel: options.hideLabel === true, readonly: options.readonly === true, disabled: options.disabled === true, attrs: options.attrs || "", emptyText: options.emptyText || "", scope: options.scope || "" };
      fields.set(field.id, field);
      if (open?.id === field.id && field.disabled) open = null;
      if (!field.disabled) want(field.provider);
      return `<div class="a5-f" data-model-picker="${escape(field.id)}">${inner(field)}</div>`;
    },
    /** Read the lists of these providers when they are not in memory yet. */
    ensure(providers) { providers.forEach(want); },
    codeState: (provider, code) => codeStateIn(lists.get(provider), code),
    model: (provider, code) => find(provider, code),
    isListed: (provider, code) => Boolean(find(provider, code)),
    /** The first suggested code of a provider whose list is in memory, else "". */
    firstSuggestion: provider => lists.get(provider)?.suggested[0] || "",
    /** After a publish the "chưa phát hành" line is no longer true. */
    settle() { chosen = null; },
    clear() { epoch++; owner = ""; lists.clear(); open = null; chosen = null; for (const id of [...fields.keys()]) redraw(id); }
  });
})();
