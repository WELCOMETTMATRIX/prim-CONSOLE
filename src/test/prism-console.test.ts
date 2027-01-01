import { describe, expect, it, vi, afterEach } from 'vitest';
import { buildPath, defaults, execute, sdkExample } from '@/lib/prism/console';
afterEach(() => vi.unstubAllGlobals());
describe('PRISM request controls', () => {
 it('keeps watchlist opt-in and passes explicit filters to the public API', () => {
  expect(buildPath('market', defaults)).toBe('/api/public/v1/market?limit=10');
  expect(buildPath('market', { ...defaults, category: 'meme', minTrust: 70, includeWatch: true })).toBe('/api/public/v1/market?limit=10&category=meme&minTrust=70&include=watch');
 });
 it('encodes token IDs instead of allowing a second path', () => expect(buildPath('token', { ...defaults, tokenId: 'a/b' })).toBe('/api/public/v1/tokens/a%2Fb'));
 it('retains upstream warnings and unverified labels unchanged', async () => {
  const data = { warning: 'Primary quotes unavailable', data: [{ verified: false, trust: { grade: 'U' } }] };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(data), { status: 200 })));
  expect((await execute('market', defaults)).data).toEqual(data);
 });
 it('returns errors rather than fabricated token data', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: 'No usable records' }), { status: 502 })));
  const result = await execute('market', defaults);
  expect(result.ok).toBe(false); expect(result.data).toBeNull(); expect(result.error).toBe('No usable records');
 });
 it('uses the official SDK export and published engine origin in examples', () => {
  expect(sdkExample('network', defaults)).toContain("import { PrismEngine } from 'https://trust-i-atlas.lovable.app/sdk.js'");
  expect(sdkExample('network', defaults)).toContain('await engine.network()');
 });
});
