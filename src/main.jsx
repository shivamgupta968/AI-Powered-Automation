import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, Check,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Command,
  FileText, Filter, Hash, Image, LayoutDashboard, Lightbulb, Link2,
  Menu, MessageSquareText, MoreHorizontal, Plus, Search, Send, Settings,
  Sparkles, TrendingUp, WandSparkles, X, Instagram, Linkedin, Youtube,
  Facebook, CalendarCheck, Zap, Trash2, Copy, Eye, ListTodo, BarChart3
} from 'lucide-react'
import './style.css'

const initialPosts = [
  { id: 1, title: '5 ways to build a consistent content habit', channel: 'Instagram', date: '2026-12-05', time: '10:30', status: 'Scheduled', type: 'Carousel', color: 'violet', text: 'Consistency beats intensity. Build a content rhythm your audience can count on.' },
  { id: 2, title: 'Behind the scenes: our creative process', channel: 'LinkedIn', date: '2026-12-06', time: '14:00', status: 'Draft', type: 'Text post', color: 'blue', text: 'A look behind the scenes at how our team turns ideas into useful content.' },
  { id: 3, title: 'A simple framework for better storytelling', channel: 'Facebook', date: '2026-12-07', time: '09:00', status: 'Queued', type: 'Image', color: 'orange', text: 'Start with the problem, show the journey, and make the takeaway memorable.' },
  { id: 4, title: 'Weekly product update and community notes', channel: 'Instagram', date: '2026-12-09', time: '17:30', status: 'Scheduled', type: 'Reel', color: 'pink', text: 'This week in product: a few small improvements with a big impact.' },
]
const nav = [
  { label: 'Workspace', items: [{ name: 'Overview', icon: LayoutDashboard }, { name: 'AI Studio', icon: Sparkles }, { name: 'Calendar', icon: CalendarDays }, { name: 'Content queue', icon: ListTodo }] },
  { label: 'Manage', items: [{ name: 'Analytics', icon: BarChart3 }, { name: 'Library', icon: Image }, { name: 'Integrations', icon: Link2 }] },
]
const channels = [
  { name: 'Instagram', icon: Instagram, color: 'pink' },
  { name: 'LinkedIn', icon: Linkedin, color: 'blue' },
  { name: 'Facebook', icon: Facebook, color: 'indigo' },
  { name: 'YouTube', icon: Youtube, color: 'red' },
]
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function App() {
  const [active, setActive] = useState('Overview')
  const [posts, setPosts] = useState(() => {
    try { return JSON.parse(localStorage.getItem('orbit-posts')) || initialPosts } catch { return initialPosts }
  })
  const [showComposer, setShowComposer] = useState(false)
  const [showGenerator, setShowGenerator] = useState(false)
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [month, setMonth] = useState('December 2026')
  const [form, setForm] = useState({ title: '', channel: 'Instagram', date: '2026-12-08', time: '11:00', type: 'Post', text: '' })
  const [prompt, setPrompt] = useState('Create an engaging post about building a consistent content strategy for small businesses.')
  const [tone, setTone] = useState('Friendly')
  const [generated, setGenerated] = useState('')
  const [provider, setProvider] = useState('auto')
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiStatus, setAiStatus] = useState({ openai: false, gemini: false })
  const [filter, setFilter] = useState('All')

  const savePosts = (next) => {
    setPosts(next)
    localStorage.setItem('orbit-posts', JSON.stringify(next))
  }
  const filtered = useMemo(() => posts.filter(p => (filter === 'All' || p.status === filter) && (p.title + p.channel).toLowerCase().includes(query.toLowerCase())), [posts, filter, query])
  const addPost = () => {
    if (!form.title.trim()) return setNotice('Add a post title before saving.')
    const next = [{ ...form, id: Date.now(), status: 'Scheduled', color: 'green' }, ...posts]
    savePosts(next); setShowComposer(false); setForm({ ...form, title: '', text: '' }); setNotice('Your post has been added to the content queue.')
  }
  const generate = async () => {
    if (!prompt.trim()) return setNotice('Describe the content you want to create.')
    setIsGenerating(true)
    setGenerated('')
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, tone, provider })
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'AI generation failed. Check provider configuration.')
      setGenerated(data.text || '')
      setNotice(`Generated with ${data.provider === 'openai' ? 'OpenAI' : 'Google Gemini'}.`)
    } catch (error) {
      setNotice(error.message || 'Unable to reach the AI service.')
    } finally { setIsGenerating(false) }
  }
  const useGenerated = () => {
    setForm({ ...form, title: 'A fresh perspective on content strategy', text: generated, channel: 'Instagram' })
    setShowGenerator(false); setShowComposer(true)
  }
  const removePost = (id) => { savePosts(posts.filter(p => p.id !== id)); setNotice('Post removed from your workspace.') }
  const copy = async (text) => { try { await navigator.clipboard.writeText(text); setNotice('Copied to clipboard.') } catch { setNotice('Clipboard access is not available in this browser.') } }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>orbit<span className="brand-dot">.</span></span><button className="mobile-close icon-btn" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">S</div><div><strong>Studio workspace</strong><small>Free plan</small></div><ChevronDown size={15}/></div>
      {nav.map(group => <div className="nav-group" key={group.label}><div className="nav-label">{group.label}</div>{group.items.map(item => <button key={item.name} className={`nav-item ${active === item.name ? 'selected' : ''}`} onClick={() => { setActive(item.name); setMobileNav(false) }}><item.icon size={18}/><span>{item.name}</span>{item.name === 'Content queue' && <em>{posts.length}</em>}</button>)}</div>)}
      <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Zap size={16}/></div><strong>Make more time for ideas</strong><p>Explore advanced AI workflows and team tools.</p><button onClick={() => setNotice('You are viewing the starter workspace.')}>Explore plans <ArrowUpRight size={14}/></button></div><button className="nav-item"><CircleHelp size={18}/>Help center</button><button className="nav-item"><Settings size={18}/>Settings</button><div className="profile"><div className="profile-avatar">SG</div><div><strong>Shivam Gupta</strong><small>Personal account</small></div><MoreHorizontal size={18}/></div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{active}</strong></div></div><div className="topbar-actions"><div className="search-box"><Search size={16}/><input placeholder="Search anything..." value={query} onChange={e => setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><button className="icon-btn notification"><Bell size={18}/><i/></button><div className="top-avatar">SG</div></div></header>

      <div className="content">
        <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR CREATIVE HQ</div><h1>{active === 'Overview' ? 'Good evening, Shivam' : active}</h1><p className="subhead">{active === 'Overview' ? 'Here’s what’s happening across your social channels.' : 'Plan, create and organize your social content in one place.'}</p></div><div className="header-buttons"><button className="btn secondary" onClick={async () => { setShowGenerator(true); try { const r = await fetch('/api/ai/status'); const s = await r.json(); setAiStatus(s.providers || { openai: false, gemini: false }) } catch { setAiStatus({ openai: false, gemini: false }) } }}><WandSparkles size={16}/> AI generate</button><button className="btn primary" onClick={() => setShowComposer(true)}><Plus size={17}/> Create post</button></div></div>

        <section className="stats-grid">
          <Stat title="Total reach" value="24.8k" change="+12.8%" icon={Activity} note="vs. last 30 days" />
          <Stat title="Engagement rate" value="6.24%" change="+2.4%" icon={TrendingUp} note="vs. last 30 days" />
          <Stat title="Posts published" value="38" change="+8.1%" icon={FileText} note="this month" />
          <Stat title="Scheduled posts" value={String(posts.filter(p => p.status === 'Scheduled' || p.status === 'Queued').length).padStart(2, '0')} change="On track" icon={CalendarCheck} note="ready to go" />
        </section>

        <div className="dashboard-grid">
          <section className="panel performance-panel"><div className="panel-heading"><div><h2>Performance overview</h2><p>A snapshot of your channel growth</p></div><button className="select-btn">Last 7 days <ChevronDown size={14}/></button></div><div className="chart-summary"><div><strong>18,492</strong><span><ArrowUpRight size={14}/> 8.4% <small>vs last week</small></span></div><div className="chart-legend"><i/> Reach <i className="legend-two"/> Engagement</div></div><div className="chart"><div className="chart-y"><span>20k</span><span>15k</span><span>10k</span><span>5k</span><span>0</span></div><div className="chart-plot"><div className="grid-lines"><i/><i/><i/><i/><i/></div><svg viewBox="0 0 680 190" preserveAspectRatio="none" aria-label="Illustrative reach and engagement trend"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#20d6b0" stopOpacity=".22"/><stop offset="1" stopColor="#20d6b0" stopOpacity="0"/></linearGradient></defs><path d="M0 144 C35 130 48 138 78 119 S126 129 158 99 S204 117 238 91 S282 102 318 77 S362 89 397 68 S440 80 476 57 S523 73 557 42 S620 53 680 19 L680 190 L0 190Z" fill="url(#area)"/><path d="M0 144 C35 130 48 138 78 119 S126 129 158 99 S204 117 238 91 S282 102 318 77 S362 89 397 68 S440 80 476 57 S523 73 557 42 S620 53 680 19" fill="none" stroke="#22d6b2" strokeWidth="3" vectorEffect="non-scaling-stroke"/><path d="M0 166 C42 160 56 151 92 158 S145 144 180 151 S229 139 267 143 S315 130 352 137 S401 124 440 132 S488 117 526 126 S575 111 611 116 S649 105 680 108" fill="none" stroke="#8c83ff" strokeWidth="2.5" strokeDasharray="5 5" vectorEffect="non-scaling-stroke"/></svg><div className="chart-x"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div></section>
          <section className="panel channels-panel"><div className="panel-heading"><div><h2>Connected channels</h2><p>Your social presence</p></div><button className="icon-btn"><MoreHorizontal size={19}/></button></div><div className="channel-list">{channels.map((c, i) => <div className="channel-row" key={c.name}><div className={`channel-icon ${c.color}`}><c.icon size={18}/></div><div className="channel-info"><strong>{c.name}</strong><small>{['@studio.orbit','Shivam Gupta','Orbit Studio','Orbit Creative'][i]}</small></div><span className="connected"><i/> Connected</span></div>)}</div><button className="add-channel" onClick={() => setActive('Integrations')}><Plus size={16}/> Connect a channel</button></section>
        </div>

        <section className="panel posts-panel"><div className="panel-heading"><div><h2>Upcoming content</h2><p>Your latest drafts and scheduled posts</p></div><div className="post-tools"><button className="select-btn" onClick={() => setFilter(filter === 'All' ? 'Scheduled' : 'All')}><Filter size={14}/>{filter}<ChevronDown size={14}/></button><button className="text-link" onClick={() => setActive('Content queue')}>View all <ArrowUpRight size={14}/></button></div></div><div className="table-wrap"><table><thead><tr><th>POST</th><th>CHANNEL</th><th>DATE & TIME</th><th>STATUS</th><th></th></tr></thead><tbody>{filtered.slice(0, 5).map(p => <tr key={p.id}><td><div className="post-title"><div className={`post-thumb ${p.color}`}><Image size={17}/></div><div><strong>{p.title}</strong><small>{p.type}</small></div></div></td><td><span className="channel-cell">{p.channel === 'Instagram' ? <Instagram size={15}/> : p.channel === 'LinkedIn' ? <Linkedin size={15}/> : <Facebook size={15}/>} {p.channel}</span></td><td><div className="date-cell">{p.date}<small>{p.time}</small></div></td><td><span className={`status ${p.status.toLowerCase()}`}><i/>{p.status}</span></td><td><button className="icon-btn row-more" title="Remove post" onClick={() => removePost(p.id)}><Trash2 size={15}/></button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty">No posts match your search. Create a post to get started.</div>}</div></section>

        <div className="bottom-grid"><section className="panel calendar-mini"><div className="panel-heading"><div><h2>Publishing calendar</h2><p>December 2026</p></div><button className="text-link" onClick={() => setActive('Calendar')}>Open calendar <ArrowUpRight size={14}/></button></div><div className="mini-calendar">{days.map(d => <span className="day-label" key={d}>{d}</span>)}{Array.from({length: 35}, (_, i) => <button key={i} className={`day ${i === 4 ? 'today' : ''} ${[4,6,11,16,21,26].includes(i) ? 'has-event' : ''}`} onClick={() => setNotice(`Calendar day ${i + 1} selected.`)}>{i < 1 ? '' : i}</button>)}</div></section><section className="panel insight-panel"><div className="insight-icon"><Lightbulb size={19}/></div><div><span className="eyebrow">A LITTLE INSPIRATION</span><h3>Your audience is most active on Thursday</h3><p>Try publishing your next educational post between 11 AM and 1 PM to test this engagement window.</p><button className="text-link" onClick={() => setActive('Analytics')}>Explore insights <ArrowUpRight size={14}/></button></div></section></div>
        <footer>Made for thoughtful creators <span>·</span> Orbit Studio <span className="footer-right">Demo workspace · Data stored in this browser</span></footer>
      </div>
    </main>

    {showComposer && <Modal title="Create a post" subtitle="Add content to your publishing queue" close={() => setShowComposer(false)}><div className="form-grid"><label className="full">Post title<input value={form.title} onChange={e => setForm({...form,title:e.target.value})} placeholder="Give your post a clear title"/></label><label>Channel<select value={form.channel} onChange={e => setForm({...form,channel:e.target.value})}>{channels.map(c=><option>{c.name}</option>)}</select></label><label>Format<select value={form.type} onChange={e => setForm({...form,type:e.target.value})}><option>Post</option><option>Carousel</option><option>Reel</option><option>Video</option><option>Text post</option></select></label><label>Date<input type="date" value={form.date} onChange={e => setForm({...form,date:e.target.value})}/></label><label>Time<input type="time" value={form.time} onChange={e => setForm({...form,time:e.target.value})}/></label><label className="full">Caption<textarea rows="5" value={form.text} onChange={e => setForm({...form,text:e.target.value})} placeholder="Write your caption..."/></label></div><div className="modal-actions"><button className="btn secondary" onClick={() => setShowComposer(false)}>Cancel</button><button className="btn primary" onClick={addPost}><CalendarCheck size={16}/> Add to queue</button></div></Modal>}
    {showGenerator && <Modal title="AI content studio" subtitle="Turn a brief into a ready-to-edit social caption" close={() => setShowGenerator(false)} wide><div className="ai-badge"><Sparkles size={15}/> CREATIVE ASSISTANT</div><label className="field-label">What would you like to create?<textarea rows="4" value={prompt} onChange={e => setPrompt(e.target.value)}/></label><label className="field-label">Writing tone<select value={tone} onChange={e => setTone(e.target.value)}><option>Friendly</option><option>Professional</option><option>Bold</option><option>Educational</option><option>Witty</option></select></label><label className="field-label">AI provider<select value={provider} onChange={e => setProvider(e.target.value)}><option value="auto">Auto (OpenAI, then Gemini fallback)</option><option value="openai" disabled={!aiStatus.openai}>OpenAI {!aiStatus.openai ? '— key not configured' : '— ready'}</option><option value="gemini" disabled={!aiStatus.gemini}>Google Gemini {!aiStatus.gemini ? '— key not configured' : '— ready'}</option></select></label><div className="ai-provider-status"><span className={aiStatus.openai ? 'ready' : ''}>OpenAI {aiStatus.openai ? 'configured' : 'not configured'}</span><span className={aiStatus.gemini ? 'ready' : ''}>Gemini {aiStatus.gemini ? 'configured' : 'not configured'}</span></div><button className="btn primary generate-btn" onClick={generate} disabled={isGenerating || (!aiStatus.openai && !aiStatus.gemini)}>{isGenerating ? 'Generating…' : <><WandSparkles size={16}/> Generate with AI</>}</button>{generated && <div className="generated-box"><div className="generated-head"><strong><Sparkles size={15}/> Your draft</strong><button className="text-link" onClick={() => copy(generated)}><Copy size={14}/> Copy</button></div><p>{generated}</p><button className="btn secondary" onClick={useGenerated}>Use this draft <ArrowUpRight size={15}/></button></div>}<p className="helper-note">Live AI runs on the server. Provider keys are never sent to the browser. Add OPENAI_API_KEY and GEMINI_API_KEY in Vercel Project Settings → Environment Variables.</p></Modal>}
    {notice && <div className="toast"><Check size={16}/>{notice}<button onClick={() => setNotice('')}><X size={15}/></button></div>}
  </div>
}

function Stat({ title, value, change, icon: Icon, note }) {
  return <div className="stat-card"><div className="stat-top"><span>{title}</span><div className="stat-icon"><Icon size={17}/></div></div><div className="stat-value">{value}</div><div className="stat-foot"><span className="stat-change"><ArrowUpRight size={13}/>{change}</span><small>{note}</small></div></div>
}
function Modal({ title, subtitle, close, children, wide }) {
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && close()}><div className={`modal ${wide ? 'wide' : ''}`}><div className="modal-header"><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-btn" onClick={close}><X size={19}/></button></div>{children}</div></div>
}
createRoot(document.getElementById('root')).render(<App/>)
