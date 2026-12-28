import { useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Building2, Check, Clock3, MapPin, X } from 'lucide-react';
import { api, dateLabel, packageLabel, timeLabel } from '../api.js';

const text = value => Array.isArray(value) ? value.filter(Boolean).join(', ') : (value ?? '');
const list = (...values) => values.flatMap(value => Array.isArray(value) ? value : typeof value === 'string' ? value.split(/[,\n]/) : []).map(value => String(value).trim()).filter(Boolean);
const show = (value, fallback = 'Not specified') => value === null || value === undefined || value === '' ? fallback : text(value);
const statusLabel = value => ({completed:'Completed',in_progress:'In Progress',available:'Available',upcoming:'Upcoming',applied:'Applied',shortlisted:'Shortlisted',not_shortlisted:'Not Shortlisted',withdrawn:'Withdrawn'})[value] || String(value || 'Upcoming').replaceAll('_',' ');

function Fact({label,value}) { return <div className="ksp-opportunity-fact"><small>{label}</small><strong>{show(value)}</strong></div>; }
function Section({title,children}) { return <section className="ksp-opportunity-detail-section"><h2><span/>{title}</h2>{children}</section>; }
function Row({label,value}) { return <div className="ksp-opportunity-overview-row"><span>{label}</span><strong>{show(value)}</strong></div>; }

