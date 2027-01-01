/** PRISM SDK v2 — browser/Node ES module. No key, account or persistence. */
const RESOURCES = ['market', 'categories', 'network', 'news', 'info'];
export class PrismEngine {
  constructor(baseUrl = globalThis.location?.origin) { if (!baseUrl) throw new Error('Pass your published engine URL'); this.baseUrl = new URL(baseUrl).origin; }
  async request(path, { signal } = {}) {
    const response = await fetch(`${this.baseUrl}${path}`, { signal, credentials: 'omit', cache: 'no-store' });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || `Engine HTTP ${response.status}`); return data;
  }
  /** Verified tokens only, unless includeWatch is true. Pass a number, or { limit, category, minTrust, includeWatch }. */
  market(query = 100, options) {
    const { limit = 100, category, minTrust, includeWatch } = typeof query === 'object' && query !== null ? query : { limit: query };
    let path = `/api/public/v1/market?limit=${Math.max(1, Math.min(6000, Number(limit) || 100))}`;
    if (includeWatch) path += '&include=watch';
    if (category) path += `&category=${encodeURIComponent(category)}`;
    if (minTrust) path += `&minTrust=${Math.max(0, Math.min(100, Number(minTrust) || 0))}`;
    return this.request(path, options);
  }
  /** Category summaries: token count, average trust, market cap, leaders. */
  categories(options) { return this.request('/api/public/v1/categories', options); }
  /** One token: contracts, links, trust checks, on-chain contract proof, DEX liquidity. */
  token(providerId, options) { return this.request(`/api/public/v1/tokens/${encodeURIComponent(providerId)}`, options); }
  /** Live block height, gas price and latency from public blockchain nodes. */
  network(options) { return this.request('/api/public/v1/network', options); }
  news(options) { return this.request('/api/public/v1/news', options); }
  info(options) { return this.request('/api/public/v1/engine', options); }
  /** Sequential polling: never overlap requests. Stop aborts in-flight work. */
  watch(resource, onData, { interval = 30000, onError = console.error, query } = {}) {
    if (!RESOURCES.includes(resource)) throw new Error('Unsupported subscription resource');
    let stopped = false, timer; const controller = new AbortController();
    const tick = async () => { try { const data = await this[resource](...(resource === 'market' ? [query ?? 100, { signal: controller.signal }] : [{ signal: controller.signal }])); if (!stopped) onData(data); } catch (e) { if (!stopped) onError(e); } finally { if (!stopped) timer = setTimeout(tick, Math.max(resource === 'network' ? 15000 : 30000, interval)); } };
    void tick(); return () => { stopped = true; clearTimeout(timer); controller.abort(); };
  }
}
