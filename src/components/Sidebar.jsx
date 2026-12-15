import { ArrowLeft, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { navigationItems } from './navigation.js';

export function Sidebar({ open, onClose, onSignOut }) {
  return (
    <aside className={`ksp-sidebar ${open ? "ksp-open" : ''}`}>
      <div className="ksp-sidebar-top">
        <button className="ksp-sidebar-back" onClick={onSignOut}>
          <ArrowLeft size={16} />
          <span>Back to Main Dashboard</span>
        </button>
        <button className="ksp-icon-button ksp-close-menu" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>
      <nav aria-label="Candidate navigation" className="ksp-side-nav">
        {navigationItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `ksp-nav-link ${isActive ? "ksp-active" : ''}`}
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="ksp-sidebar-bottom">
        <img src="/black-log.png" alt="Kommon School" />
      </div>
    </aside>
  );
}
