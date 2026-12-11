import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, Building2, CalendarCheck, ClipboardCheck, Eye, EyeOff, FileText, GraduationCap, LibraryBig, SlidersHorizontal, Users, Wallet } from 'lucide-react'
import { moduleNames } from '../data/modules'

const serviceModules = [
  { name: 'Enrollments', icon: ClipboardCheck, key: 'Enrollments' }, { name: 'Fees', icon: Wallet, key: 'Fees' },
  { name: 'Attendance', icon: CalendarCheck, key: 'Attendance' }, { name: 'Library', icon: LibraryBig, key: 'Library' }
]
const defaultVisibility = { statistics: true, academics: true, services: true, activity: true, modules: true }
const visibilityOptions = [
  ['statistics', 'Summary statistics'], ['academics', 'Academic overview'], ['services', 'Campus services'],
  ['activity', 'Recent students'], ['modules', 'Management areas']
]

function readVisibility() {
  try { return { ...defaultVisibility, ...JSON.parse(localStorage.getItem('campusflow-dashboard-widgets') || '{}') } }
  catch { return defaultVisibility }
}

function AnimatedCount({ value }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const target = Number(value) || 0
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setCount(target); return }
    let frame, start
    const animate = time => {
      if (start === undefined) start = time
      const progress = Math.min((time - start) / 480, 1)
      setCount(Math.round(target * (1 - (1 - progress) ** 3)))
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return count.toLocaleString('en-IN')
}

