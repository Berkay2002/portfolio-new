// What Tauri gives Inkwell's window, given to a browser tab instead: commands go to engine.py, and window.__turn (inkwell.py) plays the assistant.
(() => {
  let id = 0;
  const calls = new Map(), decisions = new Map(), real = window.fetch.bind(window);
  window.__busy = 0;
  const count = (p) => (window.__busy++, p.finally(() => window.__busy--));
  // On Windows the tiles come from http://inkwell.localhost.
  window.fetch = (url, more) => count(real(String(url).replace("http://inkwell.localhost", ""), more).then(async (r) => new Response(await r.arrayBuffer(), r)));
  const engine = (name, args = {}) => count(real(`/invoke/${name}`, { method: "POST", body: JSON.stringify(args) }).then(async (r) => (r.ok ? r.json() : Promise.reject(await r.json()))));
  const models = [["default", "Default"], ["sonnet", "Sonnet"], ["opus", "Opus"], ["haiku", "Haiku"]].map(([id, name], i) => ({ id, name, efforts: ["low", "medium", "high"], defaultEffort: "medium", isDefault: !i }));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const own = {
    initial_files: () => window.__files.map((path, i) => ({ path, token: String(i) })),
    known_file: ({ path }) => ({ path, token: String(window.__files.indexOf(path)) }),
    page_sizes: () => null,
    history_state: () => ({ status: "off", message: null, recovery: null, candidates: [] }),
    history_list: () => [],
    ai_status: () => ({ installed: true, loggedIn: true, account: null, plan: null, models, error: null }),
    ai_prepare: () => ({ pages: 1, chars: 1400, enough: true }),
    ai_tool_decision: ({ callId, allow }) => decisions.get(callId)(allow),
    ai_ask: async ({ doc, req, onEvent }) => {
      const at = Date.now(), send = (e) => onEvent.onmessage(e);
      const act = (id, tool, kind, label, state = "done", detail = null) => send({ kind: "activity", id, tool, class: kind, label, state, detail });
      const card = (id, tool, kind, label, detail) => { act(id, tool, kind, label, "waiting", detail); return new Promise((r) => decisions.set(id, r)); };
      const edited = async (name, args, redacted = null) => send({ kind: "ui", action: { type: "edited", state: await engine(name, { doc, ...args }), redacted } });
      const say = async (answer) => {
        for (const word of answer.match(/\S+\s*/g)) { send({ kind: "delta", text: word }); await wait(45); }
        send({ kind: "done", answer, citations: [], firstTokenMs: 900, totalMs: Date.now() - at, prepMs: 12, chunksSent: 1, chunksTotal: 1 });
      };
      send({ kind: "status", phase: "thinking" });
      void window.__turn({ question: req.task.question, wait, act, card, edited, say });
    },
  };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
    transformCallback: (f) => { calls.set(++id, f); return id; },
    unregisterCallback: (i) => calls.delete(i),
    invoke: async (name, args) => (name.startsWith("plugin:") ? (name === "plugin:event|listen" ? 1 : null) : own[name] ? own[name](args ?? {}) : engine(name, args)),
  };
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  // The mouse, which a picture of a page leaves out.
  addEventListener("DOMContentLoaded", () => {
    const m = Object.assign(document.createElement("div"), { id: "mouse", innerHTML: '<svg width="20" height="28" viewBox="0 0 20 28"><path d="M2 1.6v20.6l4.9-4.7 3.2 7.6 3.5-1.5-3.2-7.4h6.8z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>' });
    m.style.cssText = "position:fixed;left:0;top:0;z-index:99999;pointer-events:none;display:none";
    document.documentElement.append(m);
    addEventListener("mousemove", (e) => { m.style.display = window.__mouse === false ? "none" : "block"; m.style.transform = `translate(${e.clientX - 2}px,${e.clientY - 1.6}px)`; }, true);
  });
})();
