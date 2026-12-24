(function () {
  let client;
  let generation = 0;
  let pending = null;
  let authStatus = "checking";
  const transportConfig = Object.freeze({
    url: window.ENV?.SUPABASE_URL || "",
    key: window.ENV?.SUPABASE_ANON_KEY || ""
  });
  let transportInvalidated = false;
  let transportOrigin = "";
  try { transportOrigin = new URL(transportConfig.url).origin; } catch { /* invalid configuration cannot authorize */ }
  Object.defineProperty(window, "NilazaAdminTransportTarget", { value: transportOrigin, writable: false, configurable: false });
  function requireTransport() {
    if (!transportInvalidated && transportOrigin && window.ENV?.SUPABASE_URL === transportConfig.url
      && window.ENV?.SUPABASE_ANON_KEY === transportConfig.key) return;
    if (!transportInvalidated) {
      transportInvalidated = true;
      generation++;
      pending = null;
      clear();
      window.NilazaClearSensitiveAdminState?.();
    }
    showStatus("target-changed");
    throw Error("Admin backend configuration changed; reload required");
  }
  function showStatus(status) {
    authStatus = status;
    const panel = document.getElementById?.("workspace-auth-status");
    if (!panel) return;
    panel.querySelector("p").textContent = status === "target-changed"
      ? "Cấu hình backend đã thay đổi. Tải lại trang để kết nối đúng môi trường. / Backend configuration changed. Reload to reconnect."
      : status === "checking"
      ? "Đang xác minh quyền truy cập… / Checking access…"
      : "Chưa thể xác minh phiên hoặc quyền truy cập. / Unable to verify session or access.";
    panel.querySelector("button").disabled = status === "checking";
    panel.querySelector("button").textContent = status === "target-changed" ? "Tải lại / Reload" : "Thử lại / Retry";
  }
  function mountStatus() {
    if (!document.body || document.getElementById("workspace-auth-status")) return;
    const panel = document.createElement("section");
    panel.id = "workspace-auth-status";
    panel.setAttribute("role", "status");
    panel.setAttribute("aria-live", "polite");
    const message = document.createElement("p");
    const retry = document.createElement("button");
    retry.type = "button"; retry.textContent = "Thử lại / Retry";
    retry.addEventListener("click", () => { if (authStatus === "target-changed") window.location.reload(); else void refresh(); });
    const login = document.createElement("a");
    login.href = "./index.html#login"; login.target = "_top";
    login.textContent = "Về đăng nhập / Sign in";
    panel.append(message, retry, login); document.body.append(panel);
    showStatus(authStatus);
  }
  const requiredCapabilitiesByEntry = {
    "ai-studio.html": "ai.read",
    "overview.html": "hub.read",
    "timeline.html": "hub.read",
    "team.html": "roles.manage",
    "content.html": "content.read",
    "growth.html": "overview.read"
  };
  const entry = location.pathname.split("/").pop();
  const required = requiredCapabilitiesByEntry[entry] || "content.read";
  function clear() {
    window.NilazaAdminSession = null;
    document.documentElement.dataset.adminAuthorized = "false";
  }
  let verifiedScope = null;
  function refresh() {
    try { requireTransport(); } catch { return Promise.resolve(null); }
    if (pending) return pending;
    const current = ++generation;
    // Keep the already-authorized DOM visible while a foreground refresh runs.
    // Hiding it on focus cancels the very click that focused the iframe.
    // Action authority is invalidated immediately; every action awaits refresh.
    window.NilazaAdminSession = null;
    showStatus("checking");
    let timer;
    const check = (async () => {
      client ??= window.supabase.createClient(transportConfig.url, transportConfig.key);
      const { data: { user }, error } = await client.auth.getUser();
      requireTransport();
      if (error || !user) return null;
      const session = await window.NilazaAccess.load(client, user);
      requireTransport();
      return window.NilazaAccess.can(session, required) ? session : null;
    })();
    const operation = Promise.race([check, new Promise(resolve => { timer = setTimeout(() => resolve(null), 12000); })])
      .catch(() => null).then(session => {
        if (current !== generation) return null;
        if (session && !document.hidden) {
          window.NilazaAdminSession = session;
          const nextScope = JSON.stringify([session.userId, [...(session.capabilities || [])].sort()]);
          if (verifiedScope && verifiedScope !== nextScope) window.NilazaClearSensitiveAdminState?.();
          verifiedScope = nextScope;
          document.documentElement.dataset.adminAuthorized = "true";
        } else { clear(); verifiedScope = null; window.NilazaClearSensitiveAdminState?.(); showStatus("error"); }
        return session;
      }).finally(() => {
        clearTimeout(timer);
        if (pending === operation) pending = null;
      });
    pending = operation;
    return operation;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountStatus, { once: true });
  else if (document.body) mountStatus();
  window.NilazaRequireCapability = async capability => window.NilazaAccess.can(await refresh(), capability);
  // A rule is one capability, or alternatives separated by "|" where each alternative needs every
  // capability joined by "+" (e.g. "ai.manage|ai.read+content.draft"). Callers must pass the exact rule.
  const satisfiesRule = (access, rule) => rule.split("|").some(option => option.split("+").every(cap => window.NilazaAccess.can(access, cap)));
  // Workspace actions reuse the signed-in Supabase session instead of asking
  // an owner to paste a bearer token into the static console. The capability
  // is refreshed immediately before each request so revocation takes effect
  // without a page reload.
  window.NilazaAdminRequest = async (url, init = {}, capability) => {
    requireTransport();
    // Never forward the owner's token to an editable/persisted arbitrary URL.
    const base = new URL(transportConfig.url);
    const target = new URL(url);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
    const method = (init.method || "GET").toUpperCase();
    const endpoints = {
      "/functions/v1/admin-ai-council-config": { GET: "ai.read", POST: "ai.manage" },
      "/functions/v1/admin-model-router-config": { GET: "ai.read", POST: "ai.manage" },
      "/functions/v1/admin-model-campaigns": { GET: "ai.read", POST: "ai.manage" },
      "/functions/v1/admin-astrology-prompt-config": { GET: "ai.read", POST: "ai.manage" },
      "/functions/v1/admin-ai-trace-qa-payload": { POST: "roles.manage" },
      "/functions/v1/admin-documentation": { GET: "ai.read" },
      // Admin A6 eval runs (the function checks the same rule with the caller's session).
      "/functions/v1/admin-ai-eval-run": { POST: "ai.manage|ai.read+content.draft" },
      "/functions/v1/admin-ai-provider-probe": { POST: "ai.manage" },
      "/functions/v1/admin-ai-provider-models": { GET: "ai.read" },
      // Thành viên & quyền (14/11): the function checks roles.manage with the caller's session before inviting.
      "/functions/v1/admin-team-invite": { POST: "roles.manage" }
    };
    const requiredCapability = endpoints[target.pathname]?.[method];
    // Model lists (24/12) is the only endpoint with a query: known provider names and an optional refresh, nothing else.
    const queryAllowed = target.search === "" || (target.pathname === "/functions/v1/admin-ai-provider-models"
      && /^\?providers=(?:openrouter|anthropic|gemini|openai|deepseek)(?:,(?:openrouter|anthropic|gemini|openai|deepseek)){0,4}(?:&refresh=1)?$/.test(target.search));
    if ((!local && base.protocol !== "https:") || !["https:", "http:"].includes(base.protocol)
      || base.username || base.password || base.search || base.hash || base.pathname !== "/"
      || target.origin !== base.origin || target.username || target.password || !queryAllowed || target.hash
      || !requiredCapability || capability !== requiredCapability) {
      throw Error("Untrusted admin endpoint");
    }
    const access = await refresh();
    requireTransport();
    const accessGeneration = generation;
    if (!access || !satisfiesRule(access, requiredCapability)) {
      throw Error("Admin permission denied");
    }
    const { data: { session } = {}, error } = await client.auth.getSession();
    requireTransport();
    if (error || !session?.access_token || session.user?.id !== access.userId
      || generation !== accessGeneration || window.NilazaAdminSession !== access) {
      throw Error("Admin session unavailable");
    }
    const headers = new Headers(init.headers || {});
    headers.set("Authorization", `Bearer ${session.access_token}`);
    if (transportConfig.key) headers.set("apikey", transportConfig.key);
    const response = await fetch(target.href, { ...init, method, headers, redirect: "error", credentials: "omit" });
    requireTransport();
    return response;
  };
  // AI observability and feedback review use the same refreshed session and
  // capability boundary as Edge Function requests. Keep the RPC allowlist
  // narrow so an iframe cannot turn the helper into a generic data browser.
  const allowedAdminRpcs = {
    get_ai_trace_runs: "ai.read",
    get_ai_trace_detail: "ai.read",
    search_ai_trace_runs: "ai.read",
    get_ai_admin_audit_events: "ai.read",
    get_ai_feedback_inbox: "safety.review",
    review_ai_feedback: "safety.review",
    get_ai_feature_switches: "ai.read",
    set_ai_feature_switch: "ai.manage",
    // Versioned AI feature settings (A4, migrations 20261113090100 + 20261113090200); the RPCs check the same rule.
    // Owner decision 13/11: editors (ai.read + content.draft) save drafts; only ai.manage publishes.
    get_ai_feature_configs: "ai.read",
    save_ai_feature_config_draft: "ai.manage|ai.read+content.draft",
    publish_ai_feature_config: "ai.manage",
    // Prompt versions (A5, migration 20261113095000); the RPCs check the same rules. Editors save drafts, ai.manage publishes.
    list_prompt_versions: "ai.read",
    save_prompt_draft: "ai.manage|ai.read+content.draft",
    publish_prompt_version: "ai.manage",
    // AI providers (A7, migration 20261113140100). The key-check recorder is service-role only and never listed here.
    list_ai_providers: "ai.read",
    set_ai_provider: "ai.manage",
    // Data blocks sent to the model per feature (Owner request 14/11, migration 20261114090200); the RPCs check the
    // same rules. Editors save drafts, ai.manage publishes. A config can only send less than the code defaults.
    get_ai_context_configs: "ai.read",
    save_ai_context_config_draft: "ai.manage|ai.read+content.draft",
    publish_ai_context_config: "ai.manage",
    get_ai_persona_model_tiers: "ai.read",
    save_ai_persona_model_tiers_draft: "ai.manage|ai.read+content.draft",
    publish_ai_persona_model_tiers: "ai.manage",
    // Tier router, observation stage (migration 20261218090000): setting Draft -> Publish and aggregate results.
    get_ai_persona_router_observe: "ai.read",
    save_ai_persona_router_observe_draft: "ai.manage|ai.read+content.draft",
    publish_ai_persona_router_observe: "ai.manage",
    get_ai_persona_router_observe_results: "ai.read",
    // Free / Premium per on-device feature (Owner decision 27/11, migration 20261127090000); the RPCs check the same
    // rules. Editors save drafts; only ai.manage publishes or rolls back. The audience RPC returns counts only.
    get_feature_access_configs: "ai.read",
    save_feature_access_draft: "ai.manage|ai.read+content.draft",
    publish_feature_access_config: "ai.manage",
    rollback_feature_access_config: "ai.manage",
    get_feature_access_audience: "ai.read",
    // Minimum app version (Owner decision 28/11, migration 20261128090000); the RPCs check the same rules.
    get_app_release_policies: "ai.read",
    set_app_release_policy: "ai.manage",
    get_growth_waitlist_overview: "overview.read",
    // AI cost by feature (P1-C, migration 20261115120000); aggregates only, the RPC checks ai.read itself.
    get_ai_cost_summary: "ai.read",
    // Per-item content drafts and publish (A3, migration 20261113100000); the RPCs check the same capabilities.
    // Owner decision 6: editors (content.draft) save, restore and discard drafts; only content.publish publishes.
    list_content_item_drafts: "content.read",
    list_content_item_history: "content.read",
    save_content_item_draft: "content.draft",
    restore_content_item_version: "content.draft",
    discard_content_item_draft: "content.draft",
    publish_content_items: "content.publish",
    // Staff action timeline (A3, migration 20261113100100).
    get_admin_timeline: "hub.read",
    // Evals and the release gate (A6, migration 20261113110000). Editors save sets, run and score; only ai.manage
    // publishes or bypasses the quality layer. The RPCs check the same rules.
    list_ai_eval_sets: "ai.read",
    save_ai_eval_set: "ai.manage|ai.read+content.draft",
    list_ai_eval_runs: "ai.read",
    get_ai_eval_run: "ai.read",
    score_ai_eval_result: "ai.manage|ai.read+content.draft",
    get_ai_eval_gate: "ai.read",
    list_ai_release_gate_pending: "ai.read",
    publish_ai_feature_config_bypass: "ai.manage",
    publish_prompt_version_bypass: "ai.manage",
    // Feedback triage (A6, migration 20261113110100).
    review_ai_feedback_v2: "safety.review",
    list_ai_feedback_assignees: "safety.review",
    // Thành viên & quyền (14/11, migration 20261114090000). Owner only; the RPCs refuse self changes and the last owner.
    // The invite RPCs are service-role only and never listed here.
    list_admin_team: "roles.manage",
    get_admin_role_matrix: "roles.manage",
    set_admin_member_role: "roles.manage",
    revoke_admin_member: "roles.manage",
    // Sự kiện mở quyền (Owner decision 06/12, migration 20261206090000); the RPCs check the same rules. Editors save
    // and delete drafts; only ai.manage schedules, ends early, cancels or sets the maximum length.
    get_access_events: "ai.read",
    save_access_event: "ai.manage|ai.read+content.draft",
    delete_access_event_draft: "ai.manage|ai.read+content.draft",
    schedule_access_event: "ai.manage",
    end_access_event_early: "ai.manage",
    cancel_access_event: "ai.manage",
    set_access_event_max_days: "ai.manage"
  };
  window.NilazaAdminRpc = async (name, params = {}, capability) => {
    requireTransport();
    const requiredCapability = Object.prototype.hasOwnProperty.call(allowedAdminRpcs, name)
      ? allowedAdminRpcs[name]
      : undefined;
    if (!requiredCapability || capability !== requiredCapability) throw Error("Untrusted admin RPC");
    const access = await refresh();
    requireTransport();
    const accessGeneration = generation;
    if (!access || !satisfiesRule(access, requiredCapability)) throw Error("Admin permission denied");
    const { data, error, status } = await client.rpc(name, params);
    requireTransport();
    if (error || accessGeneration !== generation || window.NilazaAdminSession !== access) {
      // Callers get a fixed message plus the database/PostgREST code, never the raw server text.
      // missingFunction: the RPC is not on this database yet (migration not applied).
      const code = typeof error?.code === "string" ? error.code.slice(0, 16) : "";
      const missingFunction = Boolean(error) && (code === "PGRST202" || code === "42883" || status === 404
        || /could not find the function/i.test(String(error?.message || "")));
      // Only our own fixed error words and their problem codes pass through (access events), never other server text.
      const rawMessage = typeof error?.message === "string" ? error.message : "";
      const rawDetails = typeof error?.details === "string" ? error.details : "";
      const serverMessage = /^(invalid_access_event|access_event_[a-z_]+)$/.test(rawMessage) ? rawMessage : "";
      const serverDetails = serverMessage && /^[a-z_, ]{1,1000}$/.test(rawDetails) ? rawDetails : "";
      throw Object.assign(Error("Admin session unavailable"), { code, missingFunction, serverMessage, serverDetails });
    }
    return data;
  };
  window.NilazaAdminSessionPromise = refresh().then(session => {
    if (!session && window.top === window.self) window.location.replace("./index.html#login");
    return session;
  });
  window.addEventListener("focus", () => { void refresh(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      // Action authority is withdrawn while the tab is hidden, but the page is NOT wiped: the Owner switching tabs
      // must not lose what was typed or re-render the page. Coming back, refresh() re-verifies and clears the page
      // itself when the account or its capabilities changed or the check fails.
      generation++;
      pending = null;
      window.NilazaAdminSession = null;
      showStatus("checking");
    }
    else void refresh();
  });
})();
