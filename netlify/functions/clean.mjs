import { getStore } from '@netlify/blobs';
import { stale } from '../../lib/core.mjs';
export default async () => {
  const s = getStore({ name: 'rank', consistency: 'strong' }), keys = [];
  for await (const p of s.list({ paginate: true })) for (const b of p.blobs) keys.push(b.key);
  for (const k of stale(keys, Date.now())) await s.delete(k);
};
export const config = { schedule: '41 19 * * *' };
