// Live sync through a Firebase Realtime Database.
// The game code is hashed, and the hash is the secret address of that game's data.
window.Cloud = {
  url: (window.DB_URL || '').trim().replace(/\/+$/, ''),
  clean: c => (c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''),
  newCode: () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x % 31]).join(''),
  async address(code) {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('board:' + Cloud.clean(code)));
    return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
  },
  // Resolves to the saved game, or null when there is none. Throws when the database can't be reached.
  async read(addr) {
    const r = await fetch(`${Cloud.url}/games/${addr}.json`, { cache: 'no-store' });
    if (!r.ok) throw new Error('read refused ' + r.status);
    const d = await r.json();
    return d && typeof d.json === 'string' ? d : null;
  },
  open(addr) {
    const at = `${Cloud.url}/games/${addr}.json`;
    let seen = null, waiting = null;
    const put = async d => {
      const r = await fetch(at, { method: 'PUT', body: JSON.stringify(d) });
      if (!r.ok) throw new Error('save refused ' + r.status);
    };
    const timer = setInterval(async () => {
      if (!waiting) return;
      if (seen && seen.rev >= waiting.rev) { waiting = null; return; }
      const d = waiting;
      try { await put(d); if (waiting === d) waiting = null; } catch {}
    }, 4000);
    let es;
    return {
      async set(d) { waiting = null; try { await put(d); } catch (e) { waiting = d; throw e; } },
      onSnapshot(next, fail) {
        es = new EventSource(at);
        const on = e => {
          const m = JSON.parse(e.data);
          if (m.path === '/') seen = m.data; else if (m.data && seen) seen = { ...seen, [m.path.slice(1)]: m.data };
          next(seen && seen.json ? seen : null);
        };
        es.addEventListener('put', on);
        es.addEventListener('patch', on);
        es.addEventListener('cancel', () => fail(new Error('read refused')));
      },
      close() { clearInterval(timer); es?.close(); }
    };
  }
};
