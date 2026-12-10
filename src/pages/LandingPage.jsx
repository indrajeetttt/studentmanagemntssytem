import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, Building2, CalendarDays, Check, GraduationCap, Layers3, Menu, ShieldCheck, Sparkles, Users, Wallet, Workflow, X } from 'lucide-react'
import { moduleNames } from '../data/modules'

export default function LandingPage({ data, loading, onStart, onLogin, onRegister }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const revealNodes = useRef(new Set())
  const revealRef = useCallback(node => { if (node) revealNodes.current.add(node) }, [])
  const students = data.Students?.length ?? 0
  const records = Object.values(data).reduce((count, rows) => count + rows.length, 0)
  const features = [
    { icon: GraduationCap, title: 'Student management', text: 'Keep student profiles, enrollment details and academic records together.' },
    { icon: BookOpen, title: 'Academic management', text: 'Organize departments, faculty, courses, subjects, exams and results.' },
    { icon: Building2, title: 'Campus services', text: 'Coordinate fees, attendance, assignments, library and hostel records.' }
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

  return <div className="public-site">
    <header className={`public-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <a className="public-brand" href="#home" aria-label="CampusFlow home"><span className="brand-mark"><Layers3 size={19}/></span><span>Campus<span>Flow</span></span></a>
      <button className="public-menu-toggle" onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? 'public-links open' : 'public-links'} aria-label="Main navigation">
        <a href="#home" onClick={() => setMenuOpen(false)}>Home</a><a href="#features" onClick={() => setMenuOpen(false)}>Features</a><a href="#about" onClick={() => setMenuOpen(false)}>About</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        <div className="public-auth"><button className="login-link" onClick={onLogin}>Login</button><button className="register-link" onClick={onRegister}>Register</button></div>
      </nav>
    </header>

    <main>
      <section className="landing-hero" id="home">
        <div className="hero-glow"/>
        <div className="landing-copy">
          <div className="landing-eyebrow"><Sparkles size={14}/> CAMPUS OPERATIONS, CONNECTED</div>
          <h1>Smart Campus Management.<br/><span>Simplified.</span></h1>
          <p>Bring student records, academic operations and campus services into one clear workspace, designed to make everyday administration feel effortless.</p>
          <div className="landing-actions"><button className="landing-primary" onClick={onStart}>Get started <ArrowRight size={17}/></button><a className="landing-secondary" href="#features">Explore features <ArrowUpRight size={16}/></a></div>
          <div className="landing-proof"><span className="proof-icon"><Check size={14}/></span><span>One connected workspace</span><i/><span>Built for campus teams</span></div>
        </div>

        <div className="landing-preview" aria-label="CampusFlow dashboard preview">
          <div className="preview-window">
            <div className="preview-top"><div className="preview-brand"><span className="preview-mark"><Layers3 size={13}/></span><b>CampusFlow</b></div><span className="preview-status"><i/>{loading ? 'Loading workspace' : 'Workspace overview'}</span><span className="preview-avatar">A</span></div>
            <div className="preview-body">
              <aside className="preview-sidebar"><div className="preview-nav active"><Layers3 size={13}/> Overview</div><div className="preview-nav"><Users size={13}/> Students</div><div className="preview-nav"><BookOpen size={13}/> Academics</div><div className="preview-nav"><Building2 size={13}/> Services</div><div className="preview-sidebar-bottom"><ShieldCheck size={13}/> Workspace tools</div></aside>
              <div className="preview-content">
                <div className="preview-heading"><div><small>CAMPUS WORKSPACE</small><b>Welcome to CampusFlow</b></div><button aria-label="Calendar"><CalendarDays size={15}/></button></div>
                <div className="preview-cards">
                  <div className="preview-card"><span><Users size={14}/></span><small>Students</small><b>{loading ? '-' : students}</b><i>Current records</i></div>
                  <div className="preview-card"><span className="teal"><BookOpen size={14}/></span><small>Management areas</small><b>{moduleNames.length}</b><i>Available modules</i></div>
                  <div className="preview-card preview-card-wide"><div><span className="blue"><Wallet size={14}/></span><small>Workspace records</small><b>{loading ? '-' : records}</b><i>Across your campus</i></div><div className="preview-summary-icon"><Layers3 size={25}/></div></div>
                </div>
                <div className="preview-list">
                  <div className="preview-list-head"><b>Campus workspace</b><span>Explore all areas <ArrowUpRight size={12}/></span></div>
                  <div className="preview-list-row"><span className="list-dot blue-dot"><GraduationCap size={13}/></span><span><b>Student management</b><small>Profiles and enrollment</small></span><ArrowRight size={13}/></div>
                  <div className="preview-list-row"><span className="list-dot teal-dot"><Workflow size={13}/></span><span><b>Academic operations</b><small>Courses and results</small></span><ArrowRight size={13}/></div>
                </div>
              </div>
            </div>
          </div>
          <div className="preview-floating"><span><Check size={14}/></span><div><b>Everything in one place</b><small>One connected workspace</small></div></div>
        </div>
      </section>

      <section className="landing-stats" aria-label="CampusFlow project data"><div><b>{loading ? '-' : students}</b><span>student records in this workspace</span></div><i/><div><b>{moduleNames.length}</b><span>management areas available</span></div><i/><div><b>{loading ? '-' : records}</b><span>records across all modules</span></div></section>
      <section className="features-section" id="features">
        <div className="section-overline">ONE PLATFORM, EVERYDAY CLARITY</div><div className="section-title-row"><div><h2>Everything your campus needs,<br/><span>right where you need it.</span></h2></div><p>A focused set of tools to bring student administration into a more connected, manageable flow.</p></div>
        <div className="feature-grid">{features.map((feature,index)=><article ref={revealRef} className={`feature-card scroll-reveal reveal-delay-${index}`} key={feature.title}><span className={`feature-icon feature-icon-${index}`}><feature.icon size={21}/></span><h3>{feature.title}</h3><p>{feature.text}</p><button onClick={onStart}>Explore workspace <ArrowRight size={15}/></button></article>)}</div>
      </section>
      <section className="about-section scroll-reveal" id="about" ref={revealRef}>
        <div className="about-visual"><div className="about-orbit orbit-a"/><div className="about-orbit orbit-b"/><div className="about-center"><Layers3 size={35}/><b>One campus.<br/>One clear view.</b><span>CampusFlow</span></div><div className="about-float about-float-one"><GraduationCap size={16}/> Students</div><div className="about-float about-float-two"><BookOpen size={16}/> Academics</div><div className="about-float about-float-three"><Building2 size={16}/> Services</div></div>
        <div className="about-copy"><div className="section-overline">A CALMER WAY TO RUN CAMPUS</div><h2>Less scattered admin.<br/><span>More room to focus.</span></h2><p>CampusFlow brings the core parts of student administration into one approachable interface. Move from student profiles to course information and campus services without losing the bigger picture.</p><ul><li><Check size={15}/> Clear, organized management areas</li><li><Check size={15}/> Searchable records and practical workflows</li><li><Check size={15}/> Flexible demo data, ready for your API</li></ul><button className="landing-primary" onClick={onStart}>Explore the workspace <ArrowRight size={16}/></button></div>
      </section>
      <section className="landing-cta scroll-reveal" id="contact" ref={revealRef}><div><div className="section-overline">A BETTER VIEW OF CAMPUS LIFE</div><h2>Bring your campus into focus.</h2><p>Explore the CampusFlow workspace and see how your teams can work with more clarity.</p></div><button className="landing-primary" onClick={onStart}>Get started <ArrowRight size={17}/></button></section>
    </main>
    <footer className="public-footer scroll-reveal" ref={revealRef}><a className="public-brand" href="#home"><span className="brand-mark"><Layers3 size={18}/></span><span>Campus<span>Flow</span></span></a><p>A clear view of your campus operations.</p><nav><a href="#home">Home</a><a href="#features">Features</a><a href="#about">About</a><button onClick={onLogin}>Login</button><button onClick={onRegister}>Register</button></nav><small>(c) 2026 CampusFlow - Student Management System</small></footer>
  </div>
}
