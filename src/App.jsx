import { useEffect, useMemo, useState } from 'react'
import { Bell, Menu, ChevronDown, CircleHelp, LoaderCircle, RotateCw } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import ModulePage from './pages/ModulePage'
import { modules } from './data/modules'
import { resetStore } from './api/mockStore'
import { API_CONFIG } from './api/config'
import { dataService } from './api/dataService'

const emptyData = () => Object.fromEntries(Object.keys(modules).filter(name => name !== 'Dashboard').map(name => [name, []]))
const routeName = () => { const value = decodeURIComponent(location.hash.slice(2)); return !value || modules[value] ? (value || 'Dashboard') : '__not_found' }

export default function App() {
  const [active,setActive]=useState(routeName)
  const [sidebarOpen,setSidebarOpen]=useState(false)
  const [data,setData]=useState(emptyData)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [toast,setToast]=useState('')
  const config=modules[active]
  useEffect(()=>{const onHash=()=>setActive(routeName());addEventListener('hashchange',onHash);return()=>removeEventListener('hashchange',onHash)},[])
  useEffect(()=>{let live=true;setLoading(true);setError('');dataService.loadAll().then(value=>{if(live)setData(value)}).catch(reason=>{if(live)setError(reason.message)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[])
  function notify(message){setToast(message);window.clearTimeout(window.__smsToast);window.__smsToast=window.setTimeout(()=>setToast(''),2600)}
  function navigate(name){location.hash=`/${encodeURIComponent(name)}`;setActive(name);setSidebarOpen(false)}
  async function add(record){try{await dataService.create(active,record);setData(prev=>({...prev,[active]:[...(prev[active]||[]),record]}));notify(API_CONFIG.useSeedData?'Record added to local demo data.':'Record created on the backend.');return true}catch(reason){setError(reason.message);return false}}
  async function edit(id,record){try{await dataService.update(active,id,record,config.fields[0][0]);setData(prev=>({...prev,[active]:(prev[active]||[]).map(row=>String(row[config.fields[0][0]])===String(id)?record:row)}));notify('Record updated.');return true}catch(reason){setError(reason.message);return false}}
  async function remove(id){try{await dataService.remove(active,id,config.fields[0][0]);setData(prev=>({...prev,[active]:(prev[active]||[]).filter(row=>String(row[config.fields[0][0]])!==String(id))}));notify('Record deleted.')}catch(reason){setError(reason.message)}}
  function reset(){if(!API_CONFIG.useSeedData){notify('Reset is available in seed data mode only.');return}if(window.confirm('Reset all preview data to the original sample records?')){const next=resetStore();setData(next);notify('Demo data reset to sample records.')}}
  const date=useMemo(()=>new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date()),[])
  return <div className="app-shell">
    <Sidebar active={active} onNavigate={navigate} open={sidebarOpen} onClose={()=>setSidebarOpen(false)}/>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu" aria-label="Open navigation" onClick={()=>setSidebarOpen(true)}><Menu size={21}/></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{active}</strong></div></div><div className="topbar-right"><span className="date-label">{date}</span><span className="mode-pill"><i/> {API_CONFIG.useSeedData?'SEED DATA':'BACKEND MODE'}</span><button className="top-icon" title="Help" aria-label="Help"><CircleHelp size={18}/></button><button className="top-icon notification" title="Notifications" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-profile">AD</div><span className="profile-name">Admin <ChevronDown size={13}/></span></div></header>
      <div className="content-wrap">{active==='__not_found'?<section className="not-found panel"><span className="section-kicker">PAGE NOT FOUND</span><h1>404</h1><p>We couldn't find that campus workspace page.</p><div><button className="btn btn-primary" onClick={()=>navigate('Dashboard')}>Go to dashboard</button><button className="btn btn-light" onClick={()=>history.back()}>Go back</button></div></section>:<>{error&&<div role="alert" className="info-banner error-banner"><span>!</span><div><b>Could not load or save data</b><p>{error}</p></div><button className="btn btn-light btn-sm" onClick={()=>location.reload()}><RotateCw size={14}/> Retry</button></div>}{loading?<div className="loading-state" role="status"><LoaderCircle size={20}/> Loading workspace…</div>:active==='Dashboard'?<Dashboard data={data} onNavigate={navigate}/>:<ModulePage key={active} name={active} config={config} rows={data[active]||[]} onAdd={add} onUpdate={edit} onDelete={remove}/>}</>}</div>
      <footer className="app-footer"><span>© 2026 CampusFlow · Student Management System</span>{API_CONFIG.useSeedData&&<button onClick={reset}>Reset demo data</button>}<span>{API_CONFIG.useSeedData?'Local preview data':'Connected backend'}</span></footer>
    </main>
    {toast&&<div className="toast-message" role="status">{toast}</div>}
  </div>
}
