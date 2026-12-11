import { useEffect, useMemo, useState } from 'react'
import { Bell, ChevronDown, LoaderCircle, Menu, RotateCw, Search } from 'lucide-react'
import Sidebar from './components/Sidebar'
import AuroraBackdrop from './components/AuroraBackdrop'
import Dashboard from './pages/Dashboard'
import ModulePage from './pages/ModulePage'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import { modules } from './data/modules'
import { API_ENDPOINTS, USE_BACKEND_API } from './api/config'
import { dataService } from './api/dataService'
import { authService } from './api/authService'

const emptyData = () => Object.fromEntries(Object.keys(API_ENDPOINTS).map(name => [name, []]))
const routeName = () => {
  if (!location.hash.startsWith('#/')) return '__landing'
  const value = decodeURIComponent(location.hash.slice(2))
  if (value === 'login' || value === 'register') return `__${value}`
  return modules[value] ? value : '__not_found'
}

export default function App() {
  const [active, setActive] = useState(routeName)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem('campusflow-sidebar-collapsed') === 'true' } catch { return false }
  })
  const [data, setData] = useState(emptyData)
  const [dataReady, setDataReady] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [toast, setToast] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [session, setSession] = useState(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const config = modules[active]

  useEffect(() => {
    const onHash = () => setActive(routeName())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    let current = true
    authService.getSession().then(user => { if (current) setSession(user) })
      .catch(reason => { if (current) setSessionError(reason.message) })
      .finally(() => { if (current) setSessionLoading(false) })
    return () => { current = false }
  }, [])

  useEffect(() => {
    if (sessionLoading || active === '__landing' || active === '__login' || active === '__register' || active === '__not_found') return
    if (!session) {
      navigatePublic('login')
      return
    }
    let current = true
    setLoading(true)
    setLoadError('')
    dataService.loadAll().then(result => {
      if (current) { setData(result); setDataReady(true) }
    }).catch(reason => {
      if (current) { setDataReady(false); setLoadError(reason.message) }
    }).finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [active, session, sessionLoading, refreshKey])

  useEffect(() => {
    const expired = () => {
      setSession(null)
      setData(emptyData())
      setDataReady(false)
      setSessionError('Your session expired. Sign in again.')
      navigatePublic('login')
      notify('Your session expired. Please sign in again.')
    }
    window.addEventListener('campusflow:session-expired', expired)
    return () => window.removeEventListener('campusflow:session-expired', expired)
  }, [])

  function notify(message) {
    setToast(message)
    window.clearTimeout(window.__smsToast)
    window.__smsToast = window.setTimeout(() => setToast(''), 3200)
  }

  function navigate(name) {
    location.hash = `/${encodeURIComponent(name)}`
    setActive(name)
    setSidebarOpen(false)
    setActionError('')
  }

  function navigatePublic(name) {
    if (name === 'home') {
      location.hash = ''
      setActive('__landing')
      return
    }
    location.hash = `/${name}`
    setActive(`__${name}`)
  }

  function handleAuthenticated(user) {
    setSession(user)
    setSessionError('')
    setDataReady(false)
    navigate('Dashboard')
    notify(`Signed in as ${user.name || user.email}.`)
  }

  function handleRegistered(user) {
    setAuthEmail(user.email)
    notify(`Account created for ${user.email}. Sign in to continue.`)
  }

  async function handleLogout() {
    try {
      await authService.logout()
      setSession(null)
      setData(emptyData())
      setDataReady(false)
      setProfileOpen(false)
      navigatePublic('home')
      notify('You have been signed out.')
    } catch (reason) {
      notify(reason.message || 'Sign out failed. Please try again.')
    }
  }

  async function refreshModule(name = active) {
    const rows = await dataService.list(name)
    setData(previous => ({ ...previous, [name]: rows }))
    return rows
  }

  async function add(record) {
    try {
      const saved = await dataService.create(active, record)
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        setData(previous => ({ ...previous, [active]: [...previous[active], saved] }))
      } else {
        await refreshModule(active)
      }
      setActionError('')
      notify(USE_BACKEND_API ? 'Record saved to the server.' : 'Record saved on this device.')
      return true
    } catch (reason) {
      setActionError(reason.message)
      return false
    }
  }

  async function edit(id, record) {
    try {
      const saved = await dataService.update(active, id, record)
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        const idKey = config.fields[0][0]
        setData(previous => ({ ...previous, [active]: previous[active].map(row => String(row[idKey]) === String(id) ? saved : row) }))
      } else {
        await refreshModule(active)
      }
      setActionError('')
      notify(USE_BACKEND_API ? 'Record updated on the server.' : 'Record updated on this device.')
      return true
    } catch (reason) {
      setActionError(reason.message)
      return false
    }
  }

  async function remove(id) {
    try {
      await dataService.remove(active, id)
      const idKey = config.fields[0][0]
      setData(previous => ({ ...previous, [active]: previous[active].filter(row => String(row[idKey]) !== String(id)) }))
      setActionError('')
      notify(USE_BACKEND_API ? 'Record deleted from the server.' : 'Record deleted from this device.')
    } catch (reason) {
      setActionError(reason.message)
    }
  }

  function toggleSidebar() {
    setSidebarCollapsed(value => {
      const next = !value
      try { localStorage.setItem('campusflow-sidebar-collapsed', String(next)) } catch { /* The preference remains active for this page. */ }
      return next
    })
  }

  const date = useMemo(() => new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date()), [])

  if (active === '__landing') return <><LandingPage data={dataReady ? data : null} loading={sessionLoading} onStart={() => session ? navigate('Dashboard') : navigatePublic('register')} onLogin={() => navigatePublic('login')} onRegister={() => navigatePublic('register')}/>{toast && <div className="toast-message" role="status">{toast}</div>}</>
  if (active === '__login' || active === '__register') return <><AuthPage mode={active === '__register' ? 'register' : 'login'} onNavigate={navigatePublic} onAuthenticated={handleAuthenticated} onRegistered={handleRegistered} sessionError={sessionError} initialEmail={authEmail}/>{toast && <div className="toast-message" role="status">{toast}</div>}</>

  return <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
    <AuroraBackdrop/>
    <Sidebar active={active} onNavigate={navigate} open={sidebarOpen} onClose={() => setSidebarOpen(false)} collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} user={session} onLogout={handleLogout}/>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={21}/></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{active}</strong></div></div><div className="topbar-right"><span className="date-label">{date}</span><button className="top-icon" title="Search student records" aria-label="Search student records" onClick={() => navigate('Students')}><Search size={17}/></button><button className="top-icon" title="Notifications" aria-label="Notifications" onClick={() => notify('Notifications are not available.') }><Bell size={17}/></button><div className="profile-menu"><button className="profile-name" aria-expanded={profileOpen} onClick={() => setProfileOpen(open => !open)}><span className="top-profile">{(session?.name || session?.email || 'U').slice(0, 2).toUpperCase()}</span><span>{session?.name || 'Account'}</span><ChevronDown size={13}/></button>{profileOpen && <div className="profile-dropdown"><button onClick={() => { setProfileOpen(false); navigatePublic('home') }}>Public home</button><button onClick={handleLogout}>Sign out</button></div>}</div></div></header>
      <div className="content-wrap">
        {active === '__not_found' ? <section className="not-found panel"><span className="section-kicker">PAGE NOT FOUND</span><h1>404</h1><p>We could not find that CampusFlow page.</p><div><button className="btn btn-primary" onClick={() => navigate('Dashboard')}>Go to dashboard</button><button className="btn btn-light" onClick={() => history.back()}>Go back</button></div></section> : <>
          {actionError && <div role="alert" className="info-banner error-banner"><span>!</span><div><b>Request could not be completed</b><p>{actionError}</p></div><button className="btn btn-light btn-sm" onClick={() => setActionError('')}>Dismiss</button></div>}
          {loading || sessionLoading ? <div className="loading-state" role="status"><LoaderCircle size={20}/> Loading workspace...</div> : loadError ? <div role="alert" className="info-banner error-banner"><span>!</span><div><b>Unable to load the workspace</b><p>{loadError}</p></div><button className="btn btn-light btn-sm" onClick={() => setRefreshKey(value => value + 1)}><RotateCw size={14}/> Retry</button></div> : active === 'Dashboard' ? <Dashboard data={data} onNavigate={navigate}/> : <ModulePage key={active} name={active} config={config} rows={data[active] || []} onAdd={add} onUpdate={edit} onDelete={remove} localMode={!USE_BACKEND_API}/>}
        </>}</div>
      <footer className="app-footer"><span>(c) 2026 CampusFlow - Student Management System</span></footer>
    </main>
    {toast && <div className="toast-message" role="status">{toast}</div>}
  </div>
}
