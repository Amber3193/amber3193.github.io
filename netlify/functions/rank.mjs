import { getStore } from '@netlify/blobs';
import { handle } from '../../lib/core.mjs';
const db = () => {
  const s = getStore({ name: 'rank', consistency: 'strong' });
  return { list: async p => (await s.list({ prefix: p })).blobs.map(b => b.key), put: k => s.set(k, '1'), del: k => s.delete(k) };
};
export default req => handle(req, db());
export const config = { path: '/r', method: ['POST', 'OPTIONS'], rateLimit: { windowSize: 60, windowLimit: 600, aggregateBy: ['ip', 'domain'] } };
