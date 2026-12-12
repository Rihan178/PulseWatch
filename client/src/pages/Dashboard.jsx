import { useEffect, useMemo, useState } from 'react';
import { Activity, Plus, RefreshCw, Trash2, ArrowUpRight, Clock3, ShieldCheck, AlertTriangle, History, Zap, Globe, ChartNoAxesColumn, CircleCheck, Search, X } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../api';

const formatTime = value => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const statusLabel = status => status === 'UP' ? 'Operational' : status === 'DOWN' ? 'Down' : 'Pending';

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', url: '', intervalMinutes: 5 });
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState({});
  const [expanded, setExpanded] = useState({});
  const [history, setHistory] = useState({});
  const [historyLoading, setHistoryLoading] = useState({});
  const [search, setSearch] = useState('');

  async function load(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    try {
      setError('');
      const { data } = await api.get('/monitors');
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load monitors. Check that the server and database are running.');
    } finally { setLoading(false); setRefreshing(false); }
  }
  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await api.post('/monitors', { ...form, intervalMinutes: Number(form.intervalMinutes) });
      setForm({ name: '', url: '', intervalMinutes: 5 }); setShowForm(false);
      setNotice('Monitor created and initial health check completed.'); await load(true);
    } catch (e) { setError(e.response?.data?.message || e.message || 'Could not add monitor'); }
    finally { setBusy(false); }
  }
  async function check(id) {
    setChecking(p => ({ ...p, [id]: true })); setError(''); setNotice('');
    try { await api.post(`/monitors/${id}/check`); setNotice('Health check completed.');
      await load(true); if (expanded[id]) await fetchHistory(id);
    }
    catch (e) { setError(e.response?.data?.message || 'Check failed'); }
    finally { setChecking(p => ({ ...p, [id]: false })); }
  }
  async function remove(id) {
    if (!window.confirm('Delete this monitor and its check history?')) return;
    setError('');
    try { await api.delete(`/monitors/${id}`); setExpanded(p => ({ ...p, [id]: false })); setHistory(p => { const n={...p}; delete n[id]; return n; }); setNotice('Monitor deleted.'); await load(true); }
    catch (e) { setError(e.response?.data?.message || 'Delete failed'); }
  }
  async function fetchHistory(id) {
    setHistoryLoading(p => ({ ...p, [id]: true }));
    try { const { data } = await api.get(`/monitors/${id}`); setHistory(p => ({ ...p, [id]: data.checks || [] })); }
    catch (e) { setError(e.response?.data?.message || 'Could not load check history'); }
    finally { setHistoryLoading(p => ({ ...p, [id]: false })); }
  }
  async function toggleHistory(id) {
    const next = !expanded[id]; setExpanded(p => ({ ...p, [id]: next }));
    if (next) await fetchHistory(id);
  }

  const up = items.filter(x => x.status === 'UP').length;
  const down = items.filter(x => x.status === 'DOWN').length;
  const uptime = items.length ? (items.reduce((sum, m) => sum + Number(m.uptimePercent ?? 100), 0) / items.length).toFixed(1) : '—';
  const avgResponse = items.filter(m => m.lastResponseTime != null).length ? Math.round(items.reduce((sum,m) => sum + (m.lastResponseTime || 0),0) / items.filter(m => m.lastResponseTime != null).length) : null;
  const filtered = items.filter(m => `${m.name} ${m.url}`.toLowerCase().includes(search.toLowerCase()));
  const chartData = useMemo(() => {
    const checks = Object.values(history).flat().sort((a,b) => new Date(a.checkedAt)-new Date(b.checkedAt));
    if (checks.length) return checks.slice(-24).map(c => ({ time: formatTime(c.checkedAt), response: Number(c.responseTime || 0), status: c.status }));
    return items.filter(m => m.lastCheckedAt).slice(-12).map(m => ({ time: formatTime(m.lastCheckedAt), response: Number(m.lastResponseTime || 0), status: m.status }));
  }, [history, items]);
  const recentActivity = [...items].sort((a,b) => new Date(b.lastCheckedAt || b.createdAt)-new Date(a.lastCheckedAt || a.createdAt)).slice(0,5);

  return <main className="dashboard professional-dashboard">
    <section className="hero professional-hero">
      <div><div className="eyebrow"><span className="eyebrow-dot"/> MONITORING OVERVIEW</div><h1>API Health <span>Dashboard</span></h1><p>Track availability, latency, and endpoint health in one place.</p></div>
      <div className="hero-controls"><span className="range-chip"><Clock3 size={15}/> Live overview</span><button className="primary-btn hero-add" onClick={() => setShowForm(v => !v)}><Plus size={18}/>{showForm ? 'Close form' : 'Add monitor'}</button></div>
    </section>
    {error && <div className="error-box" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error"><X size={15}/></button></div>}
    {notice && <div className="success-box" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message"><X size={15}/></button></div>}
    {showForm && <section className="panel add-panel"><div className="panel-heading"><div><h2>Add an endpoint</h2><p className="muted">Set up a public HTTP/HTTPS URL to monitor.</p></div></div>
      <form className="monitor-form" onSubmit={add}>
        <label>Monitor name<input required maxLength="80" placeholder="Production API" value={form.name} onChange={e => setForm({...form,name:e.target.value})}/></label>
        <label>Endpoint URL<input required type="url" placeholder="https://example.com/health" value={form.url} onChange={e => setForm({...form,url:e.target.value})}/></label>
        <label>Check interval<select value={form.intervalMinutes} onChange={e => setForm({...form,intervalMinutes:Number(e.target.value)})}><option value="1">Every minute</option><option value="5">Every 5 minutes</option><option value="10">Every 10 minutes</option><option value="30">Every 30 minutes</option><option value="60">Every hour</option></select></label>
        <button disabled={busy} className="primary-btn">{busy ? 'Creating…' : 'Create monitor'}</button>
      </form>
    </section>}

    <section className="stats-grid professional-stats">
      <Stat icon={<ShieldCheck/>} label="Average uptime" value={`${uptime}${uptime !== '—' ? '%' : ''}`} tone="green" sub="Across monitored endpoints"/>
      <Stat icon={<Zap/>} label="Avg. response time" value={avgResponse == null ? '—' : `${avgResponse} ms`} tone="blue" sub="Latest successful and failed checks"/>
      <Stat icon={<Globe/>} label="Total monitors" value={items.length} tone="purple" sub={`${up} operational · ${down} down`}/>
      <Stat icon={<AlertTriangle/>} label="Down endpoints" value={down} tone="orange" sub={down ? 'Needs attention' : 'All clear right now'}/>
    </section>

    <section className="analytics-grid">
      <div className="panel chart-panel"><div className="panel-heading"><div><div className="panel-title-with-icon"><ChartNoAxesColumn size={18}/><h2>API Response Time</h2></div><p className="muted">Latest recorded checks · milliseconds</p></div><span className="chart-legend"><i/> Response time</span></div>
        <div className="chart-wrap">{chartData.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{top:8,right:12,left:0,bottom:0}}><defs><linearGradient id="responseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#39a9ff" stopOpacity={0.28}/><stop offset="95%" stopColor="#39a9ff" stopOpacity={0.01}/></linearGradient></defs><CartesianGrid stroke="#23334b" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="time" tick={{fill:'#93a5bf',fontSize:11}} axisLine={{stroke:'#31415b'}} tickLine={false}/><YAxis tick={{fill:'#93a5bf',fontSize:11}} axisLine={false} tickLine={false} width={48}/><Tooltip contentStyle={{background:'#101b2d',border:'1px solid #2a3c58',borderRadius:10,color:'#edf4ff'}} formatter={v=>[`${v} ms`,'Response time']}/><Area type="monotone" dataKey="response" stroke="#31a5ff" strokeWidth={2.5} fill="url(#responseFill)" activeDot={{r:5,fill:'#31a5ff',stroke:'#d9f0ff',strokeWidth:2}}/></AreaChart></ResponsiveContainer> : <ChartEmpty text="Run a check on an endpoint to populate the response-time chart."/>}</div>
      </div>
      <div className="panel uptime-panel"><div className="panel-heading"><div><div className="panel-title-with-icon"><CircleCheck size={18}/><h2>Uptime overview</h2></div><p className="muted">Current calculated availability</p></div></div>
        <div className="uptime-visual"><div className="uptime-ring" style={{'--uptime': `${Number(uptime === '—' ? 0 : uptime)}%`}}><div><strong>{uptime}{uptime !== '—' ? '%' : ''}</strong><span>Uptime</span></div></div><div className="uptime-key"><span><i className="green-dot"/> Operational <b>{up}</b></span><span><i className="red-dot"/> Down <b>{down}</b></span></div></div>
        <div className="uptime-note"><span className="live-dot"/> {items.length ? 'Based on stored recent check history' : 'Add a monitor to start collecting availability data'}</div>
      </div>
    </section>

    <section className="lower-grid">
      <div className="panel monitors-panel"><div className="panel-heading"><div><div className="panel-title-with-icon"><Activity size={18}/><h2>Monitors status</h2></div><p className="muted">Manage endpoints and view recent check history</p></div><button className="icon-btn refresh-btn" title="Refresh monitors" aria-label="Refresh monitors" disabled={refreshing} onClick={() => load(true)}><RefreshCw className={refreshing ? 'spin' : ''} size={17}/></button></div>
        <div className="monitor-search"><Search size={15}/><input placeholder="Search monitors…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
        {loading ? <div className="empty-state">Loading monitors…</div> : filtered.length === 0 ? <div className="empty-state"><div className="empty-icon"><Activity size={25}/></div><h3>{items.length ? 'No matching monitors' : 'No monitors yet'}</h3><p>{items.length ? 'Try another search term.' : 'Add your first endpoint to start tracking its health.'}</p>{!items.length && <button className="primary-btn" onClick={()=>setShowForm(true)}><Plus size={17}/> Add your first monitor</button>}</div> :
          <div className="monitor-table"><div className="monitor-table-head"><span>API name</span><span>Status</span><span>Response</span><span>Uptime</span><span>Last checked</span><span>Actions</span></div>
            {filtered.map(m=><article className="monitor-table-row" key={m._id}><div className="api-name-cell"><span className={`mini-status ${m.status==='UP'?'up':m.status==='DOWN'?'down':'pending'}`}/><div><strong>{m.name}</strong><a href={m.url} target="_blank" rel="noreferrer" title={m.url}>{m.url}<ArrowUpRight size={12}/></a></div></div><span><span className={`status-pill ${String(m.status||'pending').toLowerCase()}`}>{statusLabel(m.status)}</span></span><strong className="response-cell">{m.lastResponseTime != null ? `${m.lastResponseTime} ms` : '—'}</strong><strong className="uptime-cell">{m.uptimePercent ?? 100}%</strong><span className="checked-cell">{m.lastCheckedAt ? formatTime(m.lastCheckedAt) : 'Not checked'}</span><div className="table-actions"><button className="icon-btn" title="Check now" aria-label={`Check ${m.name} now`} disabled={!!checking[m._id]} onClick={()=>check(m._id)}><RefreshCw className={checking[m._id]?'spin':''} size={14}/></button><button className="icon-btn" title="History" aria-label={`Toggle ${m.name} history`} onClick={()=>toggleHistory(m._id)}>{expanded[m._id]?<X size={14}/>:<History size={14}/>}</button><button className="icon-btn danger" title="Delete" aria-label={`Delete ${m.name}`} onClick={()=>remove(m._id)}><Trash2 size={14}/></button></div>
              {expanded[m._id] && <div className="history-panel table-history"><div className="history-heading"><History size={15}/><strong>Recent check history</strong></div>{historyLoading[m._id]?<p className="muted">Loading history…</p>:history[m._id]?.length?<div className="history-list">{history[m._id].map(c=><div className="history-item" key={c._id}><span className={`history-status ${c.status==='UP'?'good':'bad'}`}>{c.status}</span><span>{c.statusCode?`HTTP ${c.statusCode}`:(c.errorMessage||'No response')}</span><span>{c.responseTime} ms</span><time>{new Date(c.checkedAt).toLocaleString()}</time></div>)}</div>:<p className="muted">No checks recorded yet.</p>}</div>}
            </article>)}
          </div>}
      </div>
      <div className="panel activity-panel"><div className="panel-heading"><div><div className="panel-title-with-icon"><Clock3 size={18}/><h2>Recent activity</h2></div><p className="muted">Latest monitor events</p></div></div>{recentActivity.length ? <div className="activity-list">{recentActivity.map(m=><div className="activity-item" key={m._id}><span className={`activity-dot ${m.status==='UP'?'up':m.status==='DOWN'?'down':'pending'}`}/><div><strong>{m.status==='UP'?`${m.name} is operational`:m.status==='DOWN'?`${m.name} is down`:`${m.name} monitor created`}</strong><span>{m.lastResponseTime != null?`${m.lastResponseTime} ms response`:m.url}</span></div><time>{m.lastCheckedAt?formatTime(m.lastCheckedAt):'New'}</time></div>)}</div> : <ChartEmpty text="Activity will appear after you add a monitor." compact/>}</div>
    </section>
  </main>;
}

function Stat({icon,label,value,tone,sub}) { return <div className={`stat-card professional-stat ${tone}`}><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-content"><p>{label}</p><strong>{value}</strong><span>{sub}</span></div></div>; }
function ChartEmpty({text,compact=false}) { return <div className={`chart-empty ${compact?'compact':''}`}><Activity size={compact?20:28}/><p>{text}</p></div>; }
