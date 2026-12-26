import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { api, clearCandidateSession } from './api.js';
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
  const navigate = useNavigate();
  const location = useLocation();
  const signOut = useCallback(() => { clearCandidateSession(); setUser(null); navigate('/'); }, [navigate]);
  useEffect(() => {
    const expired = () => { setUser(null); navigate('/'); };
    window.addEventListener('candidate:session-expired', expired);
    return () => window.removeEventListener('candidate:session-expired', expired);
  }, [navigate]);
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
  if (!user) return <Login onLogin={next => { setUser(next); navigate('/'); }} />;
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
  </div>;
}

