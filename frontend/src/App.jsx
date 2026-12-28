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
