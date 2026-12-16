// 本地试玩用：node dev.mjs 8141（数据只在内存里）
import http from 'node:http'; import { handle } from './lib/core.mjs';
const m = new Set(), db = { list: async p => [...m].filter(k => k.startsWith(p)), put: async k => { m.add(k); }, del: async k => { m.delete(k); } };
http.createServer(async (q, r) => { let b = ''; for await (const x of q) b += x; const o = q.headers.origin || '', z = await handle(new Request('http://x/r', { method: q.method, headers: q.headers, body: q.method === 'POST' ? b : undefined }), db, [o]); r.writeHead(z.status, Object.fromEntries(z.headers)); r.end(await z.text()); }).listen(+process.argv[2] || 8141);
