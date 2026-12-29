// Live sync through a Firebase Realtime Database. Each game lives under its own secret code in the link.
{
const url = (window.DB_URL || '').trim().replace(/\/+$/, '');
const ok = c => /^[a-z0-9]{12,40}$/.test(c || '');
const make = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
let code = location.hash.slice(1), old = null;
try { old = localStorage.getItem('aa-last-code'); } catch {}
if (!ok(code)) code = ok(old) ? old : make();
try { localStorage.setItem('aa-last-code', code); } catch {}
history.replaceState(null, '', '#' + code);
addEventListener('hashchange', () => { if (ok(location.hash.slice(1)) && location.hash.slice(1) !== code) location.reload(); });
window.AA_KEY = 'aa-game-' + code;
window.AA_LINK = () => location.href.split('#')[0] + '#' + code;
if (url) {
  const at = `${url}/games/${code}.json`;
  let seen = null, waiting = null;
  const put = async d => {
    const r = await fetch(at, { method: 'PUT', body: JSON.stringify(d) });
    if (!r.ok) throw new Error('save refused ' + r.status);
  };
  setInterval(async () => {
    if (!waiting) return;
    if (seen && seen.rev > waiting.rev) { waiting = null; return; }
    const d = waiting;
    try { await put(d); if (waiting === d) waiting = null; } catch {}
  }, 4000);
  const doc = {
    async set(d) { waiting = null; try { await put(d); } catch (e) { waiting = d; throw e; } },
    onSnapshot(next, fail) {
      const es = new EventSource(at);
      const on = e => {
        const m = JSON.parse(e.data);
        if (m.path === '/') seen = m.data; else if (m.data && seen) seen = { ...seen, [m.path.slice(1)]: m.data };
        const v = seen && seen.json ? seen : null;
        next({ exists: !!v, data: () => v, metadata: { fromCache: false } });
      };
      es.addEventListener('put', on);
      es.addEventListener('patch', on);
      es.addEventListener('cancel', () => fail(new Error('read refused')));
    }
  };
  window.claude = { use: async n => n === 'db' ? { doc: () => doc } : null };
}
}
