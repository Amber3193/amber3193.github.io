// 本地试玩用：node dev.mjs 8140（数据只在内存里）
import http from 'node:http'; import { handle } from './lib/core.mjs';
const m = new Map(); let n = 0, port = +process.argv[2] || 8140;
const db = { get: async c => { const r = m.get(c); return r ? { data: JSON.parse(r.d), etag: r.e } : null; }, put: async (c, d, e) => { const r = m.get(c); if (e ? r?.e !== e : r) return false; m.set(c, { d: JSON.stringify(d), e: 'e' + ++n }); return true; } };
http.createServer(async (q, r) => { let b = ''; for await (const x of q) b += x; const o = q.headers.origin || '', z = await handle(new Request('http://x/t', { method: q.method, headers: q.headers, body: q.method === 'POST' ? b : undefined }), db, [o]); r.writeHead(z.status, Object.fromEntries(z.headers)); r.end(await z.text()); }).listen(port);
