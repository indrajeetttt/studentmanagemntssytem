import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Building2, CalendarDays, Check, ClipboardCheck, GraduationCap, Layers3, Menu, ShieldCheck, Sparkles, Users, Wallet, Workflow, X } from 'lucide-react'
import { moduleNames } from '../data/modules'
import AuroraBackdrop from '../components/AuroraBackdrop'

const particles = Array.from({ length: 12 }, (_, index) => index)

function Metric({ value, label }) {
  return <div className="landing-metric"><b>{value}</b><span>{label}</span></div>
}

export default function LandingPage({ data, loading, onStart, onLogin, onRegister }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const revealNodes = useRef(new Set())
  const revealRef = useCallback(node => { if (node) revealNodes.current.add(node) }, [])
  const hasWorkspaceData = Boolean(data)
  const students = data?.Students?.length
  const records = data ? Object.values(data).reduce((count, rows) => count + rows.length, 0) : undefined
  const chartAreas = moduleNames.slice(0, 8).map(name => data?.[name]?.length || 0)
  const largestChartArea = Math.max(1, ...chartAreas)
  const features = [
    { icon: GraduationCap, title: 'Student records', text: 'Keep student profiles, enrollment details and academic records together.', tone: 'blue' },
    { icon: BookOpen, title: 'Academic operations', text: 'Organize departments, faculty, courses, subjects, exams and results.', tone: 'violet' },
    { icon: Building2, title: 'Campus services', text: 'Coordinate fees, attendance, assignments, library and hostel records.', tone: 'cyan' }
  ]
  const steps = [
    { number: '01', title: 'Create your access', text: 'Register with your campus email and choose a password.' },
    { number: '02', title: 'Open your workspace', text: 'Sign in to reach the dashboard and management areas.' },
    { number: '03', title: 'Manage campus records', text: 'Search, filter, add, update and remove records as needed.' }
  ]

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 12)
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    return () => window.removeEventListener('scroll', updateScroll)
  }, [])

  useEffect(() => {
    const nodes = [...revealNodes.current]
    if (!('IntersectionObserver' in window)) { nodes.forEach(node => node.classList.add('is-visible')); return }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
    }), { threshold: 0.12 })
    nodes.forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  const closeMenu = () => setMenuOpen(false)
  const liveValue = value => loading ? '…' : hasWorkspaceData ? value.toLocaleString('en-IN') : '—'
  const moveSpotlight = event => {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`)
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`)
  }
  const moveCardLight = event => {
    if (event.pointerType !== 'mouse') return
    const card = event.currentTarget
    const bounds = card.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    card.style.setProperty('--light-x', `${x * 100}%`)
    card.style.setProperty('--light-y', `${y * 100}%`)
    card.style.setProperty('--tilt-x', `${(x - .5) * 5}deg`)
    card.style.setProperty('--tilt-y', `${(.5 - y) * 4}deg`)
  }
  const resetCardLight = event => {
    const card = event.currentTarget
    card.style.removeProperty('--tilt-x')
    card.style.removeProperty('--tilt-y')
  }

  return <div className="public-site">
    <AuroraBackdrop variant="neon"/>
    <header className={`public-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <a className="public-brand" href="#home" aria-label="CampusFlow home" onClick={closeMenu}><span className="brand-mark"><Layers3 size={19}/></span><span>Campus<span>Flow</span></span></a>
      <button className="public-menu-toggle" onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? 'public-links open' : 'public-links'} aria-label="Main navigation">
        <a href="#home" onClick={closeMenu}>Home</a><a href="#features" onClick={closeMenu}>Features</a><a href="#preview" onClick={closeMenu}>Preview</a><a href="#how-it-works" onClick={closeMenu}>How it works</a>
        <div className="public-auth"><button className="login-link" onClick={() => { closeMenu(); onLogin() }}>Login</button><button className="register-link" onClick={() => { closeMenu(); onRegister() }}>Register</button></div>
      </nav>
    </header>

    <main>
      <section className="landing-hero" id="home" onPointerMove={moveSpotlight}>
        <div className="landing-copy">
          <div className="landing-eyebrow"><Sparkles size={14}/> CAMPUSFLOW WORKSPACE · {moduleNames.length} MANAGEMENT AREAS</div>
          <h1 aria-label="Bring your campus into focus."><span className="headline-line" aria-hidden="true"><i style={{'--word-delay': '0ms'}}>Bring</i> <i style={{'--word-delay': '90ms'}}>your</i> <i style={{'--word-delay': '180ms'}}>campus</i></span><span className="headline-line headline-accent" aria-hidden="true"><i style={{'--word-delay': '270ms'}}>into</i> <i style={{'--word-delay': '360ms'}}>focus.</i></span></h1>
          <p>Student records, academic operations and campus services come together in one clear workspace, designed for the everyday work of campus teams.</p>
          <div className="landing-actions"><button className="landing-primary" onClick={onStart}>Get started <ArrowRight size={17}/></button><a className="landing-secondary" href="#features">Explore features <ArrowDown size={15}/></a></div>
          <div className="landing-proof"><span className="proof-icon"><Check size={14}/></span><span>One connected workspace</span><i/><span>{moduleNames.length} management areas</span></div>
        </div>
        <div className="hero-showcase">
          <div className="showcase-orbit showcase-orbit-one"/><div className="showcase-orbit showcase-orbit-two"/>
          <div className="landing-preview" aria-label="CampusFlow dashboard preview">
            <div className="preview-window">
              <div className="preview-top"><div className="preview-brand"><span className="preview-mark"><Layers3 size={13}/></span><b>CampusFlow</b></div><span className="preview-status"><i/>{hasWorkspaceData ? 'Workspace overview' : 'Private workspace preview'}</span><span className="preview-avatar">CF</span></div>
              <div className="preview-body">
                <aside className="preview-sidebar"><div className="preview-nav active"><Layers3 size={13}/> Overview</div><div className="preview-nav"><Users size={13}/> Students</div><div className="preview-nav"><BookOpen size={13}/> Academics</div><div className="preview-nav"><Building2 size={13}/> Services</div><div className="preview-sidebar-bottom"><ShieldCheck size={13}/> Campus workspace</div></aside>
                <div className="preview-content">
                  <div className="preview-heading"><div><small>YOUR CAMPUS</small><b>Workspace overview</b></div><span className="preview-calendar"><CalendarDays size={15}/></span></div>
                  <div className="preview-cards">
                    <div className="preview-card"><span><Users size={14}/></span><small>Students</small><b>{hasWorkspaceData ? students : '—'}</b><i>{hasWorkspaceData ? 'Current records' : 'Sign in to view'}</i></div>
                    <div className="preview-card"><span className="teal"><BookOpen size={14}/></span><small>Management areas</small><b>{moduleNames.length}</b><i>Available modules</i></div>
                    <div className="preview-card preview-card-wide"><div><span className="blue"><Wallet size={14}/></span><small>Workspace records</small><b>{hasWorkspaceData ? records : '—'}</b><i>{hasWorkspaceData ? 'Across your campus' : 'Private to your account'}</i></div><div className="preview-chart" role="img" aria-label={hasWorkspaceData ? `Record counts across ${chartAreas.length} management areas` : 'Workspace chart preview; sign in to view your data'}>{chartAreas.map((count, index) => <i key={index} style={{ height: `${hasWorkspaceData && records ? Math.max(8, count / largestChartArea * 100) : 8}%` }}/>)}</div></div>
                  </div>
                  <div className="preview-list"><div className="preview-list-head"><b>Management areas</b><span>{moduleNames.length} available</span></div>
                    <div className="preview-list-row"><span className="list-dot blue-dot"><GraduationCap size={13}/></span><span><b>Student records</b><small>Profiles and enrollment</small></span><ArrowRight size={13}/></div>
                    <div className="preview-list-row"><span className="list-dot teal-dot"><Workflow size={13}/></span><span><b>Academic operations</b><small>Courses and results</small></span><ArrowRight size={13}/></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="preview-floating"><span><Check size={14}/></span><div><b>Everything in one place</b><small>Student and campus records</small></div></div>
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-overline">ONE PLATFORM, EVERYDAY CLARITY</div><div className="section-title-row"><div><h2>Campus work, connected.<br/><span>Clarity at every step.</span></h2></div><p>Move between the information teams use most with one consistent, searchable workspace.</p></div>
        <div className="feature-grid">{features.map((feature, index) => <article ref={revealRef} onPointerMove={moveCardLight} onPointerLeave={resetCardLight} className={`feature-card feature-${feature.tone} scroll-reveal reveal-delay-${index}`} key={feature.title}><span className={`feature-icon feature-icon-${index}`}><feature.icon size={21}/></span><h3>{feature.title}</h3><p>{feature.text}</p><a href="#preview">See the workspace <ArrowRight size={15}/></a></article>)}</div>
      </section>

      <section className="landing-stats" aria-label="Workspace summary">
        <Metric value={liveValue(students || 0)} label={hasWorkspaceData ? 'student records in this workspace' : 'student records are private'}/><i/>
        <Metric value={moduleNames.length} label="management areas available"/><i/>
        <Metric value={liveValue(records || 0)} label={hasWorkspaceData ? 'records across your workspace' : 'records stay in your workspace'}/>
      </section>

      <section className="preview-section" id="preview">
        <div className="preview-section-copy scroll-reveal" ref={revealRef}><div className="section-overline">A CLEARER VIEW OF DAILY WORK</div><h2>Know where things stand.<br/><span>Move work forward.</span></h2><p>The dashboard brings together live counts and shortcuts to your management areas. Sign in to see your workspace data and continue where you left off.</p><ul><li><Check size={15}/> Current totals from your workspace</li><li><Check size={15}/> Quick access to each management area</li><li><Check size={15}/> Searchable records and practical filters</li></ul><button className="landing-primary" onClick={onLogin}>Open your workspace <ArrowRight size={16}/></button></div>
        <div className="preview-insight scroll-reveal" ref={revealRef}><div className="insight-head"><span className="insight-icon"><Layers3 size={18}/></span><div><b>Workspace snapshot</b><small>Live data after sign in</small></div><span className={`insight-live ${hasWorkspaceData ? '' : 'insight-private'}`}><i/>{hasWorkspaceData ? 'Live' : 'Private'}</span></div><div className="insight-total"><small>ALL MANAGEMENT AREAS</small><b>{hasWorkspaceData ? records.toLocaleString('en-IN') : '—'}</b><span>{hasWorkspaceData ? 'records currently available' : 'Your data is private to your workspace'}</span></div><div className="insight-bars" aria-label="Management areas available">{[
          { icon: GraduationCap, label: 'Students', count: hasWorkspaceData ? students : null, tone: 'blue' },
          { icon: Users, label: 'Faculty', count: data?.Faculty?.length, tone: 'violet' },
          { icon: BookOpen, label: 'Courses', count: data?.Courses?.length, tone: 'cyan' },
          { icon: ClipboardCheck, label: 'Campus services', count: hasWorkspaceData ? (data.Fees.length + data.Attendance.length + data.Library.length + data.Hostel.length) : null, tone: 'pink' }
        ].map(({ icon: Icon, label, count, tone }) => <div className="insight-bar-row" key={label}><span className={`insight-bar-icon ${tone}`}><Icon size={15}/></span><b>{label}</b><span className="insight-bar-value">{hasWorkspaceData ? (count || 0).toLocaleString('en-IN') : '—'}</span></div>)}</div><button className="insight-footer" onClick={onStart}>Go to your dashboard <ArrowUpRight size={15}/></button></div>
      </section>

      <section className="about-section" id="about">
        <div className="about-visual scroll-reveal" ref={revealRef}><div className="about-orbit orbit-a"/><div className="about-orbit orbit-b"/><div className="about-center"><Layers3 size={35}/><b>One campus.<br/>One clear view.</b><span>CampusFlow</span></div><div className="about-float about-float-one"><GraduationCap size={16}/> Students</div><div className="about-float about-float-two"><BookOpen size={16}/> Academics</div><div className="about-float about-float-three"><Building2 size={16}/> Services</div></div>
        <div className="about-copy scroll-reveal" ref={revealRef}><div className="section-overline">MADE FOR CAMPUS WORKFLOWS</div><h2>Less scattered admin.<br/><span>More room to focus.</span></h2><p>CampusFlow brings the core parts of student administration into one approachable interface. Move from student profiles to course information and campus services without losing the bigger picture.</p><ul><li><Check size={15}/> Clear, organized management areas</li><li><Check size={15}/> Search and filters for record lists</li><li><Check size={15}/> Add, edit and remove records in one flow</li></ul><button className="landing-primary" onClick={onStart}>Explore the workspace <ArrowRight size={16}/></button></div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="how-heading scroll-reveal" ref={revealRef}><div className="section-overline">GET STARTED IN THREE STEPS</div><h2>A simple path to your<br/><span>campus workspace.</span></h2></div>
        <div className="how-steps">{steps.map((step, index) => <article className={`how-step scroll-reveal reveal-delay-${index}`} ref={revealRef} key={step.number}><span className="how-number">{step.number}</span><span className="how-icon">{index === 0 ? <ShieldCheck size={19}/> : index === 1 ? <Layers3 size={19}/> : <Workflow size={19}/>}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}</div>
        <div className="how-connector" aria-hidden="true"><i/></div>
      </section>

      <section className="landing-cta scroll-reveal" id="contact" ref={revealRef}><div className="cta-particles" aria-hidden="true">{particles.slice(0, 6).map(index => <i key={index}/>)}</div><div><div className="section-overline">A BETTER VIEW OF CAMPUS LIFE</div><h2>Bring your campus into focus.</h2><p>Create an account to open your CampusFlow workspace.</p></div><div className="cta-actions"><button className="landing-primary" onClick={onStart}>Create your account <ArrowRight size={17}/></button><button className="landing-cta-login" onClick={onLogin}>Already registered? Sign in</button></div></section>
    </main>

    <footer className="public-footer"><div className="footer-particles" aria-hidden="true">{particles.slice(0, 7).map(index => <i key={index}/>)}</div><a className="public-brand" href="#home"><span className="brand-mark"><Layers3 size={18}/></span><span>Campus<span>Flow</span></span></a><p>A clear view of your campus operations.</p><nav aria-label="Footer navigation"><a href="#home">Home</a><a href="#features">Features</a><a href="#preview">Preview</a><a href="#how-it-works">How it works</a><button onClick={onLogin}>Login</button><button onClick={onRegister}>Register</button></nav><small>© 2026 CampusFlow · Student Management System</small></footer>
  </div>
}
