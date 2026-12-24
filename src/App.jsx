import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { api, checkHealth, clearCandidateSession } from './api.js';
import { Empty } from './components/States.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { Topbar } from './components/Topbar.jsx';
import { Login } from './pages/Login.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Opportunities, OpportunityDetails } from './pages/ExploreOpportunities.jsx';
import { Applications, ApplicationDetails } from './pages/MyApplications.jsx';
import { Activities, ActivityDetails } from './pages/Activities.jsx';
import { Offers, OfferDetails } from './pages/Offers.jsx';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('candidate_user') || 'null'));
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [wakeSeconds, setWakeSeconds] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const signOut = useCallback(() => { clearCandidateSession(); setUser(null); navigate('/'); }, [navigate]);
  useEffect(() => {
    const expired = () => { setUser(null); navigate('/'); };
    window.addEventListener('candidate:session-expired', expired);
    return () => window.removeEventListener('candidate:session-expired', expired);
  }, [navigate]);
  useEffect(() => {
    const unavailable = () => setWakeSeconds(current => current === null ? 60 : current);
    window.addEventListener('candidate:backend-unavailable', unavailable);
    return () => window.removeEventListener('candidate:backend-unavailable', unavailable);
  }, []);
  useEffect(() => {
    if (wakeSeconds === null || wakeSeconds <= 0) return;
    const tick = window.setInterval(() => setWakeSeconds(seconds => Math.max(0, seconds - 1)), 1000);
    const ping = window.setInterval(() => checkHealth(), 5000);
    return () => { window.clearInterval(tick); window.clearInterval(ping); };
  }, [wakeSeconds === null || wakeSeconds <= 0]);
  useEffect(() => {
    if (!user || user.institution_name) return;
    const refreshToken = localStorage.getItem('candidate_refresh_token');
    if (!refreshToken) return;
    api.post('/auth/refresh', { refreshToken, sessionExpiresAt: Number(localStorage.getItem('candidate_session_expires_at')) || undefined })
      .then(({ data }) => {
        const session = data.data;
        localStorage.setItem('candidate_access_token', session.accessToken);
        localStorage.setItem('candidate_refresh_token', session.refreshToken);
        localStorage.setItem('candidate_expires_at', String(session.expiresAt));
        localStorage.setItem('candidate_session_expires_at', String(session.sessionExpiresAt));
        localStorage.setItem('candidate_user', JSON.stringify(session.user));
        setUser(session.user);
      })
      .catch(() => {});
  }, [user]);
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  const flash = message => { setNotice(message); window.setTimeout(() => setNotice(''), 3200); };
  if (!user) return <><Login onLogin={next => { setUser(next); navigate('/'); }} />{wakeSeconds !== null && <WakeNotice seconds={wakeSeconds}/>}</>;
  if (user.role !== 'student' || !user.candidate_student_id) return <div className="ksp-login-shell"><div className="ksp-login-card"><span className="ksp-brand-symbol">KS</span><h1>Candidate access required</h1><p>This portal account is not linked to a student record. Sign out and use your candidate account.</p><button className="ksp-button ksp-primary" onClick={signOut}>Sign out</button></div></div>;
  return <div className="ksp-app-shell">
    <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} onSignOut={signOut}/>
    {menuOpen && <button className="ksp-mobile-shade" onClick={() => setMenuOpen(false)} aria-label="Close navigation"/>}
    <main className="ksp-main-area"><Topbar institutionName={user.institution_name} userName={user.name} pathname={location.pathname} onOpenMenu={() => setMenuOpen(true)}/>
      <div className="ksp-page-content"><Routes>
        <Route path="/" element={<Dashboard flash={flash}/>}/>
        <Route path="/opportunities" element={<Opportunities flash={flash}/>}/>
        <Route path="/opportunities/:id" element={<OpportunityDetails flash={flash}/>}/>
        <Route path="/applications" element={<Applications/>}/>
        <Route path="/applications/:id" element={<ApplicationDetails/>}/>
        <Route path="/activities" element={<Activities/>}/>
        <Route path="/activities/:id" element={<ActivityDetails/>}/>
        <Route path="/offers" element={<Offers/>}/>
        <Route path="/offers/:id" element={<OfferDetails flash={flash}/>}/>
        <Route path="*" element={<Empty title="Page not found" detail="Choose a section from the navigation."/>}/>
      </Routes></div>
    </main>
    {notice && <div className="ksp-toast" role="status"><Check size={16}/>{notice}</div>}
    {wakeSeconds !== null && <WakeNotice seconds={wakeSeconds}/>}
  </div>;
}

function WakeNotice({ seconds }) {
  return <div className="ksp-wake-overlay" role="alertdialog" aria-live="polite" aria-label="Backend waking up">
    <section className="ksp-wake-card"><h2>Waking up the server</h2>
      {seconds > 0 ? <p>The service is unavailable right now. Please try again when the countdown ends.</p> : <p>The wait is over. Try again now, or reload the page.</p>}
      {seconds > 0 ? <strong className="ksp-wake-countdown">{seconds} seconds</strong> : <button className="ksp-button ksp-primary" onClick={() => window.location.reload()}>Reload page</button>}
    </section>
  </div>;
}

