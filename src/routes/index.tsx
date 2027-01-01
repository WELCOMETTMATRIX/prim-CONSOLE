import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery, useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowRight, Activity, BookOpen, Check, ChevronRight, Code2, Copy, Globe2, Layers3, Menu, Play, Radio, Search, ShieldCheck, Terminal, X, Zap, Box, Grid2X2, Newspaper, CircleHelp, Loader2, AlertTriangle, Braces } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ENGINE_URL, endpoints, defaults, buildPath, execute, initialQuery, sdkExample } from '@/lib/prism/console';
import type { EndpointId, Parameters, Result } from '@/lib/prism/console';

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): { endpoint?: string; tab?: string; sample?: string } => ({ ...(typeof search['endpoint'] === 'string' ? { endpoint: search['endpoint'] } : {}), ...(typeof search['tab'] === 'string' ? { tab: search['tab'] } : {}), ...(typeof search['sample'] === 'string' ? { sample: search['sample'] } : {}) }),
  loader: ({ context }) => context.queryClient.ensureQueryData(initialQuery),
  head: () => ({ meta: [{ title: 'PRISM Console — Explore the engine' }, { name: 'description', content: 'Try the public PRISM API, inspect real token data and integrate the JavaScript SDK. No API key required.' }, { property: 'og:title', content: 'PRISM Console' }, { property: 'og:description', content: 'Your workspace for the public PRISM API and SDK.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Console,
});
const icons = { market: Activity, categories: Grid2X2, token: Box, network: Radio, news: Newspaper, info: Layers3 };
const categories = [['all', 'All categories'], ['layer1', 'Layer 1 Networks'], ['infra', 'Layer 2 & Infrastructure'], ['defi', 'DeFi'], ['ai', 'AI & Agents'], ['gaming', 'Gaming & Metaverse'], ['rwa', 'Real-World Assets'], ['exchange', 'Exchange Tokens'], ['alt', 'Other Altcoins'], ['meme', 'Meme Tokens'], ['stable', 'Stablecoins'], ['watch', 'Unverified Watchlist']];
function JsonCode({ text }: { text: string }) {
  return <code>{text.split(/("(?:[^"\\]|\\.)*"\s*:|"(?:[^"\\]|\\.)*"|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?\b)/g).map((part, i) => <span key={i} className={part.endsWith(':') ? 'syntax-key' : part.startsWith('"') ? 'syntax-string' : /^(true|false|null)$/.test(part) ? 'syntax-bool' : /^-?\d/.test(part) ? 'syntax-number' : ''}>{part}</span>)}</code>;
}
function Console() {
  const { data: initial } = useSuspenseQuery(initialQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const endpoint = endpoints.find(e => e.id === search.endpoint) ?? endpoints[0];
  const tab = search.tab === 'sdk' ? 'sdk' : 'response';
  const sample = search.sample === 'curl' ? 'curl' : 'javascript';
  const [params, setParams] = useState<Parameters>(defaults);
  const [result, setResult] = useState<Result | null>(null);
  const [resultEndpoint, setResultEndpoint] = useState<EndpointId>('market');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState('');
  const [filter, setFilter] = useState('');
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { setHydrated(true); }, []);
  const mutation = useMutation({ mutationFn: ({ id, parameters }: { id: EndpointId; parameters: Parameters }) => execute(id, parameters), onSuccess: (response, variables) => { setResult(response); setResultEndpoint(variables.id); } });
  const displayed = resultEndpoint === endpoint.id ? result ?? (endpoint.id === 'market' ? initial : null) : null;
  const path = buildPath(endpoint.id, params);
  const snippet = sample === 'curl' ? `curl --request GET \\\n  '${ENGINE_URL}${path}' \\\n  --header 'Accept: application/json'` : sdkExample(endpoint.id, params);
  const responseText = displayed ? JSON.stringify(displayed.ok ? displayed.data : { error: displayed.error }, null, 2) : '// Run a request to inspect the live response.';
  const record = displayed?.data && typeof displayed.data === 'object' ? displayed.data as Record<string, unknown> : {};
  const warning = typeof record['warning'] === 'string' ? record['warning'] : null;
  async function copy(text: string, target: string) { try { await navigator.clipboard.writeText(text); setCopied(target); setTimeout(() => setCopied(''), 2000); } catch { setCopied('Copy unavailable'); } }
  function choose(id: EndpointId) { void navigate({ search: prev => ({ ...prev, endpoint: id }) }); setMobileOpen(false); }
  function setTab(value: string) { void navigate({ search: prev => ({ ...prev, tab: value }) }); }
  return <div className="console-shell">
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`}>
      <a href="/" className="brand"><span className="brand-mark"><Layers3 size={21} /></span><span>PRISM<span className="brand-sub">CONSOLE</span></span></a>
      <div className="workspace"><span className="workspace-icon"><Terminal size={17} /></span><span>Developer workspace<small>Public environment</small></span><span className="status-dot" /></div>
      <div className="nav-caption">WORKSPACE</div>
      <button className={`nav-item ${tab === 'response' ? 'active' : ''}`} onClick={() => setTab('response')}><Terminal size={17} />API Playground<span className="nav-key">⌘ 1</span></button>
      <button className={`nav-item ${tab === 'sdk' ? 'active' : ''}`} onClick={() => setTab('sdk')}><Code2 size={17} />SDK & Integration<ArrowUpRight size={14} className="nav-end" /></button>
      <a className="nav-item" href={`${ENGINE_URL}/docs`} target="_blank" rel="noreferrer"><BookOpen size={17} />Documentation<ArrowUpRight size={14} className="nav-end" /></a>
      <div className="nav-caption endpoints-caption">PUBLIC ENDPOINTS <span>6</span></div>
      <div className="endpoint-search"><Search size={14} /><input aria-label="Find an endpoint" placeholder="Find an endpoint…" value={filter} onChange={e => setFilter(e.target.value)} /><span>/</span></div>
      <nav aria-label="Public endpoints">{endpoints.filter(e => `${e.name} ${e.path}`.toLowerCase().includes(filter.toLowerCase())).map(e => { const Icon = icons[e.id]; return <button key={e.id} className={`endpoint-nav ${e.id === endpoint.id ? 'selected' : ''}`} onClick={() => choose(e.id)}><Icon size={16} /><span>{e.name}</span><span className="get-mini">GET</span></button>; })}</nav>
      <div className="sidebar-bottom"><div className="open-source-card"><span className="small-icon"><Zap size={17} /></span><strong>Built for building.</strong><p>Real signals. Zero API keys.<br />Your next idea starts here.</p><a href={ENGINE_URL} target="_blank" rel="noreferrer">Explore the engine <ArrowUpRight size={14} /></a></div><div className="sidebar-footer"><span className="status-dot" />Public API available<span>v2.0</span></div></div>
    </aside>
    <div className="main-shell">
      <header className="topbar"><div className="breadcrumb"><button aria-label="Open navigation" className="mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><span>Workspace</span><ChevronRight size={13} /><strong>{tab === 'sdk' ? 'SDK & Integration' : 'API Playground'}</strong></div><div className="topbar-right"><span className="public-badge"><span className="status-dot" />Public environment</span><a href={ENGINE_URL} target="_blank" rel="noreferrer">Open 3D engine <ArrowUpRight size={14} /></a><span className="avatar">P</span></div></header>
      <main>
        <section className="intro"><div className="intro-copy"><div className="eyebrow"><span className="mini-line" /> THE PRISM DEVELOPER PLATFORM</div><h1>Good data. Great possibilities<span>.</span></h1><p>Explore live crypto signals. Inspect the evidence. Build something real.</p></div><span className="intro-graphic" aria-hidden="true"><Layers3 size={68} strokeWidth={.8} /><span className="graphic-orbit" /></span></section>
        <div className="features"><div><ShieldCheck size={18} /><span>No API key required</span></div><div><Globe2 size={18} /><span>Cross-origin ready</span></div><div><Braces size={18} /><span>JavaScript & TypeScript</span></div><a href={`${ENGINE_URL}/docs`} target="_blank" rel="noreferrer">Read the reference <ArrowRight size={15} /></a></div>
        <div className="section-heading"><div><h2>Your API playground</h2><p>A direct line to the engine. Pick an endpoint and give it a spin.</p></div><span className="version-badge">API v1 <span>•</span> SDK v2</span></div>
        <section className="playground">
          <div className="endpoint-tabs" aria-label="Choose endpoint">{endpoints.map(e => { const Icon = icons[e.id]; return <button key={e.id} className={endpoint.id === e.id ? 'selected' : ''} onClick={() => choose(e.id)}><Icon size={15} />{e.name}</button>; })}</div>
          <div className="request-content"><div className="request-title"><div><h3>{endpoint.name} <span>GET</span></h3><p>{endpoint.description}</p></div><a href={`${ENGINE_URL}${path}`} target="_blank" rel="noreferrer" aria-label="Open endpoint in a new tab"><ArrowUpRight size={18} /></a></div>
          <form onSubmit={e => { e.preventDefault(); mutation.mutate({ id: endpoint.id, parameters: { ...params } }); }}>
            <div className="url-row"><span className="method">GET</span><div className="url-text"><span>/api/public/v1</span>{path.replace('/api/public/v1', '')}</div><button className="copy-url" type="button" aria-label="Copy request URL" onClick={() => void copy(`${ENGINE_URL}${path}`, 'url')}>{copied === 'url' ? <Check size={16} /> : <Copy size={16} />}</button></div>
            <div className="parameters-heading">QUERY PARAMETERS<span>{endpoint.id === 'market' ? '4 parameters' : endpoint.id === 'token' ? '1 parameter' : 'No parameters'}</span></div>
            {endpoint.id === 'market' ? <div className="parameter-grid"><label>Limit<span className="field-type">integer</span><input aria-label="Limit" type="number" min={1} max={6000} required value={params.limit} onChange={e => setParams(p => ({ ...p, limit: Number(e.target.value) }))} /><small>Number of tokens · max 6,000</small></label><div><label htmlFor="category">Category<span className="field-type">string</span></label><Select value={params.category} onValueChange={category => setParams(p => ({ ...p, category }))}><SelectTrigger id="category" aria-label="Category"><SelectValue /></SelectTrigger><SelectContent>{categories.map(([id, label]) => id && <SelectItem key={id} value={id}>{label}</SelectItem>)}</SelectContent></Select><small>Filter by token category</small></div><label>Minimum trust<span className="field-type">integer</span><input aria-label="Minimum trust" type="number" min={0} max={100} value={params.minTrust} onChange={e => setParams(p => ({ ...p, minTrust: Number(e.target.value) }))} /><small>Trust score from 0 to 100</small></label><div><label htmlFor="include-watch">Include watchlist<span className="field-type">boolean</span></label><div className="switch-field"><Switch aria-label="Include watchlist" id="include-watch" checked={params.includeWatch} onCheckedChange={includeWatch => setParams(p => ({ ...p, includeWatch }))} /><span>{params.includeWatch ? 'true' : 'false'}</span></div><small>Also return unverified tokens</small></div></div> : endpoint.id === 'token' ? <div className="token-field"><label>Token ID<input aria-label="Token ID" required value={params.tokenId} onChange={e => setParams(p => ({ ...p, tokenId: e.target.value }))} /></label><small>Use a provider ID from the market response, for example pepe-pepe.</small></div> : <div className="no-params"><Check size={15} />This endpoint is ready to run. No configuration needed.</div>}
            <div className="request-footer"><span><ShieldCheck size={14} />No authentication. No credentials sent.</span><button type="submit" className="run-button" disabled={mutation.isPending || !hydrated}>{mutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Play size={14} fill="currentColor" />}{mutation.isPending ? 'Sending…' : 'Send request'}<span aria-hidden="true">↵</span></button></div>
          </form></div>
          <div className="response-heading"><div className="response-tabs"><button className={tab === 'response' ? 'selected' : ''} onClick={() => setTab('response')}><Braces size={15} />Response</button><button className={tab === 'sdk' ? 'selected' : ''} onClick={() => setTab('sdk')}><Code2 size={15} />Code snippet</button></div><div className="response-meta">{displayed && <><span className={displayed.ok ? 'success-label' : 'error-label'}><span className="status-dot" />{displayed.ok ? '200 OK' : 'Request failed'}</span><span>{displayed.duration.toLocaleString()} ms</span><span>{new TextEncoder().encode(responseText).length.toLocaleString()} B</span></>}<button aria-label="Copy response or snippet" onClick={() => void copy(tab === 'sdk' ? snippet : responseText, 'response')}>{copied === 'response' ? <Check size={15} /> : <Copy size={15} />}</button></div></div>
          {tab === 'response' ? <>{warning && <div className="warning"><AlertTriangle size={15} /><span>{warning}{record['stale'] === true ? ' This response is stale.' : ''}</span></div>}<div className="code-window"><div className="code-gutter">{responseText.split('\n').map((_, i) => <span key={i}>{i + 1}</span>)}</div><pre aria-label="JSON response"><JsonCode text={responseText} /></pre></div><div className="response-bottom"><span><span className="status-dot" />{displayed?.ok ? 'Live provider response' : displayed ? 'Upstream request unavailable' : 'Waiting for your request'}</span><span>application/json {displayed && <>· {displayed.at.replace('T', ' ').slice(0, 19)} UTC</>}</span></div></> : <><div className="snippet-toolbar"><div><button className={sample === 'javascript' ? 'selected' : ''} onClick={() => void navigate({ search: prev => ({ ...prev, sample: 'javascript' }) })}>JavaScript SDK</button><button className={sample === 'curl' ? 'selected' : ''} onClick={() => void navigate({ search: prev => ({ ...prev, sample: 'curl' }) })}>cURL</button></div><span>Ready to integrate</span></div><pre className="sdk-code" aria-label="SDK example"><JsonCode text={snippet} /></pre><div className="response-bottom"><span>Import the official ES module · no installation required</span><a href={`${ENGINE_URL}/sdk.d.ts`} target="_blank" rel="noreferrer">TypeScript definitions <ArrowUpRight size={13} /></a></div></>}
        </section>
        <div className="bottom-cards"><section className="integration-card"><div className="card-icon"><Code2 size={20} /></div><div><span className="card-eyebrow">LESS SETUP. MORE BUILDING.</span><h3>Meet your next favorite SDK.</h3><p>One import. Every endpoint. A typed interface to the entire PRISM engine.</p><button onClick={() => { setTab('sdk'); document.querySelector('.playground')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>Explore the JavaScript SDK <ArrowRight size={15} /></button></div><Code2 className="card-decoration" size={84} strokeWidth={.7} /></section><section className="trust-card"><ShieldCheck size={22} /><h3>Transparency, by design.</h3><p>Every trust score comes with its checks. No black boxes, no promises of safety.</p><a href={`${ENGINE_URL}/docs`} target="_blank" rel="noreferrer">How screening works <ArrowUpRight size={14} /></a></section></div>
        <footer className="main-footer"><span>PRISM Console <span> / </span> Built on real evidence.</span><span>Rule-based screening. Not an audit or financial advice.<CircleHelp size={13} /></span></footer>
      </main>
    </div>
  </div>;
}
