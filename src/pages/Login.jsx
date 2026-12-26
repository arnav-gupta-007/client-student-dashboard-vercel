import { useState } from 'react';
import { api, errorMessage } from '../api.js';

function Login({onLogin}) {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  async function submit(event){event.preventDefault();setBusy(true);setError('');try{const {data}=await api.post('/auth/password',{email:email.trim().toLowerCase(),password});const session=data.data;if(session.user?.role!=='student'||!session.user?.candidate_student_id)throw new Error('This account is not enabled for candidate portal access. Contact your placement cell.');localStorage.setItem('candidate_access_token',session.accessToken);localStorage.setItem('candidate_refresh_token',session.refreshToken);localStorage.setItem('candidate_expires_at',String(session.expiresAt));localStorage.setItem('candidate_session_expires_at',String(session.sessionExpiresAt));localStorage.setItem('candidate_user',JSON.stringify(session.user));onLogin(session.user);}catch(err){setError(errorMessage(err));}finally{setBusy(false);}}
  return <div className="ksp-login-shell"><div className="ksp-login-card"><img className="ksp-login-mark" src="/color-logo.png" alt="Kommon School"/><form onSubmit={submit}><label>Email address<input type="email" autoComplete="username" required value={email} onChange={event=>setEmail(event.target.value)} placeholder="you@college.edu"/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={event=>setPassword(event.target.value)} placeholder="Enter your password"/></label>{error&&<div className="ksp-form-error" role="alert">{error}</div>}<button className="ksp-button ksp-primary ksp-full-width" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form><small className="ksp-login-help">Need access? Contact your institution’s placement cell.</small></div></div>;
}

export { Login };