export default function OpportunityDetailView({data, application, applicationMode = false, busy = false, onBack, onApply, onSave, onWithdraw}) {
  const [tab,setTab] = useState('description');
  const [applyConfirm,setApplyConfirm] = useState(false);
  const [fileBusy,setFileBusy] = useState(false);
  async function confirmApply(){if(await onApply?.())setApplyConfirm(false)}
  const eligibility = data.eligibility_criteria || {};
  const workflow = data.hiring_workflow || [];
  const job = data.job_profile || data.profile || {};
  const criteria = data.eligibility_details || data.eligibility || {};
  const mandatory = list(data.mandatory_skills, criteria.mandatory_skills, data.required_skills, data.skills);
  const preferred = list(data.preferred_skills, criteria.preferred_skills);
  const required = list(data.portfolio_requirements, criteria.portfolio_requirements);
  const languages = list(data.language_proficiency, criteria.language_proficiency, data.languages);
  const softSkills = list(data.soft_skills, criteria.soft_skills);
  const experience = show(data.experience_level || criteria.experience_level, '0–2 Years');
  const employment = show(data.employment_type || data.job_type, 'Full-time');
  const location = show(data.location || data.work_location, 'As specified in offer');
  const role = data.role || data.title || 'Opportunity';
  const company = data.company || data.organization?.name || 'Employer';
  const skills = list(data.required_skills, data.skills, job.required_skills);
  const details = data.description || data.purpose || job.description || '';
  const attachedFile = data.job_description_file || data.job_description || data.attachment || data.document || {};
  const attachedUrl = data.job_description_url || data.document_url || data.attachment_url || attachedFile.url || attachedFile.download_url;
  const attachedName = data.job_description_file_name || data.document_name || data.attachment_name || attachedFile.file_name || attachedFile.name;
  const hasAttachedFile = Boolean(attachedUrl || data.job_description_available);
  async function openAttachedFile(){
    const popup = window.open('', '_blank');
    setFileBusy(true);
    try {
      const { data: response } = await api.get(`/candidate/opportunities/${data.id}/job-description`);
      if (popup) popup.location.href = response.data.url;
      else window.location.assign(response.data.url);
    } catch (error) {
      popup?.close();
      window.alert(error.response?.data?.error?.message || 'Could not open the job description file.');
    } finally { setFileBusy(false); }
  }
  const overview = [
    ['Category',data.category || data.job_category || job.category || 'Not specified'],
    ['Job Functions',data.job_functions || data.job_function || job.job_functions || 'Not specified'],
    ['Job Profile CTC',packageLabel(data)],
    ['Other Info',data.other_details || data.additional_information || ''],
  ];
  const school = list(eligibility.courses, eligibility.specializations);
  const batches = list(eligibility.batches);
  const cutoff = [eligibility.min_cgpa != null ? `Min ${eligibility.min_cgpa} CGPA` : '', eligibility.min_class_10_percentage != null ? `10th ${eligibility.min_class_10_percentage}%` : '', eligibility.min_class_12_percentage != null ? `12th ${eligibility.min_class_12_percentage}%` : '', eligibility.min_graduation_percentage != null ? `Graduation ${eligibility.min_graduation_percentage}%` : ''].filter(Boolean).join(' · ');
  const backlog = [eligibility.max_active_backlogs != null ? `${eligibility.max_active_backlogs} active` : '',eligibility.max_historical_backlogs != null ? `${eligibility.max_historical_backlogs} historical` : ''].filter(Boolean).join(' / ');
  return <div className="ksp-opportunity-detail-page">
    <button className="ksp-opportunity-detail-back" onClick={onBack}><ArrowLeft size={14}/> Back to {applicationMode?'Applications':'Opportunities'}</button>
    <article className="ksp-opportunity-detail-panel">
      <header className="ksp-opportunity-detail-header">
        <span className="ksp-opportunity-company-icon"><Building2 size={17}/></span>
        <div className="ksp-opportunity-detail-identity"><h1>{role}</h1><div className="ksp-opportunity-detail-meta"><span className="ksp-type-chip">{show(data.job_type,'Full-time').replaceAll('_',' ')}</span><strong>{company}</strong><span><MapPin size={12}/>{location}</span></div></div>
        <button className={`ksp-button ksp-secondary ksp-opportunity-bookmark ${data.saved?"ksp-saved":''}`} onClick={onSave} disabled={busy} title={data.saved?'Remove saved opportunity':'Save opportunity'} aria-label={data.saved?'Remove saved opportunity':'Save opportunity'}><Bookmark size={19.05} strokeWidth={1.8} fill={data.saved?'currentColor':'none'}/></button>
        {applicationMode ? <button className="ksp-button ksp-primary ksp-opportunity-apply" disabled><Check size={14}/> Applied</button> : <button className="ksp-button ksp-primary ksp-opportunity-apply" onClick={()=>setApplyConfirm(true)} disabled={busy||!data.can_apply}>{data.applied?'Applied':data.application_withdrawn?'Withdrawn':busy?'Applying…':'Apply Now'}{!data.applied&&!data.application_withdrawn&&<ArrowRight size={14}/>}</button>}
      </header>
      <nav className="ksp-opportunity-detail-tabs" aria-label="Opportunity details tabs">{[['description','Job Description'],['workflow','Hiring Workflow'],['eligibility','Eligibility Criteria']].map(([key,label])=><button key={key} className={tab===key?"ksp-active":''} onClick={()=>setTab(key)}>{label}</button>)}</nav>
      <div className="ksp-opportunity-detail-content">
        {tab==='description'&&<>
          <Section title="Opening Overview"><div className="ksp-opportunity-overview-list">{overview.map(([label,value])=><Row key={label} label={label} value={value}/>)}</div></Section>
          <Section title="Job Description"><div className="ksp-opportunity-rich-text"><strong>Role : {role}</strong>{details&&<p>{details}</p>}{skills.length>0&&<><strong>Required Skills and Software Proficiency</strong><p>{skills.join(', ')}</p></>}</div></Section>
          <Section title="Required Skills">{skills.length?<div className="ksp-opportunity-requirement-tags">{skills.map(skill=><span key={skill}>{skill}</span>)}</div>:<p className="ksp-opportunity-rich-text">No specific skills listed for this role.</p>}</Section>
          <Section title="Additional Information"><p className="ksp-opportunity-rich-text">{show(data.other_details||data.additional_information,'No additional information added for this job profile')}</p></Section>
          <Section title="Attached Document">{hasAttachedFile?<button className="ksp-opportunity-document-link" type="button" onClick={openAttachedFile} disabled={fileBusy}>{fileBusy?'Opening file…':attachedName || 'View attached document'} <ArrowRight size={13}/></button>:<p className="ksp-opportunity-rich-text">No attached document for this job profile</p>}</Section>
        </>}
        {tab==='workflow'&&<div className="ksp-opportunity-workflow-panel">{workflow.length?<ol className="ksp-opportunity-timeline">{workflow.map((step,index)=>{const failed=step.result_status==='failed';const state=failed?'failed':step.status||'upcoming';const roundType=step.round_type?step.round_type.replaceAll('_',' '):'';const when=step.scheduled_at?`${dateLabel(step.scheduled_at,{day:'numeric',month:'short'})}${timeLabel(step.scheduled_at)?` · ${timeLabel(step.scheduled_at)}`:''}`:step.detail?`Submitted on ${dateLabel(step.detail,{day:'numeric',month:'short',year:'numeric'})}`:'';return <li className={`ksp-opportunity-timeline-step ksp-${state}`} key={step.id||index}><span className="ksp-opportunity-timeline-marker">{failed?<X size={14}/>:state==='completed'?<Check size={14}/>:index+1}</span><div><strong>{step.name||`Stage ${index+1}`}</strong><span className="ksp-opportunity-step-status">{failed?'Failed':statusLabel(state)}{roundType?` · ${roundType}`:''}</span>{when&&<small>{when}</small>}{step.venue&&<small>Venue: {step.venue}</small>}</div></li>})}</ol>:<p className="ksp-opportunity-workflow-note"><Clock3 size={14}/> Hiring workflow has not been published yet.</p>}{applicationMode&&data.can_withdraw&&onWithdraw&&<div className="ksp-application-detail-actions"><button className="ksp-button ksp-secondary" disabled={busy} onClick={onWithdraw}>Withdraw application</button></div>}</div>}
        {tab==='eligibility'&&<>
          <Section title="Academic & Educational Qualification"><div className="ksp-opportunity-fact-grid"><Fact label="Degree Required" value={school.length?school.join(', '):show(criteria.degree_required,'Graduation / Diploma')}/><Fact label="Graduation Batch" value={batches.length?batches.join(', '):'All eligible batches'}/><Fact label="Minimum Academic Cutoff" value={cutoff||show(criteria.academic_cutoff,'As per institution eligibility')}/></div>{backlog&&<p className="ksp-opportunity-eligibility-note">Maximum backlogs: {backlog}</p>}</Section>
          <Section title="Experience & Work Arrangements"><div className="ksp-opportunity-fact-grid"><Fact label="Experience Level" value={experience}/><Fact label="Employment & Location" value={`${employment} · ${location}`}/><Fact label="Notice Period / Joining" value={show(data.notice_period||criteria.notice_period,'Immediate to 30 Days')}/></div></Section>
          <Section title="Technical & Skill Prerequisites"><div className="ksp-opportunity-skill-list">{(mandatory.length?mandatory:skills).map(skill=><div className="ksp-opportunity-skill-row ksp-mandatory" key={`m-${skill}`}><span><strong>{skill}</strong><small>Required proficiency for the role</small></span><b>MANDATORY</b></div>)}{preferred.map(skill=><div className="ksp-opportunity-skill-row ksp-preferred" key={`p-${skill}`}><span><strong>{skill}</strong><small>Additional helpful experience</small></span><b>PREFERRED</b></div>)}{required.map(skill=><div className="ksp-opportunity-skill-row ksp-required" key={`r-${skill}`}><span><strong>{skill}</strong><small>Portfolio / showreel requirement</small></span><b>REQUIRED</b></div>)}{!mandatory.length&&!preferred.length&&!required.length&&<p className="ksp-opportunity-rich-text">No specific technical prerequisites provided.</p>}</div></Section>
          <Section title="Language & Soft Skills"><small className="ksp-opportunity-sub-label">LANGUAGE PROFICIENCY</small><p className="ksp-opportunity-rich-text">{languages.length?languages.join(' · '):'Not specified'}</p>{softSkills.length>0&&<><small className="ksp-opportunity-sub-label">SOFT SKILLS</small><p className="ksp-opportunity-rich-text">{softSkills.join(' · ')}</p></>}</Section>
        </>}
      </div>
    </article>
    {applyConfirm&&<div className="ksp-opportunity-confirm-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)setApplyConfirm(false)}}><section className="ksp-opportunity-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="ksp-opportunity-confirm-title"><button className="ksp-opportunity-confirm-close" onClick={()=>setApplyConfirm(false)} disabled={busy} aria-label="Close">×</button><span className="ksp-opportunity-confirm-icon"><Check size={17}/></span><h2 id="ksp-opportunity-confirm-title">Confirm application</h2><p>Apply for <strong>{role}</strong> at <strong>{company}</strong>? Your application will be sent to the placement team.</p><div className="ksp-opportunity-confirm-actions"><button className="ksp-button ksp-secondary" onClick={()=>setApplyConfirm(false)} disabled={busy}>Cancel</button><button className="ksp-button ksp-primary" onClick={confirmApply} disabled={busy}>{busy?'Submitting…':'Confirm Application'}</button></div></section></div>}
  </div>;
}
