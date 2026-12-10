import { useEffect, useMemo, useState } from 'react'
import { Bell, Menu, ChevronDown, CircleHelp, LoaderCircle, RotateCw, Search } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import ModulePage from './pages/ModulePage'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import { modules } from './data/modules'
import { resetStore } from './api/mockStore'
import { API_CONFIG } from './api/config'
import { dataService } from './api/dataService'
import { authService } from './api/authService'

const emptyData = () => Object.fromEntries(Object.keys(modules).filter(name => name !== 'Dashboard').map(name => [name, []]))
const routeName = () => { if(!location.hash.startsWith('#/'))return '__landing';const value=decodeURIComponent(location.hash.slice(2));if(value==='login'||value==='register')return `__${value}`;return modules[value]?value:'__not_found' }

export default function App() {
  const [active,setActive]=useState(routeName)
  const [sidebarOpen,setSidebarOpen]=useState(false)
  const [sidebarCollapsed,setSidebarCollapsed]=useState(()=>{try{return localStorage.getItem('campusflow-sidebar-collapsed')==='true'}catch{return false}})
  const [data,setData]=useState(emptyData)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [toast,setToast]=useState('')
  const [profileOpen,setProfileOpen]=useState(false)
  const [session,setSession]=useState(null)
  const [sessionError,setSessionError]=useState('')
  const [authEmail,setAuthEmail]=useState('')
  const config=modules[active]
  useEffect(()=>{const onHash=()=>setActive(routeName());addEventListener('hashchange',onHash);return()=>removeEventListener('hashchange',onHash)},[])
  useEffect(()=>{let live=true;setLoading(true);setError('');dataService.loadAll().then(value=>{if(live)setData(value)}).catch(reason=>{if(live)setError(reason.message)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[])
  useEffect(()=>{let live=true;authService.getSession().then(user=>{if(live)setSession(user)}).catch(reason=>{if(live)setSessionError(reason.message)});return()=>{live=false}},[])
  useEffect(()=>{const expired=()=>{setSession(null);setSessionError('Your session expired. Sign in again.');location.hash='/login';setActive('__login');notify('Your session expired. Please sign in again.')};window.addEventListener('campusflow:session-expired',expired);return()=>window.removeEventListener('campusflow:session-expired',expired)},[])
  function notify(message){setToast(message);window.clearTimeout(window.__smsToast);window.__smsToast=window.setTimeout(()=>setToast(''),2600)}
  function navigate(name){location.hash=`/${encodeURIComponent(name)}`;setActive(name);setSidebarOpen(false)}
  function navigatePublic(name){if(name==='home'){location.hash='';setActive('__landing');return}location.hash=`/${name}`;setActive(`__${name}`)}
  function handleAuthenticated(user){setSession(user);setSessionError('');navigate('Dashboard');notify(`Signed in as ${user.name || user.email}.`)}
  function handleRegistered(user){setAuthEmail(user.email);notify(`Account created for ${user.email}. Sign in to continue.`)}
  async function handleLogout(){try{await authService.logout();setSession(null);setProfileOpen(false);location.hash='';setActive('__landing');notify('You have been signed out.')}catch(reason){notify(reason.message || 'Sign out failed. Please try again.')}}
  async function add(record){try{await dataService.create(active,record);setData(prev=>({...prev,[active]:[...(prev[active]||[]),record]}));notify(API_CONFIG.useSeedData?'Record added to local demo data.':'Record created on the backend.');return true}catch(reason){setError(reason.message);return false}}
  async function edit(id,record){try{await dataService.update(active,id,record,config.fields[0][0]);setData(prev=>({...prev,[active]:(prev[active]||[]).map(row=>String(row[config.fields[0][0]])===String(id)?record:row)}));notify('Record updated.');return true}catch(reason){setError(reason.message);return false}}
  async function remove(id){try{await dataService.remove(active,id,config.fields[0][0]);setData(prev=>({...prev,[active]:(prev[active]||[]).filter(row=>String(row[config.fields[0][0]])!==String(id))}));notify('Record deleted.')}catch(reason){setError(reason.message)}}
  function reset(){if(!API_CONFIG.useSeedData){notify('Reset is available in seed data mode only.');return}if(window.confirm('Reset all preview data to the original sample records?')){const next=resetStore();setData(next);notify('Demo data reset to sample records.')}}
  const date=useMemo(()=>new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date()),[])
  if(active==='__landing')return <><LandingPage data={data} loading={loading} onStart={()=>navigatePublic('register')} onLogin={()=>navigatePublic('login')} onRegister={()=>navigatePublic('register')}/>{error&&<div className="landing-error" role="alert">Workspace data is unavailable: {error}</div>}{toast&&<div className="toast-message" role="status">{toast}</div>}</>
  if(active==='__login'||active==='__register')return <><AuthPage mode={active==='__register'?'register':'login'} onNavigate={navigatePublic} onAuthenticated={handleAuthenticated} onRegistered={handleRegistered} demoMode={API_CONFIG.useSeedData} sessionError={sessionError} initialEmail={authEmail}/>{toast&&<div className="toast-message" role="status">{toast}</div>}</>
  function toggleSidebar(){setSidebarCollapsed(value=>{const next=!value;try{localStorage.setItem('campusflow-sidebar-collapsed',String(next))}catch{/* The sidebar still works for this session. */}return next})}
  return <div className={`app-shell ${sidebarCollapsed?'sidebar-collapsed':''}`}>
    <Sidebar active={active} onNavigate={navigate} open={sidebarOpen} onClose={()=>setSidebarOpen(false)} collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} user={session} demoMode={API_CONFIG.useSeedData} onLogout={handleLogout}/>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu" aria-label="Open navigation" onClick={()=>setSidebarOpen(true)}><Menu size={21}/></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{active}</strong></div></div><div className="topbar-right"><span className="date-label">{date}</span><span className="mode-pill"><i/> {API_CONFIG.useSeedData?'SEED DATA':'BACKEND MODE'}</span><button className="top-icon" title="Search student records" aria-label="Search student records" onClick={()=>navigate('Students')}><Search size={17}/></button><button className="top-icon" title="Notifications" aria-label="Notifications" onClick={()=>notify('Notifications are not configured in this workspace.')}><Bell size={17}/></button><div className="profile-menu"><button className="profile-name" aria-expanded={profileOpen} onClick={()=>setProfileOpen(open=>!open)}><span className="top-profile">{(session?.name||session?.email||'Guest').slice(0,2).toUpperCase()}</span><span>{session?.name||'Guest'}</span><ChevronDown size={13}/></button>{profileOpen&&<div className="profile-dropdown"><button onClick={()=>{setProfileOpen(false);location.hash=''}}>Public home</button>{session?<button onClick={handleLogout}>Sign out</button>:<><button onClick={()=>navigatePublic('login')}>Login</button><button onClick={()=>navigatePublic('register')}>Create account</button></>}</div>}</div></div></header>
      <div className="content-wrap">{active==='__not_found'?<section className="not-found panel"><span className="section-kicker">PAGE NOT FOUND</span><h1>404</h1><p>We could not find that CampusFlow page.</p><div><button className="btn btn-primary" onClick={()=>navigate('Dashboard')}>Go to dashboard</button><button className="btn btn-light" onClick={()=>history.back()}>Go back</button></div></section>:<>{error&&<div role="alert" className="info-banner error-banner"><span>!</span><div><b>Could not load or save data</b><p>{error}</p></div><button className="btn btn-light btn-sm" onClick={()=>location.reload()}><RotateCw size={14}/> Retry</button></div>}{loading?<div className="loading-state" role="status"><LoaderCircle size={20}/> Loading workspace...</div>:active==='Dashboard'?<Dashboard data={data} onNavigate={navigate}/>:<ModulePage key={active} name={active} config={config} rows={data[active]||[]} onAdd={add} onUpdate={edit} onDelete={remove} useSeedData={API_CONFIG.useSeedData}/>}</>}</div>
      <footer className="app-footer"><span>(c) 2026 CampusFlow - Student Management System</span>{API_CONFIG.useSeedData&&<button onClick={reset}>Reset demo data</button>}<span>{API_CONFIG.useSeedData?'Local preview data':'Connected backend'}</span></footer>
    </main>
    {toast&&<div className="toast-message" role="status">{toast}</div>}
  </div>
}
