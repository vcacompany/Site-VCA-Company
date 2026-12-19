/* Banco falso para a auditoria: o app roda o código REAL (não o modo demo), mas o
   cliente do Supabase é este objeto, que responde às consultas a partir do
   fixtures.json. Carregado ANTES do app (script clássico, síncrono).
   Trava de rede: nada sai daqui para a produção — n8n, Supabase, webhooks. */
(function () {
  // ---------- 1) rede bloqueada ----------
  const fetchOriginal = window.fetch.bind(window);
  const permitido = (u) => {
    try {
      const x = new URL(u, location.href);
      return x.origin === location.origin || /(^|\.)esm\.sh$|fonts\.(googleapis|gstatic)\.com$|cdn\.tailwindcss\.com$|cdnjs\.cloudflare\.com$|cdn\.jsdelivr\.net$/.test(x.hostname);
    } catch (e) { return false; }
  };
  window.__bloqueados = [];
  window.fetch = (u, o) => {
    const url = typeof u === "string" ? u : (u && u.url) || String(u);
    if (permitido(url)) return fetchOriginal(u, o);
    window.__bloqueados.push((o && o.method || "GET") + " " + url);
    return Promise.resolve(new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } }));
  };
  const xhrOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, u) {
    if (!permitido(u)) { window.__bloqueados.push(m + " " + u + " (xhr)"); return xhrOpen.call(this, m, "data:application/json,{}"); }
    return xhrOpen.apply(this, arguments);
  };
  try { navigator.sendBeacon = () => true; } catch (e) {}

  // ---------- 2) dados ----------
  const x = new XMLHttpRequest(); x.open("GET", "/dados-de-exemplo.json", false); x.send(null);
  const DB = JSON.parse(x.responseText);
  const ADMIN = DB.__meta.ADMIN_ID;
  // teste: entrar como membro comum de uma empresa (ex.: localStorage.aud_papel = "tecnico@volt-engenharia")
  try { const pp = (localStorage.getItem("aud_papel") || "").split("@"); const cli = pp[1] && (DB.clients || []).find((c) => c.slug === pp[1]);
    if (cli) { (DB.profiles || []).forEach((p) => { if (p.user_id === ADMIN) p.role_global = null; });
      DB.client_members = (DB.client_members || []).filter((m) => !(m.user_id === ADMIN && m.client_id === cli.id)).concat([{ id: "aud-papel", client_id: cli.id, user_id: ADMIN, role: pp[0], created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" }]); } } catch (e) {}
  const linhas = (t) => (DB[t] || []).slice();

  // ---------- esquema de verdade (22/11) ----------
  // Se o fixtures.json trouxer __esquema (colunas, regras de valor e únicos tirados do banco real), toda gravação nas
  // tabelas listadas é conferida como o Postgres conferiria: coluna que não existe, tipo, obrigatório e valor fora da
  // lista. O que falhar volta como erro (igual ao PostgREST) e fica em window.__esquemaErros.
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  // o valor padrão de uma coluna, lido da definição que o Postgres devolve ("0", "'aberta'::text", "'[]'::jsonb", "now()"...)
  function valorPadrao(def) {
    let m; const uid = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "00000000-0000-4000-8000-" + Math.random().toString(16).slice(2, 14).padEnd(12, "0"));
    if (/^(now\(\)|CURRENT_TIMESTAMP)/i.test(def)) return new Date().toISOString();
    if (/^CURRENT_DATE$/i.test(def)) { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    if (/^gen_random_uuid\(\)$/.test(def)) return uid();
    if (/^replace\(\(?gen_random_uuid\(\)/.test(def)) return uid().replace(/-/g, "");
    if (def === "true") return true;
    if (def === "false") return false;
    if ((m = /^'(.*)'::jsonb$/.exec(def))) { try { return JSON.parse(m[1]); } catch (e) { return undefined; } }
    if ((m = /^'(.*)'::(text|character varying|date)$/.exec(def))) return m[1];
    if (/^-?\d+(\.\d+)?$/.test(def)) return Number(def);
    if ((m = /^\(?'?(-?\d+(\.\d+)?)'?\)?::(numeric|integer|bigint)$/.exec(def))) return Number(m[1]);
    return undefined;
  }
  function confereEsquema(t, op, payload, bate) {
    const S = DB.__esquema, cols = S.colunas[t];
    const err = (code, message) => ({ code, message, details: null, hint: null });
    const regras = (S.checks || []).filter((c) => c.t === t);
    const linhasP = Array.isArray(payload) ? payload : [payload];
    for (const r of linhasP) {
      for (const k of Object.keys(r)) {
        const c = cols[k], v = r[k];
        if (!c) return err("PGRST204", "Could not find the '" + k + "' column of '" + t + "' in the schema cache");
        if (v === undefined) continue;
        if (v === null) { if (c[1]) return err("23502", 'null value in column "' + k + '" of relation "' + t + '" violates not-null constraint'); continue; }
        const tp = c[0], ruim = () => err("22P02", "invalid input syntax for type " + tp + ' in column "' + k + '": ' + JSON.stringify(v).slice(0, 60));
        if (tp === "uuid") { if (!(typeof v === "string" && (UUID.test(v) || /^novo-/.test(v)))) return ruim(); }
        else if (tp === "date") { if (!(typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)))) return ruim(); }
        else if (tp === "ts") { if (!(typeof v === "string" && /^\d{4}-\d{2}-\d{2}[T ]/.test(v) && !isNaN(Date.parse(v)))) return ruim(); }
        else if (tp === "num" || tp === "int") {
          const n = typeof v === "number" ? v : (typeof v === "string" && v.trim() !== "" ? Number(v) : NaN);
          if (!isFinite(n)) return ruim();
          if (tp === "int" && !Number.isInteger(n)) return ruim();
          if (tp === "num" && c[3] && Math.abs(n) >= Math.pow(10, c[3] - c[4])) return err("22003", 'numeric field overflow in column "' + k + '": ' + n);
        }
        else if (tp === "bool") { if (typeof v !== "boolean") return ruim(); }
        else if (tp === "text") { if (typeof v === "object") return ruim(); }
      }
      // insert e upsert: a linha proposta precisa trazer o que é obrigatório e não tem valor padrão (mesmo quando a linha já existe)
      if (op !== "update") for (const k of Object.keys(cols)) if (r[k] === undefined && cols[k][1] && !cols[k][2]) return err("23502", 'null value in column "' + k + '" of relation "' + t + '" violates not-null constraint');
      const alvo = op === "update" ? (DB[t] || []).filter(bate).map((x) => ({ ...x, ...r })) : [{ ...r }];
      for (const linha of alvo) {
        for (const g of regras) {
          let m = /^CHECK \(\((\w+) = ANY \(ARRAY\[(.+)\]\)\)\)$/.exec(g.d);
          if (m) { const v = linha[m[1]]; if (v != null && !m[2].split(", ").map((x) => x.replace(/^'|'::text$/g, "")).includes(String(v))) return err("23514", 'new row for relation "' + t + '" violates check constraint "' + g.n + '" (' + m[1] + " = " + JSON.stringify(v) + ")"); continue; }
          m = /^CHECK \(\(\((\w+) >= (\d+)\) AND \(\1 <= (\d+)\)\)\)$/.exec(g.d);
          if (m) { const v = linha[m[1]]; if (v != null && (Number(v) < Number(m[2]) || Number(v) > Number(m[3]))) return err("23514", 'new row for relation "' + t + '" violates check constraint "' + g.n + '" (' + m[1] + " = " + v + ")"); continue; }
          m = /^CHECK \(\(\((\w+) IS NOT NULL\) OR \((\w+) IS NOT NULL\)\)\)$/.exec(g.d);
          if (m) { if (linha[m[1]] == null && linha[m[2]] == null && (op === "update" || op === "insert" || op === "upsert")) return err("23514", 'new row for relation "' + t + '" violates check constraint "' + g.n + '"'); continue; }
        }
        if (t === "eng_equipamentos" && linha.tag != null && (DB[t] || []).some((x) => x.id !== linha.id && x.client_id === linha.client_id && x.tag === linha.tag)) return err("23505", 'duplicate key value violates unique constraint "eng_equipamentos_client_id_tag_key"');
      }
    }
    return null;
  }

  // ---------- 3) construtor de consultas (imita o PostgREST do supabase-js) ----------
  function consulta(tabela) {
    const st = { t: tabela, f: [], ord: [], lim: null, rng: null, single: false, maybe: false, head: false, op: "select", payload: null };
    const val = (r, c) => r[c];
    const tem = (r, c) => Object.prototype.hasOwnProperty.call(r, c);
    const filtro = (c, fn) => { st.f.push(r => !tem(r, c) || fn(val(r, c))); return api; };
    const executa = () => {
      if (st.op !== "select") {
        let data = null;
        // engenharia (22/11): estas tabelas gravam de verdade na memória, para testar salvar, mover e apagar
        if (/./.test(st.t)) {   // 09/12: e as do salão

          DB[st.t] = DB[st.t] || [];
          const bate = (x) => st.f.every((fn) => fn(x));
          if (DB.__esquema && DB.__esquema.colunas[st.t] && st.op !== "delete") {
            const erro = confereEsquema(st.t, st.op, st.payload, bate);
            if (erro) { try { (window.__esquemaErros = window.__esquemaErros || []).push(st.t + " (" + st.op + "): " + erro.message); console.warn("[esquema]", st.t, st.op, erro.message, st.payload); } catch (e) {} return { data: null, error: erro, count: null, status: 400, statusText: "Bad Request" }; }
            try { window.__esquemaOk = (window.__esquemaOk || 0) + 1; (window.__esquemaVisto = window.__esquemaVisto || {})[st.t + ":" + st.op] = ((window.__esquemaVisto || {})[st.t + ":" + st.op] || 0) + 1; } catch (e) {}
            // linha nova: as colunas que não vieram ganham o valor padrão do banco (saldo 0, listas vazias, situação inicial...)
            if (st.op === "insert" || st.op === "upsert") {
              const cols = DB.__esquema.colunas[st.t];
              (Array.isArray(st.payload) ? st.payload : [st.payload]).forEach((r) => {
                if (r.id && DB[st.t].some((x) => x.id === r.id)) return;
                Object.keys(cols).forEach((k) => { if (k !== "id" && r[k] === undefined && cols[k][5] != null) { const v = valorPadrao(cols[k][5]); if (v !== undefined) r[k] = v; } });
              });
            }
          }
          if (st.op === "insert" || st.op === "upsert") {
            const arr = Array.isArray(st.payload) ? st.payload : [st.payload];
            data = arr.map((r) => { const i = r.id ? DB[st.t].findIndex((x) => x.id === r.id) : -1;
              if (i >= 0) { DB[st.t][i] = { ...DB[st.t][i], ...r }; return DB[st.t][i]; }
              const n = { id: "novo-" + Math.random().toString(36).slice(2), criado_em: new Date().toISOString(), exemplo: false, ...r }; DB[st.t].push(n); return n; });
          } else if (st.op === "update") { data = DB[st.t].filter(bate); data.forEach((x) => Object.assign(x, st.payload)); }
          else if (st.op === "delete") { data = DB[st.t].filter(bate); DB[st.t] = DB[st.t].filter((x) => !bate(x)); }
          if (st.single || st.maybe) data = Array.isArray(data) ? (data[0] || null) : data;
          return { data, error: null, count: null, status: 200, statusText: "OK" };
        }
        if (st.op === "insert" || st.op === "upsert") {
          const arr = Array.isArray(st.payload) ? st.payload : [st.payload];
          data = arr.map(r => ({ id: "novo-" + Math.random().toString(36).slice(2), created_at: new Date().toISOString(), status: st.t === "ad_actions" ? "pendente" : undefined, ...r }));
          if (st.t === "ad_actions") { DB[st.t] = DB[st.t] || []; data.forEach(r => DB[st.t].unshift(r)); }   // a fila de pedidos da Meta fica guardada para o teste
        } else data = [];
        if (st.single || st.maybe) data = Array.isArray(data) ? (data[0] || null) : data;
        return { data, error: null, count: null, status: 200, statusText: "OK" };
      }
      let r = linhas(st.t);
      st.f.forEach(fn => { r = r.filter(fn); });
      st.ord.slice().reverse().forEach(({ col, asc }) => {
        r.sort((a, b) => { const va = a[col], vb = b[col]; if (va == vb) return 0; if (va == null) return 1; if (vb == null) return -1; return (va > vb ? 1 : -1) * (asc ? 1 : -1); });
      });
      const total = r.length;
      if (st.rng) r = r.slice(st.rng[0], st.rng[1] + 1);
      if (st.lim != null) r = r.slice(0, st.lim);
      if (st.head) return { data: null, error: null, count: total, status: 200 };
      if (st.single) return r.length ? { data: r[0], error: null, count: total, status: 200 } : { data: null, error: { message: "JSON object requested, multiple (or no) rows returned", code: "PGRST116" }, count: 0, status: 406 };
      if (st.maybe) return { data: r[0] || null, error: null, count: total, status: 200 };
      return { data: r, error: null, count: total, status: 200, statusText: "OK" };
    };
    const api = {
      select(cols, opts) { if (opts && opts.head) st.head = true; return api; },
      insert(p) { st.op = "insert"; st.payload = p; return api; },
      upsert(p) { st.op = "upsert"; st.payload = p; return api; },
      update(p) { st.op = "update"; st.payload = p; return api; },
      delete() { st.op = "delete"; return api; },
      eq(c, v) { return filtro(c, x => String(x) === String(v)); },
      neq(c, v) { return filtro(c, x => String(x) !== String(v)); },
      gt(c, v) { return filtro(c, x => x != null && x > v); },
      gte(c, v) { return filtro(c, x => x != null && x >= v); },
      lt(c, v) { return filtro(c, x => x != null && x < v); },
      lte(c, v) { return filtro(c, x => x != null && x <= v); },
      in(c, arr) { const s = new Set((arr || []).map(String)); return filtro(c, x => s.has(String(x))); },
      is(c, v) { return filtro(c, x => (v === null ? x == null : x === v)); },
      like(c, p) { const q = String(p).replace(/%/g, "").toLowerCase(); return filtro(c, x => String(x || "").toLowerCase().includes(q)); },
      ilike(c, p) { return api.like(c, p); },
      not(c, op, v) { if (op === "is" && (v === null || v === "null")) return filtro(c, x => x != null); return api; },
      match(o) { Object.keys(o || {}).forEach(k => api.eq(k, o[k])); return api; },
      or() { return api; }, filter() { return api; }, contains() { return api; }, containedBy() { return api; },
      overlaps() { return api; }, textSearch() { return api; }, range(a, b) { st.rng = [a, b]; return api; },
      order(col, o) { st.ord.push({ col, asc: !(o && o.ascending === false) }); return api; },
      limit(n) { st.lim = n; return api; },
      single() { st.single = true; return api; }, maybeSingle() { st.maybe = true; return api; },
      csv() { return api; }, returns() { return api; }, throwOnError() { return api; }, abortSignal() { return api; }, explain() { return api; }, onConflict() { return api; },
      then(res, rej) { return Promise.resolve().then(executa).then(res, rej); },
      catch(fn) { return Promise.resolve().then(executa).catch(fn); },
      finally(fn) { return Promise.resolve().then(executa).finally(fn); },
    };
    return api;
  }

  // ---------- 4) o "cliente" ----------
  const usuario = { id: ADMIN, email: (function(){ try { return localStorage.getItem("aud_email") || "auditoria@local.test"; } catch (e) { return "auditoria@local.test"; } })(), user_metadata: {}, app_metadata: {} };
  const sessao = { access_token: "harness", token_type: "bearer", expires_in: 3600, user: usuario };
  const mock = {
    from: (t) => consulta(t),
    schema: () => mock,
    // RPC que devolve um objeto (jsonb) em vez de linhas: o fixture guarda o objeto direto
    rpc: (nome, args) => { const v = DB["rpc:" + nome]; window.__rpcs = (window.__rpcs || []).concat([{ nome, args }]); if (v && !Array.isArray(v)) return Promise.resolve({ data: v, error: null }); return consulta("rpc:" + nome); },
    auth: {
      getSession: async () => ({ data: { session: sessao }, error: null }),
      getUser: async () => ({ data: { user: usuario }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => ({ error: null }),
      signInWithPassword: async () => ({ data: { session: sessao, user: usuario }, error: null }),
      signUp: async () => ({ data: {}, error: null }),
      updateUser: async () => ({ data: { user: usuario }, error: null }),
      resetPasswordForEmail: async () => ({ data: {}, error: null }),
      refreshSession: async () => ({ data: { session: sessao }, error: null }),
      setSession: async () => ({ data: { session: sessao }, error: null }),
      mfa: {}, admin: {},
    },
    storage: { from: () => ({
      upload: async () => ({ data: { path: "harness" }, error: null }),
      getPublicUrl: (p) => ({ data: { publicUrl: location.origin + "/storage-falso/" + p } }),
      list: async () => ({ data: [], error: null }),
      remove: async () => ({ data: [], error: null }),
      createSignedUrl: async () => ({ data: { signedUrl: "" }, error: null }),
      download: async () => ({ data: null, error: null }),
    }) },
    channel: () => { const ch = { on: (t, f, cb) => { (window.__aoVivo = window.__aoVivo || []).push(cb); return ch; }, subscribe: (cb) => { try { cb && cb("SUBSCRIBED"); } catch (e) {} return ch; }, unsubscribe: async () => "ok", send: async () => "ok", track: async () => "ok", presenceState: () => ({}) }; return ch; },
    removeChannel: async () => "ok", removeAllChannels: async () => [], getChannels: () => [],
    functions: { invoke: async () => ({ data: null, error: null }) },
  };
  window.__mockSupabase = mock;
  window.__db = DB;
  window.__db = DB;
})();
