import { Activity, ArrowRight, FileText, FolderKanban, Plus, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';

export default function AnimatedDashboard({ projects = [], onNewAnalysis, onOpenProject, engine = 'checking' }) {
  const total = projects.length;
  const savedRequirements = projects.reduce((sum, item) => sum + (item.analysis?.requirements?.length || 0), 0);
  const recent = projects.slice(0, 4);
  const stats = [
    { label: 'Saved projects', value: total, icon: FolderKanban, note: 'Your project library' },
    { label: 'Reviewed requirements', value: savedRequirements, icon: FileText, note: 'Across saved briefs' },
    { label: 'Analysis engine', value: engine === 'gemini' ? 'AI' : engine === 'demo' ? 'Demo' : '—', icon: Activity, note: engine === 'gemini' ? 'Gemini connected' : 'Rule-based fallback' },
  ];

  return (
    <div className="dashboard-page page-enter">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> REQUIREMENT INTELLIGENCE PLATFORM</div>
          <h1>Make every project<br /><span>start with clarity.</span></h1>
          <p>Turn informal client messages into evidence-linked requirements, clear questions and actionable project briefs.</p>
          <div className="welcome-actions">
            <button className="button button-primary" onClick={onNewAnalysis}><Sparkles size={16} /> Analyse a request <ArrowRight size={15} /></button>
            <div className="engine-indicator"><span className={`status-orb ${engine}`} />{engine === 'gemini' ? 'AI engine connected' : engine === 'demo' ? 'Demo analysis mode' : 'Checking engine'}</div>
          </div>
        </div>
        <div className="welcome-orbit" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
          <div className="orbit-core"><ShieldCheck size={34} /><span>BR</span></div>
          <span className="orbit-node node-a"><FileText size={15} /></span>
          <span className="orbit-node node-b"><Sparkles size={15} /></span>
          <span className="orbit-node node-c"><TrendingUp size={15} /></span>
        </div>
      </section>

      <section className="stats-grid">
        {stats.map(({ label, value, icon: Icon, note }, index) => (
          <article className="stat-card" style={{ '--card-delay': `${index * 90}ms` }} key={label}>
            <div className="stat-card-top"><span>{label}</span><span className="stat-icon"><Icon size={17} /></span></div>
            <strong className="stat-value">{value}</strong><small>{note}</small>
          </article>
        ))}
      </section>

      <section className="dashboard-lower-grid">
        <div className="panel feature-panel">
          <div className="panel-heading"><div><span className="eyebrow">WORKFLOW</span><h2>From message to a reliable brief</h2></div><span className="live-chip"><span /> LIVE WORKFLOW</span></div>
          <div className="workflow-steps">
            {[
              ['01', 'Paste client message', 'Keep the original wording as the source of truth.'],
              ['02', 'Analyse requirements', 'Separate confirmed facts, unclear details and gaps.'],
              ['03', 'Review project risks', 'Surface uncertainty before it becomes rework.'],
              ['04', 'Share a clear brief', 'Prepare questions and an editable project summary.'],
            ].map(([number, title, text], index) => <div className="workflow-step" key={number}>
              <span className="workflow-number">{number}</span><div><strong>{title}</strong><p>{text}</p></div>{index < 3 && <span className="workflow-connector" />}
            </div>)}
          </div>
        </div>
        <div className="panel quick-panel">
          <div className="panel-heading"><div><span className="eyebrow">QUICK START</span><h2>Start something new</h2></div><span className="quick-spark"><Sparkles size={18} /></span></div>
          <p>Review any website, mobile app, e-commerce or custom project request.</p>
          <button className="button button-primary full-button" onClick={onNewAnalysis}><Plus size={16} /> Create project analysis <ArrowRight size={15} /></button>
          <div className="quick-footnote"><ShieldCheck size={14} /> Evidence-linked. Human reviewed. No assumed commitments.</div>
        </div>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h2>Recently saved projects</h2></div><span className="subtle-count">{total} total</span></div>
        {recent.length ? <div className="recent-projects">{recent.map((project) => <button className="recent-project" key={project.id} onClick={() => onOpenProject(project.id)}>
          <span className="recent-project-icon"><FileText size={17} /></span><span className="recent-project-text"><strong>{project.title}</strong><small>{project.preview || 'Saved project brief'}</small></span><ArrowRight size={16} />
        </button>)}</div> : <div className="empty-inline"><FolderKanban size={22} /><div><strong>Your project library is ready.</strong><span>Save your first analysis and it will appear here.</span></div></div>}
      </section>
    </div>
  );
}
