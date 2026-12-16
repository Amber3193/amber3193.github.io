import { getStore } from '@netlify/blobs';
import { handle } from '../../lib/core.mjs';
const db = () => {
  const s = getStore({ name: 'tables', consistency: 'strong' });
  return {
    get: async c => { const r = await s.getWithMetadata(c, { type: 'json', consistency: 'strong' }); return r && { data: r.data, etag: r.etag }; },
    put: async (c, d, etag) => (await s.setJSON(c, d, etag ? { onlyIfMatch: etag } : { onlyIfNew: true })).modified,
  };
};
export default req => handle(req, db());
export const config = { path: '/t', method: ['POST', 'OPTIONS'], rateLimit: { windowSize: 60, windowLimit: 1200, aggregateBy: ['ip', 'domain'] } };
