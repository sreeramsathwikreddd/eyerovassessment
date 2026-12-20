import { useState, type FormEvent } from 'react';
import { Anchor, Eye, EyeOff, LockKeyhole, Waves } from 'lucide-react';

export function LoginModal({ onLogin, onClose, error }: { onLogin: (email: string, password: string) => Promise<void>; onClose?: () => void; error?: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); setBusy(true); try { await onLogin(email, password); } finally { setBusy(false); } }
  return <div className="auth-screen"><div className="auth-ambient" /><section className="login-card">
    <div className="login-mark"><Waves size={22} /><span>EYEROV <b>•</b> IROV TECHNOLOGIES</span></div>
    <div className="login-icon"><Anchor size={23} /></div>
    <p className="eyebrow">OPERATOR ACCESS</p><h1>Welcome back.</h1><p className="muted">Sign in to manage your equipment fleet.</p>
    <form onSubmit={submit} className="login-form">
      <label>Email address<div className="input-wrap"><span>@</span><input autoComplete="username" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="operator@eyerov.com" /></div></label>
      <label>Password<div className="input-wrap"><LockKeyhole size={16} /><input autoComplete="current-password" required type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" /><button type="button" className="eye-button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
      {error && <p className="form-error">{error}</p>}
      <button className="primary-button login-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}<span>→</span></button>
    </form>
    {onClose && <button className="text-button" onClick={onClose}>Continue in read-only mode</button>}
    <div className="login-foot"><span>SECURE OPERATOR PORTAL</span><span>© 2026 EYEROV</span></div>
  </section></div>;
}
