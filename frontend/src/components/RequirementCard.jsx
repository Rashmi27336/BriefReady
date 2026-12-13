import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, CircleHelp, ShieldCheck, Trash2 } from 'lucide-react';

const statusInfo = {
  confirmed: { label: 'Confirmed', Icon: CheckCircle2 },
  unclear: { label: 'Unclear', Icon: AlertTriangle },
  missing: { label: 'Missing', Icon: CircleHelp },
};

export default function RequirementCard({ item, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(true);
  const current = statusInfo[item.status] || statusInfo.unclear;
  const Icon = current.Icon;
  return (
    <article className={`requirement-card req-${item.status}`}>
      <div className="requirement-head">
        <div className="requirement-ident"><span className="req-number">{item.id}</span><span className={`status-pill ${item.status}`}><Icon size={12} />{current.label}</span><span className="category-label">{item.category}</span></div>
        <div className="requirement-actions"><select value={item.status} onChange={(event) => onUpdate(item.id, 'status', event.target.value)} aria-label="Change requirement status"><option value="confirmed">Confirmed</option><option value="unclear">Unclear</option><option value="missing">Missing</option></select><button className="icon-action" onClick={() => setExpanded((value) => !value)} aria-label="Expand requirement">{expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button><button className="icon-action delete-action" onClick={() => onDelete(item.id)} aria-label="Delete requirement"><Trash2 size={15} /></button></div>
      </div>
      <input className="requirement-text-input" value={item.text} onChange={(event) => onUpdate(item.id, 'text', event.target.value)} aria-label="Edit requirement text" />
      {expanded && <div className="requirement-detail">
        <div className="evidence-panel"><div className="evidence-heading"><span><ShieldCheck size={13} /> SOURCE EVIDENCE</span><small>{item.evidence ? 'Evidence phrase linked' : 'No source evidence'}</small></div><p>{item.evidence ? `“${item.evidence}”` : 'This item has no source quote. Keep it as a question or confirm it with the client.'}</p></div>
        <div className="requirement-reason"><span>{item.reason || 'Review this item with the client.'}</span><select value={item.priority || 'important'} onChange={(event) => onUpdate(item.id, 'priority', event.target.value)} aria-label="Requirement priority"><option value="critical">Critical priority</option><option value="important">Important priority</option><option value="optional">Optional priority</option></select></div>
      </div>}
    </article>
  );
}
