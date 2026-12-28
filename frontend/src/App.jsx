import { useState } from 'react';
import { Activity, ArrowUpRight, BarChart3, Bell, CheckCircle2, ChevronDown, CircleHelp, Clock3, FileSearch, Gauge, Globe2, LayoutDashboard, Menu, Monitor, Plus, Search, Settings, ShieldCheck, Smartphone, Tablet, TriangleAlert, X } from 'lucide-react';

const nav = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Start New Audit', icon: Plus },
  { label: 'Website Projects', icon: Globe2 },
  { label: 'Audit History', icon: Clock3 },
  { label: 'UI Issues', icon: TriangleAlert },
  { label: 'Reports', icon: FileSearch },
];
const initialAudits = [
  { name: 'Example storefront', url: 'https://example.com', date: 'No audits yet', status: 'Ready', score: '—' },
];

function Stat({ icon: Icon, label, value, note }) {
  return <article className="stat-card"><div className="stat-icon"><Icon size={19} /></div><p>{label}</p><strong>{value}</strong><small>{note}</small></article>;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [active, setActive] = useState('Overview');
  const [audits, setAudits] = useState(initialAudits);
  const [notice, setNotice] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [device, setDevice] = useState('All devices');

  async function startAudit(event) {
    event.preventDefault();
    let parsed;
    try { parsed = new URL(url); } catch { setNotice('Please enter a valid website URL, including https://'); return; }
    if (!['http:', 'https:'].includes(parsed.protocol)) { setNotice('Only HTTP and HTTPS websites are supported.'); return; }
    if (['localhost', '127.0.0.1', '::1'].includes(parsed.hostname)) { setNotice('Localhost targets are blocked for security.'); return; }
    setAudits(items => [{ name: parsed.hostname, url: parsed.href, date: 'Queued locally', status: 'Planned', score: '—' }, ...items]);
    setNotice('Project added to the dashboard. Browser scanning will be connected in the next development phase.');
    setUrl('');
  }

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Activity size={21}/></div><div><b>UI Audit</b><span>INTELLIGENCE PLATFORM</span></div><button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(({label, icon: Icon}) => <button key={label} className={`nav-item ${active === label ? 'active' : ''}`} onClick={() => { setActive(label); setMenuOpen(false); }}><Icon size={18}/><span>{label}</span>{label === 'UI Issues' && <i>0</i>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="security-card"><ShieldCheck size={19}/><b>Secure scanning</b><p>Scan only websites you own or are authorized to test.</p></div><button className="nav-item"><Settings size={18}/>Settings</button><button className="nav-item"><CircleHelp size={18}/>Help & support</button><div className="profile"><div className="avatar">SA</div><div><b>Workspace Admin</b><span>Personal workspace</span></div><ChevronDown size={16}/></div></div>
    </aside>
    {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation"/>}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20}/></button><span className="breadcrumb">Workspace <span>/</span> {active}</span></div><div className="top-actions"><span className="system-status"><i/> System operational</span><button className="icon-button" aria-label="Search"><Search size={18}/></button><button className="icon-button" aria-label="Notifications"><Bell size={18}/></button><div className="avatar small">SA</div></div></header>
      <div className="content">
        <section className="page-heading"><div><div className="eyebrow">WEBSITE QUALITY CONTROL</div><h1>{active}</h1><p>Discover visual issues, improve usability, and monitor website quality.</p></div><button className="secondary-button" onClick={() => setNotice('Audit history will appear here after the scanning engine is implemented.')}><Clock3 size={16}/> View history</button></section>
        <section className="hero-card"><div className="hero-copy"><div className="hero-tag"><span/> AI-POWERED WEBSITE INSPECTION</div><h2>Find UI issues before<br/>your users do.</h2><p>Run a visual and responsive audit to uncover layout inconsistencies, usability gaps, and accessibility concerns.</p><div className="hero-points"><span><CheckCircle2 size={15}/> Visual inspection</span><span><CheckCircle2 size={15}/> Responsive checks</span><span><CheckCircle2 size={15}/> Actionable reports</span></div></div><div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="scan-window"><div className="scan-top"><span/><span/><span/><i>LIVE PREVIEW</i></div><div className="scan-content"><div className="scan-side"/><div className="scan-main"><div className="scan-banner"/><div className="scan-row"><span/><span/><span/></div><div className="scan-footer"/></div></div><div className="scan-check"><CheckCircle2 size={17}/> Visual scan ready</div></div></div></section>
        <section className="section-head"><div><h3>Start a new audit</h3><p>Enter a public website URL to create an audit project.</p></div><span className="step-label">01 <i>/</i> 03</span></section>
        <form className="audit-form" onSubmit={startAudit}><label htmlFor="site-url">WEBSITE URL</label><div className="url-entry"><Globe2 size={19}/><input id="site-url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://yourwebsite.com" type="url" required/><button type="submit"><Plus size={17}/> Create audit</button></div><div className="form-hint"><ShieldCheck size={14}/> Only scan websites you own or have permission to test.</div></form>
        {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
        <section className="stats-grid"><Stat icon={Globe2} label="Websites tracked" value={audits.length === 1 && audits[0].status === 'Ready' ? '0' : audits.length} note="Projects in workspace"/><Stat icon={FileSearch} label="Pages audited" value="—" note="Scanner not connected yet"/><Stat icon={TriangleAlert} label="Issues detected" value="—" note="Awaiting first scan"/><Stat icon={Gauge} label="Average UI score" value="—" note="Available after audit"/></section>
        <section className="section-head projects-heading"><div><h3>Recent projects</h3><p>Your website audits and their latest status.</p></div><button className="text-button" onClick={() => setActive('Website Projects')}>View all <ArrowUpRight size={15}/></button></section>
        <div className="table-card"><div className="table-toolbar"><div className="table-title"><span className="live-dot"/> All projects <b>{audits.length}</b></div><div className="filters"><button className="filter-button" onClick={() => setDevice(device === 'All devices' ? 'Desktop' : 'All devices')}>{device} <ChevronDown size={15}/></button><button className="icon-button" aria-label="Search projects"><Search size={17}/></button></div></div><div className="table-scroll"><table><thead><tr><th>WEBSITE</th><th>LAST AUDIT</th><th>STATUS</th><th>UI SCORE</th><th/></tr></thead><tbody>{audits.map((audit, index) => <tr key={`${audit.url}-${index}`}><td><div className="site-cell"><div className="site-icon"><Globe2 size={17}/></div><div><b>{audit.name}</b><span>{audit.url}</span></div></div></td><td>{audit.date}</td><td><span className="status-pill">{audit.status}</span></td><td>{audit.score}</td><td><button className="icon-button" aria-label="Project actions"><ArrowUpRight size={17}/></button></td></tr>)}</tbody></table></div><div className="table-foot">Showing {audits.length} project{audits.length === 1 ? '' : 's'} <span>Dashboard foundation · Audit engine coming next</span></div></div>
        <section className="next-steps"><div className="next-icon"><BarChart3 size={19}/></div><div><b>What happens next?</b><p>Connect the Playwright scanning engine to discover pages, capture device screenshots, and generate evidence-backed UI findings.</p></div><div className="device-icons"><Monitor/><Tablet/><Smartphone/></div></section>
        <footer>UI Audit System <span>·</span> Built for better web experiences</footer>
      </div>
    </main>
  </div>;
}

import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowUpRight, BarChart3, Bell, CheckCircle2, ChevronDown, CircleHelp, Clock3, FileSearch, Gauge, Globe2, LayoutDashboard, Menu, Monitor, Plus, Search, Settings, ShieldCheck, Smartphone, Tablet, TriangleAlert, X, Download, RefreshCw } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || '';
const nav = [{label:'Overview',icon:LayoutDashboard},{label:'Start New Audit',icon:Plus},{label:'Website Projects',icon:Globe2},{label:'Audit History',icon:Clock3},{label:'UI Issues',icon:TriangleAlert},{label:'Reports',icon:FileSearch}];
function Stat({icon:Icon,label,value,note}){return <article className="stat-card"><div className="stat-icon"><Icon size={19}/></div><p>{label}</p><strong>{value}</strong><small>{note}</small></article>}
function App(){
 const [url,setUrl]=useState(''); const [active,setActive]=useState('Overview'); const [audits,setAudits]=useState([]);
 const [selected,setSelected]=useState(null); const [notice,setNotice]=useState(''); const [menuOpen,setMenuOpen]=useState(false);
 const [loading,setLoading]=useState(false); const [filter,setFilter]=useState('All');
 const current=selected || audits[0] || null;
 async function loadAudits(){try{const r=await fetch(`${API}/api/audits`);const d=await r.json();if(r.ok)setAudits(d.items||[]);}catch{setNotice('API se connection nahi ho pa raha. Backend start karke refresh karein.');}}
 useEffect(()=>{loadAudits();},[]);
 useEffect(()=>{const pending=audits.filter(a=>a.status==='running'||a.status==='queued');if(!pending.length)return;const timer=setInterval(async()=>{await loadAudits();},2500);return()=>clearInterval(timer);},[audits]);
 async function startAudit(e){e.preventDefault();setLoading(true);setNotice('');try{const r=await fetch(`${API}/api/audits`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Audit start nahi hua.');setSelected(d.audit);setNotice('Audit start ho gaya. Pages aur devices scan ho rahe hain.');setUrl('');setActive('Audit History');await loadAudits();}catch(err){setNotice(err.message);}finally{setLoading(false);}}
 async function openAudit(id){try{const r=await fetch(`${API}/api/audits/${id}`);const d=await r.json();if(r.ok)setSelected(d.audit);else setNotice(d.error);}catch{setNotice('Audit details load nahi ho paaye.');}}
 const issues=current?.issues||[]; const counts=current?.counts||{};
 const visibleIssues=useMemo(()=>filter==='All'?issues:issues.filter(x=>x.severity===filter.toLowerCase()),[issues,filter]);
 const report=(kind)=>current?.id&&window.open(`${API}/api/audits/${current.id}/report.${kind}`,'_blank','noopener');
 return <div className="app-shell">
 <aside className={`sidebar ${menuOpen?'sidebar-open':''}`}><div className="brand"><div className="brand-mark"><Activity size={21}/></div><div><b>UI Audit</b><span>INTELLIGENCE PLATFORM</span></div><button className="icon-button close-menu" onClick={()=>setMenuOpen(false)}><X size={18}/></button></div><div className="workspace-label">WORKSPACE</div><nav>{nav.map(({label,icon:Icon})=><button key={label} className={`nav-item ${active===label?'active':''}`} onClick={()=>{setActive(label);setMenuOpen(false);}}><Icon size={18}/><span>{label}</span>{label==='UI Issues'&&<i>{issues.length}</i>}</button>)}</nav><div className="sidebar-bottom"><div className="security-card"><ShieldCheck size={19}/><b>Secure scanning</b><p>Scan only websites you own or are authorized to test.</p></div><button className="nav-item"><Settings size={18}/>Settings</button><button className="nav-item"><CircleHelp size={18}/>Help & support</button><div className="profile"><div className="avatar">SA</div><div><b>Workspace Admin</b><span>Personal workspace</span></div><ChevronDown size={16}/></div></div></aside>
 {menuOpen&&<button className="scrim" onClick={()=>setMenuOpen(false)}/>}
 <main className="main-area"><header className="topbar"><div className="top-left"><button className="icon-button mobile-menu" onClick={()=>setMenuOpen(true)}><Menu size={20}/></button><span className="breadcrumb">Workspace <span>/</span> {active}</span></div><div className="top-actions"><span className="system-status"><i/> API connected</span><button className="icon-button" onClick={loadAudits} title="Refresh"><RefreshCw size={17}/></button><button className="icon-button"><Bell size={18}/></button><div className="avatar small">SA</div></div></header>
 <div className="content"><section className="page-heading"><div><div className="eyebrow">WEBSITE QUALITY CONTROL</div><h1>{active}</h1><p>Website scan karein, UI issues identify karein aur reports download karein.</p></div><button className="secondary-button" onClick={()=>{setActive('Audit History');loadAudits();}}><Clock3 size={16}/> View history</button></section>
 <section className="hero-card"><div className="hero-copy"><div className="hero-tag"><span/> PLAYWRIGHT WEBSITE INSPECTION</div><h2>Find UI issues before<br/>your users do.</h2><p>Desktop, tablet aur mobile par pages scan karke responsive, accessibility aur browser issues find karein.</p><div className="hero-points"><span><CheckCircle2 size={15}/> Visual evidence</span><span><CheckCircle2 size={15}/> Responsive checks</span><span><CheckCircle2 size={15}/> PDF reports</span></div></div><div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="scan-window"><div className="scan-top"><span/><span/><span/><i>LIVE PREVIEW</i></div><div className="scan-content"><div className="scan-side"/><div className="scan-main"><div className="scan-banner"/><div className="scan-row"><span/><span/><span/></div><div className="scan-footer"/></div></div><div className="scan-check"><CheckCircle2 size={17}/> Scanner ready</div></div></div></section>
 <section className="section-head"><div><h3>Start a new audit</h3><p>Public website URL enter karein (permission required).</p></div><span className="step-label">01 <i>/</i> 03</span></section>
 <form className="audit-form" onSubmit={startAudit}><label htmlFor="site-url">WEBSITE URL</label><div className="url-entry"><Globe2 size={19}/><input id="site-url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://yourwebsite.com" type="url" required/><button type="submit" disabled={loading}>{loading?<RefreshCw size={16} className="spin"/>:<Plus size={17}/>} {loading?'Starting...':'Start audit'}</button></div><div className="form-hint"><ShieldCheck size={14}/> Local/private network URLs security ke liye blocked hain.</div></form>
 {notice&&<div className="notice" role="status">{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
 <section className="stats-grid"><Stat icon={Globe2} label="Websites tracked" value={audits.length} note="Saved in current API session"/><Stat icon={FileSearch} label="Pages audited" value={current?.summary?.pagesScanned??'—'} note="Latest selected audit"/><Stat icon={TriangleAlert} label="Issues detected" value={current?.summary?.issueCount??'—'} note="Latest selected audit"/><Stat icon={Gauge} label="Average UI score" value={current?.score!=null?`${current.score}/100`:'—'} note="Latest selected audit"/></section>
 <section className="section-head projects-heading"><div><h3>Recent audits</h3><p>Audit jobs and their latest status.</p></div><button className="text-button" onClick={loadAudits}>Refresh <RefreshCw size={14}/></button></section>
 <div className="table-card"><div className="table-toolbar"><div className="table-title"><span className="live-dot"/> All audits <b>{audits.length}</b></div></div><div className="table-scroll"><table><thead><tr><th>WEBSITE</th><th>DATE</th><th>STATUS</th><th>ISSUES</th><th>SCORE</th><th/></tr></thead><tbody>{audits.map(a=><tr key={a.id}><td><div className="site-cell"><div className="site-icon"><Globe2 size={17}/></div><div><b>{new URL(a.url).hostname}</b><span>{a.url}</span></div></div></td><td>{new Date(a.createdAt).toLocaleString()}</td><td><span className="status-pill">{a.status}</span></td><td>{a.issueCount??a.summary?.issueCount??'—'}</td><td>{a.score==null?'—':a.score+'/100'}</td><td><button className="icon-button" onClick={()=>openAudit(a.id)} title="Open audit"><ArrowUpRight size={17}/></button></td></tr>)}</tbody></table></div><div className="table-foot">Showing {audits.length} audits <span>Scanner: Playwright + axe-core</span></div></div>
 {current&&<><section className="section-head projects-heading"><div><h3>Audit details</h3><p>{current.url} · {current.status}</p></div><div className="filters"><button className="filter-button" onClick={()=>report('pdf')} disabled={current.status!=='completed'}><Download size={14}/> PDF</button><button className="filter-button" onClick={()=>report('json')} disabled={current.status!=='completed'}>JSON</button><button className="filter-button" onClick={()=>report('html')} disabled={current.status!=='completed'}>HTML</button></div></section>
 {current.status==='running'||current.status==='queued'?<div className="notice"><RefreshCw size={15} className="spin"/> Website scan running. Dashboard automatically refresh ho raha hai.</div>:current.status==='failed'?<div className="notice">{current.error||'Audit failed.'}</div>:<><div className="issue-toolbar"><span>Filter issues</span>{['All','Critical','High','Medium','Low'].map(x=><button className={filter===x?'selected':''} key={x} onClick={()=>setFilter(x)}>{x} {x==='All'?issues.length:counts[x.toLowerCase()]||0}</button>)}</div><div className="table-card issue-list">{visibleIssues.map(x=><article className="issue-row" key={x.id}><div><span className={`severity ${x.severity}`}>{x.severity}</span><b>{x.title}</b><p>{x.description}</p><small>{x.category} · {x.pageUrl}</small>{x.recommendation&&<p className="recommendation">Fix: {x.recommendation}</p>}</div></article>)}{!visibleIssues.length&&<div className="empty-state">Is filter me koi issue nahi mila.</div>}</div>
 <section className="section-head projects-heading"><div><h3>Screenshot evidence</h3><p>Desktop, tablet aur mobile captured screenshots.</p></div></section><div className="screenshots-grid">{(current.annotatedScreenshots||current.screenshots||[]).map((s,i)=><article className="screenshot-card" key={i}><img src={`data:image/png;base64,${s.annotatedImage||s.image}`} alt={s.viewport+' screenshot'}/><b>{s.viewport} · {s.width}×{s.height}</b><small>{s.pageUrl}</small></article>)}</div></>}</>}
 <section className="next-steps"><div className="next-icon"><BarChart3 size={19}/></div><div><b>Scanner capabilities</b><p>Same-origin page discovery, responsive screenshots, DOM checks, axe-core accessibility findings and downloadable reports.</p></div><div className="device-icons"><Monitor/><Tablet/><Smartphone/></div></section><footer>UI Audit System <span>·</span> Playwright Website Quality Platform</footer>
 </div></main></div>;
}
export default App;
