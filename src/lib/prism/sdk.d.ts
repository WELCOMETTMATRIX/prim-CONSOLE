export type RequestOptions = { signal?: AbortSignal };
export type CategoryId = 'layer1' | 'infra' | 'defi' | 'ai' | 'gaming' | 'rwa' | 'exchange' | 'alt' | 'meme' | 'stable' | 'watch';
/** U marks an unverified watchlist token: on record, but failing a trust check. */
export type TrustGrade = 'AAA' | 'AA' | 'A' | 'B' | 'U';
export type Trust = { score: number; grade: TrustGrade; checks: { id: string; label: string; pass: boolean; detail: string }[] };
export type VerifiedToken = {
  id: string; name: string; symbol: string; rank: number; category: CategoryId; categoryLabel: string; group: 'Alt' | 'Meme' | 'Stable' | 'Watch';
  price: number; volume24h: number; marketCap: number; change24h: number | null; change7d: number | null; change30d: number | null; change1y: number | null;
  updatedAt: string; firstDataAt: string | null; trust: Trust;
  verified: boolean; watchReason: string | null; type: CategoryId; typeLabel: string; provider: 'CoinPaprika' | 'CoinLore';
};
export type MarketResponse = { warning?: string | null; stale?: boolean; source: string; fetchedAt: string; refreshSeconds: number; count: number; data: VerifiedToken[]; screening: { scanned: number; listed: number; verified: number; watch: number; excluded: Record<string, number>; rules: Record<string, number | string> } };
export type MarketQuery = { limit?: number; category?: CategoryId; minTrust?: number; includeWatch?: boolean };
export type CategoriesResponse = { warning?: string | null; stale?: boolean; source: string; fetchedAt: string; data: { id: CategoryId; label: string; short: string; group: string; about: string; tokens: number; averageTrust: number | null; marketCap: number; volume24h: number; leaders: { id: string; symbol: string; trust: TrustGrade }[] }[] };
export type NetworkResponse = { fetchedAt: string; online: number; total: number; nodes: { id: string; name: string; kind: 'evm' | 'solana' | 'bitcoin'; coin: string; endpoint: string; ok: boolean; blockHeight: number | null; gasGwei: number | null; latencyMs: number | null; error: string | null }[] };
export type TokenResponse = {
  warning?: string | null; stale?: boolean; screeningFetchedAt?: string | null;
  id: string; name: string; symbol: string; type: string; network: string; source: string; fetchedAt: string;
  contracts: { address: string; network: string; type: string }[]; links: { type: string; url: string }[];
  verified: boolean; excludedReason: string | null; category: { id: CategoryId; label: string; group: string } | null; trust: Trust | null;
  onChain: { chain: string; address: string; deployed: boolean; codeBytes: number; symbol: string | null; decimals: number | null; symbolMatches: boolean | null; endpoint: string }[];
  dexLiquidity: { pools: number; totalUsd: number; deepestUsd: number; deepestDex: string; deepestChain: string; oldestPoolAt: string | null; source: string } | null;
};
export type NewsResponse = { items: { id: string; title: string; url: string; source: string; publishedAt: string | null }[]; source: string; fetchedAt: string; warning: string | null };
export type WatchResource = 'market' | 'categories' | 'network' | 'news' | 'info';
export type WatchOptions = { interval?: number; onError?: (error: unknown) => void; query?: number | MarketQuery };
export class PrismEngine {
  constructor(baseUrl?: string);
  readonly baseUrl: string;
  request(path: string, options?: RequestOptions): Promise<unknown>;
  market(query?: number | MarketQuery, options?: RequestOptions): Promise<MarketResponse>;
  categories(options?: RequestOptions): Promise<CategoriesResponse>;
  token(providerId: string, options?: RequestOptions): Promise<TokenResponse>;
  network(options?: RequestOptions): Promise<NetworkResponse>;
  news(options?: RequestOptions): Promise<NewsResponse>;
  info(options?: RequestOptions): Promise<Record<string, unknown>>;
  watch(resource: WatchResource, onData: (data: any) => void, options?: WatchOptions): () => void;
}
