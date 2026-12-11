import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Layers3, LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { authService } from '../api/authService'
import { USE_BACKEND_API } from '../api/config.js'
import AuroraBackdrop from '../components/AuroraBackdrop'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AuthPage({ mode, onNavigate, onAuthenticated, onRegistered, sessionError, initialEmail = '' }) {
  const isRegister = mode === 'register'
  const [values, setValues] = useState({ name: '', email: initialEmail, password: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [submitting, setSubmitting] = useState(false)

  function update(field, value) {
    setValues(current => ({ ...current, [field]: value }))
    setErrors(current => ({ ...current, [field]: '' }))
    setMessage('')
    setMessageType('error')
  }

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (isRegister && !values.name.trim()) nextErrors.name = 'Enter your name.'
    if (!values.email.trim()) nextErrors.email = 'Enter your email address.'
    else if (!emailPattern.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!values.password) nextErrors.password = 'Enter your password.'
    else if (isRegister && values.password.length < 8) nextErrors.password = 'Use at least 8 characters.'
    if (isRegister && values.password !== values.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setSubmitting(true)
    setMessage('')
    try {
      if (isRegister) {
        const user = await authService.register({ name: values.name, email: values.email, password: values.password })
        setMessageType('success')
        setMessage(`Account created for ${user.email}. Continue to sign in.`)
        setValues({ name: '', email: user.email, password: '', confirmPassword: '' })
        onRegistered?.(user)
      } else {
        const user = await authService.login({ email: values.email, password: values.password })
        onAuthenticated(user)
      }
    } catch (error) {
      setMessageType('error')
      setMessage(error.message || 'Authentication failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const field = (name, label, type, placeholder, Icon, visible, toggle) => <label className="auth-field" htmlFor={`auth-${name}`}>
    <span>{label}</span>
    <span className={`auth-input-wrap ${errors[name] ? 'has-error' : ''}`}><Icon size={16}/><input id={`auth-${name}`} type={visible ? 'text' : type} autoComplete={name === 'password' ? (isRegister ? 'new-password' : 'current-password') : name === 'confirmPassword' ? 'new-password' : name === 'name' ? 'name' : 'email'} value={values[name]} onChange={event => update(name, event.target.value)} placeholder={placeholder} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `auth-${name}-error` : undefined}/>{toggle&&<button className="auth-password-toggle" type="button" onClick={toggle} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff size={16}/> : <Eye size={16}/>}</button>}</span>
    {errors[name] && <small id={`auth-${name}-error`} className="auth-field-error">{errors[name]}</small>}
  </label>

  return <main className="auth-page">
    <AuroraBackdrop/>
    <header className="auth-header"><a className="public-brand" href="#home" onClick={event => { event.preventDefault(); onNavigate('home') }}><span className="brand-mark"><Layers3 size={19}/></span><span>Campus<span>Flow</span></span></a><button className="auth-home-link" onClick={() => onNavigate('home')}><ArrowLeft size={15}/> Back to Home</button></header>
    <section className="auth-layout">
      <div className="auth-aside"><span className="auth-aside-mark"><Layers3 size={24}/></span><div className="section-overline">CAMPUSFLOW WORKSPACE</div><h1>One clear view<br/>of campus life.</h1><p>Keep student records, academic operations and campus services organized in a connected workspace.</p><div className="auth-aside-note"><LockKeyhole size={15}/><span>{USE_BACKEND_API ? 'Sign-in and account creation use the configured authentication server.' : 'Local accounts are for college demonstrations and are not secure production authentication.'}</span></div></div>
      <section className="auth-card" aria-labelledby="auth-title"><div className="auth-card-icon">{isRegister ? <UserRound size={19}/> : <LockKeyhole size={19}/>}</div><span className="section-overline">{isRegister ? 'CREATE YOUR WORKSPACE ACCESS' : 'WELCOME BACK'}</span><h2 id="auth-title">{isRegister ? 'Create an account' : 'Sign in to CampusFlow'}</h2><p className="auth-intro">{isRegister ? 'Enter your details to get started.' : 'Use your campus account to continue.'}</p>
        {sessionError&&<div className="auth-notice auth-notice-error" role="alert">Could not restore your session: {sessionError}</div>}
        <form className="auth-form" onSubmit={submit} noValidate>
          {isRegister && field('name', 'Full name', 'text', 'Your name', UserRound, false, null)}
          {field('email', 'Email address', 'email', 'you@college.edu', Mail, false, null)}
          {field('password', 'Password', 'password', isRegister ? 'At least 8 characters' : 'Enter your password', LockKeyhole, showPassword, () => setShowPassword(value => !value))}
          {isRegister && field('confirmPassword', 'Confirm password', 'password', 'Re-enter your password', LockKeyhole, showConfirm, () => setShowConfirm(value => !value))}
          {!isRegister && <button className="auth-forgot" type="button" onClick={() => {setMessageType('info');setMessage('Password reset is not configured here. Contact your campus administrator if you use a connected account.')}}>Forgot password?</button>}
          <button className="auth-submit" type="submit" disabled={submitting}>{submitting&&<LoaderCircle className="auth-spinner" size={15} />}{submitting?(isRegister?'Creating account...':'Signing in...'):(isRegister ? 'Create account' : 'Sign in')}</button>
          {message&&<div className={`auth-notice auth-notice-${messageType}`} role={messageType==='error'?'alert':'status'}>{message}</div>}
        </form>
        <p className="auth-switch">{isRegister ? 'Already have an account?' : "Don't have an account?"} <button onClick={() => onNavigate(isRegister ? 'login' : 'register')}>{isRegister ? 'Sign in' : 'Register'}</button></p>
        <div className="auth-security-note">{USE_BACKEND_API ? 'Passwords are sent only to the configured authentication service. The server must use secure session cookies.' : 'Passwords are stored as salted hashes in this browser. Local authentication is not secure for production use.'}</div>
      </section>
    </section>
    <footer className="auth-footer">(c) 2026 CampusFlow - Student Management System</footer>
  </main>
}
