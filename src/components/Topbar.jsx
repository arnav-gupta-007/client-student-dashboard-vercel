import { ChevronRight, Menu, RefreshCw } from 'lucide-react';
import { titleForPath } from './navigation.js';

export function Topbar({ institutionName, userName, pathname, onOpenMenu }) {
  return (
    <header className="ksp-topbar">
      <div className="ksp-topbar-title">
        <button className="ksp-icon-button ksp-menu-button" onClick={onOpenMenu} aria-label="Open navigation">
          <Menu size={19} />
        </button>
        <span className="ksp-muted">{institutionName || 'Candidate portal'}</span>
        <ChevronRight size={14} />
        <strong>{titleForPath(pathname)}</strong>
      </div>
      <div className="ksp-topbar-user">
        <span className="ksp-status-dot" />
        <span>{userName || 'Candidate'}</span>
        <button
          className="ksp-icon-button ksp-refresh-button"
          onClick={() => window.location.reload()}
          aria-label="Refresh page"
          title="Refresh page"
        >
          <RefreshCw size={13} />
        </button>
      </div>
    </header>
  );
}
