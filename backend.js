/* Et2aked — Supabase backend client (no SDK, plain fetch).
   Only the publishable/anon key lives here. RLS decides what each caller may do. */
(function () {
  const cfg = window.ETQ_CONFIG || {};
  const URL = (cfg.supabaseUrl || '').replace(/\/$/, '');
  const KEY = cfg.supabaseAnonKey || '';
  const SKEY = 'et2aked.session.v1';
  const connected = !!(URL && KEY);

  function session() { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } }
  function setSession(s) { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); }

  function headers(auth) {
    const h = { apikey: KEY, 'Content-Type': 'application/json' };
    const s = session();
    if (auth && s && s.access_token) h.Authorization = 'Bearer ' + s.access_token;
    return h;
  }
  async function rest(path, opts) {
    opts = opts || {};
    const res = await fetch(URL + '/rest/v1/' + path, {
      method: opts.method || 'GET',
      headers: Object.assign(headers(true), opts.headers || {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const text = await res.text();
    let data = null; try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) throw new Error((data && (data.message || data.error_description || data.error)) || ('HTTP ' + res.status));
    return data;
  }
  async function auth(path, body) {
    const res = await fetch(URL + '/auth/v1/' + path, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error_description || data.msg || data.error || ('HTTP ' + res.status));
    return data;
  }

  const SB = {
    connected,
    url: URL,
    session,
    user() { const s = session(); return s && s.user ? s.user : null; },
    displayName() { const s = session(); return s && s.profile_handle ? s.profile_handle : (s && s.user ? (s.user.email || '').split('@')[0] : null); },

    async signUp(email, password, handle) {
      const data = await auth('signup', { email, password });
      let s = { access_token: data.access_token, refresh_token: data.refresh_token, user: data.user, profile_handle: handle };
      if (!s.access_token) {
        // email confirmation is on: sign in right after
        const t = await auth('token?grant_type=password', { email, password });
        s = { access_token: t.access_token, refresh_token: t.refresh_token, user: t.user, profile_handle: handle };
      }
      setSession(s);
      try {
        await rest('profiles', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: [{ id: s.user.id, handle: handle, role: 'user' }] });
      } catch (e) { /* profile may already exist */ }
      return s;
    },

    async signIn(email, password) {
      const t = await auth('token?grant_type=password', { email, password });
      let handle = (t.user.email || '').split('@')[0];
      try {
        const p = await rest('profiles?id=eq.' + t.user.id + '&select=handle,role');
        if (p && p[0]) handle = p[0].handle;
      } catch (e) {}
      const s = { access_token: t.access_token, refresh_token: t.refresh_token, user: t.user, profile_handle: handle };
      setSession(s);
      return s;
    },

    signOut() { setSession(null); },

    async myReports() { return rest('reports?select=*&order=created_at.desc'); },

    async reportByCode(code) {
      const rows = await rest('reports?code=eq.' + encodeURIComponent(code) + '&select=*');
      return rows && rows[0] ? rows[0] : null;
    },

    async createReport(rep) {
      const s = session();
      if (!s) throw new Error('not signed in');
      const body = [{
        code: rep.code, target_type: rep.targetType, target_value: rep.targetValue,
        target_name: rep.targetName || null, category: rep.categoryAr || rep.category || 'other', description: rep.description,
        reporter_id: s.user.id, reporter_handle: rep.reporter, status: 'submitted'
      }];
      const rows = await rest('reports', { method: 'POST', headers: { Prefer: 'return=representation' }, body });
      const created = rows[0];
      await rest('audit_log', { method: 'POST', body: [{ actor_id: s.user.id, entity: 'report', entity_id: created.id, action: 'create', diff: { code: created.code } }] }).catch(() => {});
      return created;
    },

    async uploadEvidence(reportId, file) {
      const s = session();
      if (!s) throw new Error('not signed in');
      const path = s.user.id + '/' + reportId + '/' + Date.now() + '-' + file.name.replace(/[^\w.\-]/g, '_');
      const res = await fetch(URL + '/storage/v1/object/evidence/' + path, {
        method: 'POST',
        headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' },
        body: file
      });
      if (!res.ok) { const t = await res.text(); throw new Error('upload failed: ' + t.slice(0, 120)); }
      const rows = await rest('evidence', { method: 'POST', headers: { Prefer: 'return=representation' }, body: [{ storage_path: path, mime_type: file.type || null, byte_size: file.size, uploaded_by: s.user.id }] });
      const ev = rows[0];
      await rest('report_evidence', { method: 'POST', body: [{ report_id: reportId, evidence_id: ev.id }] });
      return ev;
    },

    async publishedReportsFor(type, value) {
      try {
        return await rest('public_reports?select=code,category,description,reporter_handle,published_at,evidence_count&target_type=eq.' + encodeURIComponent(type) + '&target_value=eq.' + encodeURIComponent(value) + '&limit=20');
      } catch (e) { return []; }
    },

    async queue() { return rest('reports?status=eq.submitted&select=*&order=created_at.asc'); },

    async moderate(reportId, action, note) {
      const s = session(); if (!s) throw new Error('not signed in');
      const status = action === 'approve' ? 'published' : action === 'info' ? 'needs_info' : 'rejected';
      await rest('reports?id=eq.' + reportId, { method: 'PATCH', body: { status, moderator_id: s.user.id, mod_note: note || null, published_at: status === 'published' ? new Date().toISOString() : null } });
      await rest('moderation_actions', { method: 'POST', body: [{ report_id: reportId, actor_id: s.user.id, action: status === 'published' ? 'publish' : status === 'needs_info' ? 'request_info' : 'reject', note: note || null }] });
      await rest('audit_log', { method: 'POST', body: [{ actor_id: s.user.id, entity: 'report', entity_id: reportId, action: status === 'published' ? 'publish' : status === 'needs_info' ? 'request_info' : 'reject', diff: { status } }] }).catch(() => {});
    },

    async objection(reportId, body, handle) {
      const s = session(); if (!s) throw new Error('not signed in');
      return rest('objections', { method: 'POST', headers: { Prefer: 'return=representation' }, body: [{ report_id: reportId, owner_id: s.user.id, owner_handle: handle, body }] });
    },

    async authorities() { try { return await rest('authorities?select=*'); } catch (e) { return null; } }
  };

  window.SB = SB;
})();
