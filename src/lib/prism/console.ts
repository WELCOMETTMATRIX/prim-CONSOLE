import { queryOptions } from '@tanstack/react-query';
import { PrismEngine } from './sdk.js';
import type { CategoryId } from './sdk.js';

export const ENGINE_URL = 'https://trust-i-atlas.lovable.app';
export const endpoints = [
  { id: 'market', name: 'Market', path: '/market', description: 'Screened token quotes, categories and trust scores.', icon: 'chart' },
  { id: 'categories', name: 'Categories', path: '/categories', description: 'Explore category summaries, market caps and leading tokens.', icon: 'grid' },
  { id: 'token', name: 'Token details', path: '/tokens/{id}', description: 'Contract evidence, trust checks and DEX liquidity for one token.', icon: 'token' },
  { id: 'network', name: 'Network', path: '/network', description: 'Live block heights, gas prices and latency from public nodes.', icon: 'network' },
  { id: 'news', name: 'News', path: '/news', description: 'Source-attributed headlines with links to original reporting.', icon: 'news' },
  { id: 'info', name: 'Engine', path: '/engine', description: 'Engine capabilities, screening rules and the endpoint directory.', icon: 'engine' },
] as const;
export type EndpointId = typeof endpoints[number]['id'];
export type Parameters = { limit: number; category: string; minTrust: number; includeWatch: boolean; tokenId: string };
export const defaults: Parameters = { limit: 10, category: 'all', minTrust: 0, includeWatch: false, tokenId: 'pepe-pepe' };
export function buildPath(id: EndpointId, params: Parameters) {
  if (id === 'market') {
    const q = new URLSearchParams({ limit: String(Math.max(1, Math.min(6000, params.limit || 10))) });
    if (params.category !== 'all') q.set('category', params.category);
    if (params.minTrust > 0) q.set('minTrust', String(Math.min(100, Math.max(0, params.minTrust))));
    if (params.includeWatch) q.set('include', 'watch');
    return `/api/public/v1/market?${q}`;
  }
  if (id === 'token') return `/api/public/v1/tokens/${encodeURIComponent(params.tokenId.trim())}`;
  return `/api/public/v1/${id === 'info' ? 'engine' : id}`;
}
export type Result = { data: unknown; ok: boolean; duration: number; at: string; error: string | null; path: string };
export async function execute(id: EndpointId, params: Parameters): Promise<Result> {
  const start = performance.now();
  const engine = new PrismEngine(ENGINE_URL);
  const signal = AbortSignal.timeout(25000);
  const path = buildPath(id, params);
  try {
    let data: unknown;
    if (id === 'market') data = await engine.market({ limit: params.limit, minTrust: params.minTrust, includeWatch: params.includeWatch, ...(params.category !== 'all' ? { category: params.category as CategoryId } : {}) }, { signal });
    else if (id === 'token') data = await engine.token(params.tokenId.trim(), { signal });
    else data = await engine[id]({ signal });
    return { data, ok: true, duration: Math.round(performance.now() - start), at: new Date().toISOString(), error: null, path };
  } catch (error) {
    return { data: null, ok: false, duration: Math.round(performance.now() - start), at: new Date().toISOString(), error: error instanceof Error ? error.message : 'Request failed. Please retry.', path };
  }
}
export const initialQuery = queryOptions({ queryKey: ['prism', 'initial'], queryFn: () => execute('market', defaults), staleTime: 60000 });
export function sdkExample(id: EndpointId, params: Parameters) {
  const call = id === 'market' ? `market(${JSON.stringify({ limit: params.limit, ...(params.category !== 'all' ? { category: params.category } : {}), minTrust: params.minTrust, includeWatch: params.includeWatch }, null, 2)})` : id === 'token' ? `token(${JSON.stringify(params.tokenId.trim())})` : `${id}()`;
  return `import { PrismEngine } from '${ENGINE_URL}/sdk.js';\n\nconst engine = new PrismEngine('${ENGINE_URL}');\n\nconst result = await engine.${call};\nconsole.log(result);`;
}
