import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, ArrowLeft, CheckCircle2, ShieldCheck, KeyRound, Smartphone, User, MailCheck } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Card, Alert, Separator } from '../ui/base.jsx'
import { Field, Input, InputGroup, Checkbox, InputOTP } from '../ui/forms.jsx'
import { A } from '../ui/nav.jsx'
import { Logo } from './common.jsx'

export function AuthCard({ icon: Icon, title, description, children, footer, className }) {
  return (
    <div className={cn('flex min-h-[32rem] items-center justify-center bg-slate-50 p-4 py-10 sm:p-8', className)}>
      <Card className="w-full max-w-md p-6 shadow-md sm:p-8">
        <div className="mb-6 text-center"><Logo className="mb-6 justify-center" />
          {Icon && <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600"><Icon size={24} /></span>}
          <h1 className="h2">{title}</h1>{description && <p className="mt-2 text-sm text-slate-600">{description}</p>}</div>
        {children}
        {footer && <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>}
      </Card>
    </div>
  )
}
const GoogleBtn = ({ label }) => <Button variant="outline" className="w-full"><svg width="16" height="16" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.5 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" /><path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.7-4-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z" /></svg>{label}</Button>

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v)
function PasswordInput({ value, onChange, id, ...p }) {
  const [show, setShow] = useState(false)
  return <InputGroup id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange} left={<Lock size={16} />} right={<button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="rounded p-1 hover:text-slate-700">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>} {...p} />
}
function strength(p) { let s = 0; if (p.length >= 8) s++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++; return s }
export function StrengthMeter({ value }) {
  const s = strength(value), labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'], colors = ['bg-slate-200', 'bg-danger-600', 'bg-warning-600', 'bg-brand-500', 'bg-success-600']
  return <div aria-live="polite"><div className="flex gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={cn('h-1.5 flex-1 rounded-full transition-colors', i <= s ? colors[s] : 'bg-slate-200')} />)}</div><p className="mt-1.5 text-xs text-slate-500">Password strength: <span className="font-medium text-slate-700">{value ? labels[s] : '—'}</span></p></div>
}

