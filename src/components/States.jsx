import { ArrowRight, BriefcaseBusiness, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

function Loading(){return <div className="ksp-state-panel"><div className="ksp-spinner"/><span>Loading your information…</span></div>}
function ErrorState({error,onRetry}){return <div className="ksp-state-panel ksp-error-state"><strong>We couldn’t load this section</strong><span>{error}</span>{onRetry&&<button className="ksp-button ksp-secondary" onClick={onRetry}>Try again</button>}</div>}
function Empty({title='Nothing here yet',detail='Your records will appear here when they are available.'}){return <div className="ksp-empty-state"><span className="ksp-empty-icon"><BriefcaseBusiness size={21}/></span><strong>{title}</strong><span>{detail}</span></div>}
function PageHeading({eyebrow,title,description,action}){return <div className="ksp-page-heading"><div><span className="ksp-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>}
function Status({value}){const labels={applied:'Applied',in_progress:'In progress',shortlisted:'Shortlisted',not_shortlisted:'Not shortlisted',withdrawn:'Withdrawn',upcoming:'Upcoming',completed:'Completed',accepted:'Accepted',declined:'Declined',pending:'Pending response',pending_response:'Pending Response',offer_revoked:'Offer Revoked',ignored:'Ignored',expired:'Expired'};return <span className={`ksp-status-pill ksp-${value||'neutral'}`}>{labels[value]||String(value||'Status').replaceAll('_',' ')}</span>}

export { Loading, ErrorState, Empty, PageHeading, Status };