export default function Dashboard({ data, onNavigate }) {
  const [visible, setVisible] = useState(readVisibility)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const students = data.Students?.length || 0
  const faculty = data.Faculty?.length || 0
  const courses = data.Courses?.length || 0
  const departments = data.Departments?.length || 0
  const paid = (data.Fees || []).filter(row => String(row.fees_paid).toLowerCase() === 'yes').length
  const recent = (data.Students || []).slice(-5).reverse()
  const totalRecords = Object.values(data).reduce((sum, rows) => sum + rows.length, 0)
  const recordAreas = moduleNames.map(name => ({ name, count: data[name]?.length || 0 }))
    .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name)).slice(0, 6)
  const largestArea = Math.max(1, ...recordAreas.map(area => area.count))

  function toggleWidget(key) {
    setVisible(current => {
      const next = { ...current, [key]: !current[key] }
      try { localStorage.setItem('campusflow-dashboard-widgets', JSON.stringify(next)) } catch { /* Keep the in-memory preference. */ }
      return next
    })
  }

  return <div className="workspace-dashboard">
    <section className="workspace-welcome"><div><span className="workspace-overline">CAMPUSFLOW / OVERVIEW</span><h1>Good day, Admin</h1><p>Your campus workspace at a glance. Jump into a team or review the latest records.</p><button className="workspace-action" onClick={() => onNavigate('Students')}><GraduationCap size={17}/> Open students <ArrowRight size={15}/></button></div><div className="welcome-art"><span className="welcome-art-ring ring-one"/><span className="welcome-art-ring ring-two"/><span className="welcome-art-icon"><Building2 size={42}/></span><div className="welcome-art-tag"><span className="status-dot"/> All areas, one view</div></div></section>
    <div className="workspace-section-heading"><div><span className="workspace-overline">WORKSPACE SNAPSHOT</span><h2>Campus overview</h2></div><div className="workspace-heading-actions"><span className="workspace-data-label">{totalRecords} total records</span><div className="widget-customize"><button className="widget-customize-trigger" aria-expanded={customizeOpen} onClick={() => setCustomizeOpen(open => !open)}><SlidersHorizontal size={14}/> Customize</button>{customizeOpen&&<div className="widget-customize-menu" role="group" aria-label="Dashboard widget visibility">{visibilityOptions.map(([key,label])=><button key={key} aria-pressed={visible[key]} onClick={() => toggleWidget(key)}>{visible[key]?<Eye size={14}/>:<EyeOff size={14}/>}<span>{label}</span><small>{visible[key]?'Shown':'Hidden'}</small></button>)}</div>}</div></div></div>
    {visible.statistics&&<section className="workspace-stat-grid" aria-label="Campus statistics"><button className="workspace-stat" onClick={() => onNavigate('Students')}><span className="workspace-stat-icon navy"><GraduationCap size={20}/></span><span className="workspace-stat-label">Students</span><b><AnimatedCount value={students}/></b><small>Student records <ArrowUpRight size={13}/></small></button><button className="workspace-stat" onClick={() => onNavigate('Faculty')}><span className="workspace-stat-icon blue"><Users size={20}/></span><span className="workspace-stat-label">Faculty</span><b><AnimatedCount value={faculty}/></b><small>Faculty records <ArrowUpRight size={13}/></small></button><button className="workspace-stat" onClick={() => onNavigate('Courses')}><span className="workspace-stat-icon teal"><BookOpen size={20}/></span><span className="workspace-stat-label">Courses</span><b><AnimatedCount value={courses}/></b><small>Course records <ArrowUpRight size={13}/></small></button><button className="workspace-stat" onClick={() => onNavigate('Fees')}><span className="workspace-stat-icon amber"><Wallet size={20}/></span><span className="workspace-stat-label">Payments recorded</span><b><AnimatedCount value={paid}/><em> / {data.Fees?.length || 0}</em></b><small>Marked paid <ArrowUpRight size={13}/></small></button></section>}
    {(visible.academics||visible.services)&&<section className={`workspace-overview-grid ${visible.academics!==visible.services?'single-widget':''}`}>
      {visible.academics&&<article className="workspace-panel academics-panel"><div className="workspace-panel-head"><div><span className="workspace-overline">TEACHING & LEARNING</span><h2>Academic overview</h2><p>Explore the core academic management areas.</p></div><button className="workspace-text-link" onClick={() => onNavigate('Courses')}>View courses <ArrowRight size={15}/></button></div><div className="academic-list"><button onClick={() => onNavigate('Departments')}><span className="academic-icon academic-blue"><Building2 size={18}/></span><span><b>Departments</b><small>Organize campus departments</small></span><strong><AnimatedCount value={departments}/></strong><ArrowRight size={15}/></button><button onClick={() => onNavigate('Courses')}><span className="academic-icon academic-teal"><BookOpen size={18}/></span><span><b>Courses & subjects</b><small>{courses} courses, {data.Subjects?.length || 0} subjects</small></span><strong><AnimatedCount value={courses+(data.Subjects?.length||0)}/></strong><ArrowRight size={15}/></button><button onClick={() => onNavigate('Examinations')}><span className="academic-icon academic-violet"><FileText size={18}/></span><span><b>Exams & results</b><small>Review assessments and outcomes</small></span><strong><AnimatedCount value={(data.Examinations?.length||0)+(data.Results?.length||0)}/></strong><ArrowRight size={15}/></button></div></article>}
      {visible.services&&<article className="workspace-panel service-panel"><div className="workspace-panel-head"><div><span className="workspace-overline">CAMPUS OPERATIONS</span><h2>Campus services</h2><p>Quick access to student services.</p></div></div><div className="service-grid">{serviceModules.map(({ name, icon: Icon, key }) => <button key={key} onClick={() => onNavigate(name)}><span><Icon size={18}/></span><b>{name}</b><small>{data[key]?.length || 0} records</small><ArrowUpRight className="service-arrow" size={14}/></button>)}</div></article>}
    </section>}
    <section className="workspace-panel records-mix-panel" aria-label="Records by management area">
      <div className="workspace-panel-head"><div><span className="workspace-overline">RECORD DISTRIBUTION</span><h2>Records by area</h2><p>Compare current records across your busiest management areas.</p></div></div>
      <div className="records-mix-chart" role="img" aria-label={recordAreas.map(area => `${area.name}: ${area.count} records`).join(', ')}>
        {recordAreas.map((area, index) => <div className="records-mix-row" key={area.name}>
          <span>{area.name}</span><div className="records-mix-track"><i className={`mix-tone-${index}`} style={{ width: `${area.count / largestArea * 100}%` }}/></div><b>{area.count}</b>
        </div>)}
      </div>
    </section>
    {(visible.activity||visible.modules)&&<section className={`workspace-overview-grid lower-overview ${visible.activity!==visible.modules?'single-widget':''}`}>
      {visible.activity&&<article className="workspace-panel recent-panel"><div className="workspace-panel-head"><div><span className="workspace-overline">LATEST RECORDS</span><h2>Recently added students</h2><p>Student records in this workspace.</p></div><button className="workspace-text-link" onClick={() => onNavigate('Students')}>All students <ArrowRight size={15}/></button></div>{recent.length ? <div className="recent-student-list">{recent.map((student, index) => <div className="recent-student-row" key={student.student_id ?? index}><span className="student-initials">{String(student.name || 'Student').split(' ').map(word => word[0]).slice(0, 2).join('').toUpperCase()}</span><span className="student-details"><b>{student.name || 'Student'}</b><small>{student.email || 'No email provided'}</small></span><span className="student-dept">Department {student.dept_id ?? '-'}</span><span className="student-active"><i/> On record</span></div>)}</div> : <div className="workspace-empty"><Users size={22}/><b>No student records yet</b><span>Add your first student to get started.</span><button onClick={() => onNavigate('Students')}>Open student management <ArrowRight size={14}/></button></div>}</article>}
      {visible.modules&&<article className="workspace-panel module-panel"><div className="workspace-panel-head"><div><span className="workspace-overline">YOUR WORKSPACE</span><h2>Management areas</h2><p>{moduleNames.length} areas available</p></div></div><div className="module-chip-grid">{moduleNames.map(name => <button key={name} onClick={() => onNavigate(name)}>{name}<ArrowUpRight size={13}/></button>)}</div></article>}
    </section>}
  </div>
}