export function Login() {
  const [v, setV] = useState({ email: '', password: '' })
  const [err, setErr] = useState({})
  const [st, setSt] = useState('idle')
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!emailOk(v.email)) er.email = 'Enter a valid email address.'
    if (v.password.length < 8) er.password = 'Password must be at least 8 characters.'
    setErr(er); if (Object.keys(er).length) return
    setSt('loading'); setTimeout(() => setSt(v.password === 'wrongpass1' ? 'fail' : 'ok'), 1100)
  }
  return (
    <AuthCard title="Welcome back" description="Sign in to your account to continue." footer={<>Don't have an account? <A className="font-semibold text-brand-600 hover:underline">Sign up</A></>}>
      {st === 'ok' && <Alert variant="success" title="Signed in" className="mb-4">Redirecting to your dashboard…</Alert>}
      {st === 'fail' && <Alert variant="error" title="Incorrect credentials" className="mb-4">The email or password you entered is wrong.</Alert>}
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Email" required error={err.email}><InputGroup type="email" name="email" autoComplete="email" left={<Mail size={16} />} placeholder="you@company.com" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
        <Field label="Password" required error={err.password}><PasswordInput name="password" autoComplete="current-password" placeholder="••••••••" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} /></Field>
        <div className="flex items-center justify-between"><Checkbox label="Remember me" /><A className="text-sm font-medium text-brand-600 hover:underline">Forgot password?</A></div>
        <Button type="submit" className="w-full" loading={st === 'loading'}>Sign in</Button>
      </form>
      <Separator label="or" className="my-5" /><GoogleBtn label="Continue with Google" />
      <p className="mt-4 text-center text-xs text-slate-500">Tip: use “wrongpass1” to see the error state.</p>
    </AuthCard>
  )
}
export function Signup() {
  const [v, setV] = useState({ name: '', email: '', password: '', agree: false })
  const [err, setErr] = useState({})
  const [st, setSt] = useState('idle')
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!v.name.trim()) er.name = 'Full name is required.'
    if (!emailOk(v.email)) er.email = 'Enter a valid email address.'
    if (strength(v.password) < 3) er.password = 'Use 8+ characters with upper/lower case and a number.'
    if (!v.agree) er.agree = 'Please accept the terms to continue.'
    setErr(er); if (Object.keys(er).length) return
    setSt('loading'); setTimeout(() => setSt('ok'), 1100)
  }
  if (st === 'ok') return <AuthCard icon={CheckCircle2} title="Account created!" description={`Welcome aboard, ${v.name.split(' ')[0]}. We've sent a confirmation to ${v.email}.`}><Button className="w-full" onClick={() => setSt('idle')}>Continue to dashboard</Button></AuthCard>
  return (
    <AuthCard title="Create your account" description="Start your 14-day free trial. No credit card required." footer={<>Already have an account? <A className="font-semibold text-brand-600 hover:underline">Sign in</A></>}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Full name" required error={err.name}><InputGroup left={<User size={16} />} placeholder="Amelia Hart" autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        <Field label="Work email" required error={err.email}><InputGroup type="email" name="email" left={<Mail size={16} />} placeholder="you@company.com" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
        <div className="space-y-2"><Field label="Password" required error={err.password}><PasswordInput name="password" autoComplete="new-password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} /></Field><StrengthMeter value={v.password} /></div>
        <div><Checkbox checked={v.agree} onChange={(a) => setV({ ...v, agree: a })} label={<>I agree to the <A className="text-brand-600 underline">Terms</A> and <A className="text-brand-600 underline">Privacy Policy</A></>} />{err.agree && <p role="alert" className="mt-1.5 text-sm text-danger-600">{err.agree}</p>}</div>
        <Button type="submit" className="w-full" loading={st === 'loading'}>Create account</Button>
      </form>
      <Separator label="or" className="my-5" /><GoogleBtn label="Sign up with Google" />
    </AuthCard>
  )
}
export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [st, setSt] = useState('idle')
  const submit = (e) => { e.preventDefault(); if (!emailOk(email)) return setSt('error'); setSt('loading'); setTimeout(() => setSt('sent'), 1000) }
  if (st === 'sent') return <AuthCard icon={MailCheck} title="Check your email" description={`We sent a password reset link to ${email}.`} footer={<A onClick={() => setSt('idle')} className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"><ArrowLeft size={14} />Back to sign in</A>}><Button variant="outline" className="w-full" onClick={() => setSt('idle')}>Didn't get it? Resend</Button></AuthCard>
  return (
    <AuthCard icon={KeyRound} title="Forgot password?" description="Enter your email and we'll send you a reset link." footer={<A className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"><ArrowLeft size={14} />Back to sign in</A>}>
      <form onSubmit={submit} noValidate className="space-y-4"><Field label="Email" required error={st === 'error' ? 'Enter a valid email address.' : undefined}><InputGroup type="email" name="email" left={<Mail size={16} />} placeholder="you@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setSt('idle') }} /></Field><Button type="submit" className="w-full" loading={st === 'loading'}>Send reset link</Button></form>
    </AuthCard>
  )
}
export function ResetPassword() {
  const [p, setP] = useState(''), [c, setC] = useState('')
  const [st, setSt] = useState('idle')
  const mismatch = c && p !== c
  if (st === 'ok') return <AuthCard icon={CheckCircle2} title="Password updated" description="Your password has been changed successfully."><Button className="w-full" onClick={() => { setSt('idle'); setP(''); setC('') }}>Sign in</Button></AuthCard>
  return (
    <AuthCard icon={Lock} title="Set a new password" description="Choose a strong password you haven't used before.">
      <form onSubmit={(e) => { e.preventDefault(); if (strength(p) < 3 || p !== c) return setSt('error'); setSt('loading'); setTimeout(() => setSt('ok'), 900) }} noValidate className="space-y-4">
        <div className="space-y-2"><Field label="New password" required><PasswordInput name="password" autoComplete="new-password" value={p} onChange={(e) => setP(e.target.value)} /></Field><StrengthMeter value={p} /></div>
        <Field label="Confirm password" required error={mismatch ? 'Passwords do not match.' : st === 'error' && strength(p) < 3 ? 'Choose a stronger password.' : undefined}><PasswordInput name="password_confirmation" autoComplete="new-password" value={c} onChange={(e) => setC(e.target.value)} /></Field>
        <Button type="submit" className="w-full" loading={st === 'loading'}>Reset password</Button>
      </form>
    </AuthCard>
  )
}
export function EmailVerification({ email = 'amelia@acme.io' }) {
  const [t, setT] = useState(0)
  const [sent, setSent] = useState(false)
  useEffect(() => { if (t <= 0) return; const id = setTimeout(() => setT(t - 1), 1000); return () => clearTimeout(id) }, [t])
  return (
    <AuthCard icon={MailCheck} title="Verify your email" description={<>We've sent a verification link to <strong className="text-slate-900">{email}</strong>. Click it to activate your account.</>} footer={<A className="font-semibold text-brand-600 hover:underline">Use a different email</A>}>
      {sent && <Alert variant="success" className="mb-4">A new verification email is on its way.</Alert>}
      <div className="space-y-3"><Button className="w-full" onClick={() => window.open('mailto:')}>Open email app</Button><Button variant="outline" className="w-full" disabled={t > 0} onClick={() => { setSent(true); setT(30) }}>{t > 0 ? `Resend in ${t}s` : 'Resend verification email'}</Button></div>
    </AuthCard>
  )
}
export function TwoFactor() {
  const [code, setCode] = useState('')
  const [st, setSt] = useState('idle')
  return (
    <AuthCard icon={ShieldCheck} title="Two-factor authentication" description="Enter the 6-digit code from your authenticator app." footer={<>Lost your device? <A className="font-semibold text-brand-600 hover:underline">Use a recovery code</A></>}>
      <div className="flex flex-col items-center gap-4">
        <InputOTP value={code} onChange={(c) => { setCode(c); setSt('idle') }} onComplete={(c) => { setSt('loading'); setTimeout(() => setSt(c === '123456' ? 'ok' : 'bad'), 700) }} invalid={st === 'bad'} disabled={st === 'loading'} />
        <div className="h-5 text-sm" aria-live="polite">{st === 'bad' && <span className="text-danger-600">Invalid code. Try 123456.</span>}{st === 'ok' && <span className="font-medium text-success-600">Verified — signing you in…</span>}{st === 'loading' && <span className="text-slate-500">Verifying…</span>}{st === 'idle' && <span className="text-slate-500">Hint: 123456</span>}</div>
        <Button className="w-full" disabled={code.length < 6} loading={st === 'loading'} onClick={() => { setSt('loading'); setTimeout(() => setSt(code === '123456' ? 'ok' : 'bad'), 700) }}>Verify</Button>
        <label className="flex items-center gap-2 text-sm text-slate-600"><Smartphone size={14} />Remember this device for 30 days</label>
      </div>
    </AuthCard>
  )
}
