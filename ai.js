/* ============================================================
   Story Bible Builder — the AI panel (ai.js)
   ------------------------------------------------------------
   A side drawer on the builder page. The writer talks to Claude
   about the page they are on; when the model has something
   concrete it offers CARDS, and nothing enters the bible until
   the writer presses Accept on a card.

   Bring your own key: the writer pastes their own Anthropic API key.
   It is kept in this browser only (localStorage) and sent only to
   api.anthropic.com. They pay for their own usage; the site pays
   nothing and sees nothing.

   This file talks to the bible only through window.SBB (app.js):
     SBB.where()        what page and section are open
     SBB.context(scope) the page's text ("page") or the whole bible ("all"), and the fields it can write to
     SBB.apply(card)    write one accepted card

   Counting (numbers only, no names): two GoatCounter events,
   "ai-used" when a message is sent and "ai-interest" when someone
   presses "I'd use this if it were built in".
   ============================================================ */
(function () {
  const PROV_KEY = "sbb-ai-provider", SCOPE_KEY = "sbb-ai-scope";
  /* The providers. Each is a pay-as-you-go API key from the company's developer site;
     a chat subscription (Claude Max, ChatGPT Plus, SuperGrok, Gemini Advanced) is a
     different product and does not include one. Default models: change here when newer ones ship. */
  const PROVIDERS = {
    anthropic: { name: "Anthropic (Claude)", model: "claude-sonnet-5-5", prefix: "sk-ant", where: "console.anthropic.com → API keys", url: "https://api.anthropic.com/v1/messages", kind: "anthropic", note: "Follows the card format most reliably; the default." },
    openai:    { name: "OpenAI (ChatGPT's models)", model: "gpt-5", prefix: "sk-", where: "platform.openai.com → API keys", url: "https://api.openai.com/v1/chat/completions", kind: "openai" },
    xai:       { name: "xAI (Grok)", model: "grok-4", prefix: "xai-", where: "console.x.ai → API keys", url: "https://api.x.ai/v1/chat/completions", kind: "openai" },
    google:    { name: "Google (Gemini)", model: "gemini-2.5-pro", prefix: "AIza", where: "aistudio.google.com → Get API key", url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", kind: "openai" }
  };
  const provId = () => get(PROV_KEY, "anthropic");
  const prov = () => PROVIDERS[provId()] || PROVIDERS.anthropic;
  const KEYOF = (id) => "sbb-ai-key-" + id, MODELOF = (id) => "sbb-ai-model-" + id;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const count = (name) => { try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: name, title: name, event: true }); } catch (e) {} };

  let history = [];   // [{role, content}] for the current conversation; reset when the page changes
  let lastCategory = null;

  /* ---------- the drawer ---------- */
  const drawer = document.createElement("aside");
  drawer.className = "ai"; drawer.hidden = true; drawer.setAttribute("aria-label", "Ask AI about this page");
  drawer.innerHTML = `
    <header><h3>Ask AI</h3><span class="aiwhere" id="aiWhere"></span><span class="aiwho" id="aiWho"></span><button class="ghost" id="aiClose" title="Close">×</button></header>
    <section class="aisetup" id="aiSetup">
      <p>This lets you talk a page through with an AI model and accept its suggestions one card at a time. It runs on <strong>your own API key</strong>, which stays in this browser and is sent only to the company you choose. You pay for what you use (a conversation is usually a few cents); this site pays nothing and sees nothing.</p>
      <label class="label" for="aiProv">Provider</label>
      <select id="aiProv">${Object.entries(PROVIDERS).map(([id, p]) => `<option value="${id}">${esc(p.name)}</option>`).join("")}</select>
      <div class="hint" id="aiProvNote"></div>
      <div class="hint"><a id="aiKeyHelp" href="guide.html#keys" target="_blank" rel="noopener">How to get a key, and what it does →</a></div>
      <label class="label" for="aiKey">API key</label>
      <input type="password" id="aiKey" placeholder="" autocomplete="off">
      <div class="hint" id="aiKeyNote"></div>
      <div class="hint">An API key is separate from a chat subscription (Claude Max, ChatGPT Plus, SuperGrok, Gemini Advanced do not include one). You can remove it here any time.</div>
      <div class="toolbar"><button class="primary" id="aiSave">Use this key</button><button class="ghost" id="aiInterest" title="Counts one anonymous vote; no name, no email">I'd use this if it were built in</button></div>
      <div class="hint" id="aiInterestNote"></div>
    </section>
    <section class="aichat" id="aiChat" hidden>
      <div class="aiopts">
        <label class="chk" title="Off: it reads only the page you are on. On: the whole bible, which costs more per message."><input type="checkbox" id="aiScope"> Read the whole bible</label>
        <span class="spacer"></span>
        <button class="ghost small" id="aiSwitch" title="Change provider">Provider…</button>
        <input type="text" id="aiModel" class="aimodel" title="Model name; leave as is unless you know you want another" aria-label="Model">
        <button class="ghost small" id="aiForget" title="Remove the key from this browser">Forget key</button>
      </div>
      <div class="ailog" id="aiLog"></div>
      <form class="aiask" id="aiForm"><textarea id="aiInput" rows="3" placeholder="Ask about this page, or say what you are trying to work out…"></textarea><div class="toolbar"><span class="hint" id="aiStatus"></span><span class="spacer"></span><button class="primary" type="submit" id="aiSend">Send</button></div></form>
    </section>`;
  document.body.appendChild(drawer);

  /* the button in the project tools */
  const tools = $("projectTools");
  const openBtn = document.createElement("button"); openBtn.id = "aiBtn"; openBtn.className = "outline"; openBtn.textContent = "Ask AI";
  if (tools) tools.insertBefore(openBtn, $("compileBtn"));

  function provUi() {
    const p = prov(); $("aiProv").value = provId();
    $("aiProvNote").textContent = (p.note ? p.note + " " : "") + "Default model: " + p.model + ".";
    $("aiKey").placeholder = p.prefix + "…"; $("aiKeyNote").textContent = "Get one at " + p.where + ".";
    $("aiKeyHelp").href = "guide.html#key-" + provId();
    $("aiModel").value = get(MODELOF(provId()), p.model);
    $("aiWho").textContent = p.name.replace(/ \(.*\)/, "");
  }
  function show(on) {
    drawer.hidden = !on; document.body.classList.toggle("ai-open", on);
    if (on) { refreshHeading(); provUi(); const has = !!get(KEYOF(provId()), ""); $("aiSetup").hidden = has; $("aiChat").hidden = !has; (has ? $("aiInput") : $("aiKey")).focus(); }
  }
  $("aiProv").addEventListener("change", () => { set(PROV_KEY, $("aiProv").value); history = []; $("aiLog").innerHTML = ""; provUi(); });
  openBtn.addEventListener("click", () => show(drawer.hidden));
  $("aiClose").addEventListener("click", () => show(false));
  $("aiSave").addEventListener("click", () => { const k = $("aiKey").value.trim(), p = prov(); if (!k.startsWith(p.prefix)) return note(`That does not look like a key for ${p.name} (they start with ${p.prefix}).`); set(KEYOF(provId()), k); $("aiKey").value = ""; show(true); });
  $("aiForget").addEventListener("click", () => { try { localStorage.removeItem(KEYOF(provId())); } catch (e) {} history = []; $("aiLog").innerHTML = ""; show(true); });
  $("aiInterest").addEventListener("click", () => { if (get("sbb-ai-voted", "")) return note("Counted already. Thank you."); set("sbb-ai-voted", "1"); count("ai-interest"); note("Counted. Thank you; the more who ask, the sooner it is built in."); });
  $("aiModel").addEventListener("change", () => set(MODELOF(provId()), $("aiModel").value.trim() || prov().model));
  $("aiSwitch").addEventListener("click", () => { $("aiSetup").hidden = false; $("aiChat").hidden = true; $("aiProv").focus(); });
  $("aiScope").checked = get(SCOPE_KEY, "page") === "all";
  $("aiScope").addEventListener("change", () => set(SCOPE_KEY, $("aiScope").checked ? "all" : "page"));
  function note(t) { $("aiInterestNote").textContent = t; }

  function refreshHeading() {
    if (!window.SBB) return;
    const w = SBB.where(); $("aiWhere").textContent = `${w.category} › ${w.group}`;
    if (lastCategory && lastCategory !== w.categoryId) { history = []; $("aiLog").innerHTML = `<div class="aimsg sys">New page: ${esc(w.category)}. The conversation starts fresh here.</div>`; }
    lastCategory = w.categoryId;
  }
  /* keep the heading current as the writer moves around */
  new MutationObserver(() => { if (!drawer.hidden) refreshHeading(); }).observe($("panel"), { childList: true });

  /* ---------- talking to the model ---------- */
  function systemPrompt(ctx, w) {
    const targets = ctx.targets.map(t => `- group "${t.group}" (${t.title}, ${t.kind}${t.nameField ? `, sheets named by field "${t.nameField}"` : ""}): fields ${t.fields.map(f => `${f.id}="${f.label}"`).join(", ")}`).join("\n");
    return `You are a story-development collaborator inside the Story Bible Builder, helping a writer fill the "${ctx.categoryTitle}" page of a ${w.medium} bible titled "${w.title}".

Work the way a good editor does: ask what they are trying to work out, offer two or three concrete possibilities rather than one, keep to what their material already establishes, and do not invent facts about their story as if settled. Short replies. Match the register of their own writing.

When you have something concrete the writer might want to keep, offer it as cards. A card targets one field on this page. Put cards in a single JSON block at the end of your reply, fenced with \`\`\`cards … \`\`\`, shaped as:
{"cards":[{"group":"<group id>","sheet":"<sheet name or null for a form group>","field":"<field id>","value":"<the text>","why":"<one line>"}]}
Only use group and field ids from this list; for a sheets group, "sheet" is the name (new names create a new sheet). Offer cards only when asked or when the writer has clearly settled on something; never more than three at once. The writer accepts or dismisses each card; nothing is saved otherwise.

Fields on this page:
${targets}

The writer's material follows. Treat it as theirs: quote it, build on it, do not rewrite it unasked.

=== MATERIAL ===
${ctx.text.trim() || "(this page is empty so far)"}
=== END ===`;
  }
  /* one call, two wire formats: Anthropic's messages API, and the OpenAI-style chat API that xAI and Google also speak */
  async function callModel(system, messages) {
    const p = prov(), key = get(KEYOF(provId()), ""), model = get(MODELOF(provId()), p.model);
    let r;
    if (p.kind === "anthropic") {
      r = await fetch(p.url, { method: "POST", headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model, max_tokens: 1200, system, messages }) });
      if (!r.ok) { const err = await r.json().catch(() => ({})); throw new Error((err.error && err.error.message) || `HTTP ${r.status}`); }
      const data = await r.json();
      return { text: (data.content || []).filter(c => c.type === "text").map(c => c.text).join("\n"), tokens: data.usage ? data.usage.input_tokens + data.usage.output_tokens : null };
    }
    r = await fetch(p.url, { method: "POST", headers: { "content-type": "application/json", "authorization": "Bearer " + key },
      body: JSON.stringify({ model, max_tokens: 1200, messages: [{ role: "system", content: system }].concat(messages) }) });
    if (!r.ok) { const err = await r.json().catch(() => ({})); throw new Error((err.error && (err.error.message || err.error)) || `HTTP ${r.status}`); }
    const data = await r.json();
    return { text: ((data.choices || [])[0] || {}).message ? data.choices[0].message.content || "" : "", tokens: data.usage ? data.usage.total_tokens : null };
  }
  async function ask(text) {
    if (!get(KEYOF(provId()), "")) return show(true);
    const w = SBB.where(), ctx = SBB.context($("aiScope").checked ? "all" : "page");
    history.push({ role: "user", content: text });
    addMsg("me", text); setStatus("Thinking…"); $("aiSend").disabled = true; count("ai-used"); count("ai-used-" + provId());
    try {
      const out = await callModel(systemPrompt(ctx, w), history);
      history.push({ role: "assistant", content: out.text });
      const { prose, cards } = split(out.text);
      addMsg("bot", prose, cards, ctx.categoryId);
      setStatus(out.tokens ? `${out.tokens} tokens` : "");
    } catch (e) {
      history.pop(); addMsg("sys", `Could not reach ${prov().name}: ${e.message}`); setStatus("");
    }
    $("aiSend").disabled = false;
  }
  function split(reply) {
    const m = reply.match(/```cards\s*([\s\S]*?)```/);
    let cards = [];
    if (m) { try { cards = (JSON.parse(m[1]).cards || []).filter(c => c && c.group && c.field && c.value); } catch (e) {} }
    return { prose: reply.replace(/```cards[\s\S]*?```/, "").trim(), cards };
  }
  function addMsg(kind, text, cards, categoryId) {
    const log = $("aiLog"), el = document.createElement("div"); el.className = "aimsg " + kind;
    el.innerHTML = esc(text).replace(/\n/g, "<br>");
    if (cards && cards.length) {
      const wrap = document.createElement("div"); wrap.className = "aicards";
      for (const c of cards) {
        const card = document.createElement("div"); card.className = "aicard";
        card.innerHTML = `<div class="aict">${esc(c.sheet ? c.sheet + " · " : "")}${esc(c.field)}</div><div class="aicv">${esc(c.value).replace(/\n/g, "<br>")}</div>${c.why ? `<div class="hint">${esc(c.why)}</div>` : ""}<div class="toolbar"><button class="primary small" data-accept>Accept</button><button class="ghost small" data-append title="Add to what is already in the field">Append</button><button class="ghost small" data-dismiss>Dismiss</button></div>`;
        card.querySelector("[data-accept]").addEventListener("click", () => { if (SBB.apply(Object.assign({ categoryId }, c))) card.classList.add("done"); else card.classList.add("fail"); });
        card.querySelector("[data-append]").addEventListener("click", () => { if (SBB.apply(Object.assign({ categoryId, append: true }, c))) card.classList.add("done"); else card.classList.add("fail"); });
        card.querySelector("[data-dismiss]").addEventListener("click", () => card.remove());
        wrap.appendChild(card);
      }
      el.appendChild(wrap);
    }
    log.appendChild(el); log.scrollTop = log.scrollHeight;
  }
  const setStatus = (t) => { $("aiStatus").textContent = t; };
  $("aiForm").addEventListener("submit", e => { e.preventDefault(); const t = $("aiInput").value.trim(); if (!t) return; $("aiInput").value = ""; ask(t); });
  $("aiInput").addEventListener("keydown", e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) $("aiForm").requestSubmit(); });
})();
