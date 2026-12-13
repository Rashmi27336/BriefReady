import { CalendarClock, GitBranch, History, Rocket } from 'lucide-react';

function prettyDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not available' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function ProjectTimeline({ project, versions = [] }) {
  const items = [
    { label: 'Project created', date: project?.created_at, Icon: Rocket },
    { label: 'Last updated', date: project?.updated_at, Icon: CalendarClock },
    { label: 'Saved versions', date: null, Icon: GitBranch, detail: `${project?.versions_count ?? versions.length ?? 0} version(s) recorded` },
  ];
  return <section className="panel timeline-panel"><div className="panel-heading"><div><span className="eyebrow">PROJECT ACTIVITY</span><h2>Project timeline</h2></div><History size={18} className="panel-heading-icon" /></div><div className="timeline-list">{items.map(({ label, date, Icon, detail }, index) => <div className="timeline-item" key={label}><span className="timeline-icon"><Icon size={15} /></span><div><strong>{label}</strong><small>{detail || prettyDate(date)}</small></div>{index < items.length - 1 && <span className="timeline-line" />}</div>)}</div>{versions.length > 0 && <div className="version-list"><strong>Recent versions</strong>{versions.slice(0, 4).map((version) => <div key={version.id}><span>v{version.version_number}</span><small>{prettyDate(version.created_at)}</small></div>)}</div>}</section>;
}
