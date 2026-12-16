import { getStore } from '@netlify/blobs';
import { expired } from '../../lib/core.mjs';
// 每天清一次：昨天以前开的桌子全部删掉
export default async () => {
  const s = getStore('tables'), now = Date.now();
  for await (const p of s.list({ paginate: true })) for (const b of p.blobs) if (expired(b.key, now)) await s.delete(b.key);
};
export const config = { schedule: '23 19 * * *' };
