import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertCircle, ArrowRight, Bell, BookOpenCheck, Check, CheckCircle2,
  ChevronRight, ClipboardCopy, Clock3, Copy, Download, FileCheck2, FilePenLine,
  FileText, FolderOpen, Gauge, History, House, Lightbulb, ListChecks, LoaderCircle,
  LogOut, Menu, MessageSquareText, Moon, Plus, Save, Search, Send, Settings2,
  ShieldCheck, Sparkles, Sun, Trash2, WandSparkles, X, Zap,
} from 'lucide-react';

import AnimatedDashboard from './components/AnimatedDashboard.jsx';
import ReadinessScore from './components/ReadinessScore.jsx';
import RiskAnalysis from './components/RiskAnalysis.jsx';
import ScopeComparison from './components/ScopeComparison.jsx';
import RequirementCard from './components/RequirementCard.jsx';
import AnalysisLoader from './components/AnalysisLoader.jsx';
import ProjectTimeline from './components/ProjectTimeline.jsx';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const SAMPLE_REQUEST = 'Create a modern website for our bakery with online ordering and a contact form. The client will provide product photos. We need it ASAP. The site should be simple and professional.';
const EMPTY_BRIEF = {
  project_title: 'Untitled project', objective: 'To be confirmed with the client.',
  confirmed_deliverables: [], confirmed_constraints: [], responsibilities: [],
  unresolved_items: [], scope_exclusions: [],
};

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.detail || body.message || `Request failed (${response.status})`);
  return body;
}

const formatDate = (value) => {
  if (!value) return 'Just now';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Just now' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

function App() {
  const [view, setView] = useState('dashboard');
  const [tab, setTab] = useState('summary');
  const [engine, setEngine] = useState('checking');
  const [model, setModel] = useState('');
  const [projects, setProjects] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [projectText, setProjectText] = useState('');
  const [originalRequest, setOriginalRequest] = useState('');
  const [projectTitle, setProjectTitle] = useState('Untitled project');
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeProject, setActiveProject] = useState(null);
  const [versions, setVersions] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('website');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);
  const [messageTone, setMessageTone] = useState('polite');
  const [clientMessage, setClientMessage] = useState('');
  const [comparisonText, setComparisonText] = useState('');
  const [comparisonResult, setComparisonResult] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [darkMode, setDarkMode] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refreshProjects = useCallback(async () => {
    try {
      const data = await api('/api/projects');
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    api('/api/health').then((data) => {
      setEngine(data.ai_mode || 'demo');
      setModel(data.model || '');
    }).catch(() => setEngine('offline'));
    api('/api/templates').then((data) => setTemplates(data.templates || [])).catch(() => setTemplates([]));
    refreshProjects();
  }, [refreshProjects]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const counts = useMemo(() => {
    const requirements = analysis?.requirements || [];
    return {
      confirmed: requirements.filter((item) => item.status === 'confirmed').length,
      unclear: requirements.filter((item) => item.status === 'unclear').length,
      missing: (analysis?.missing_decisions || []).length + requirements.filter((item) => item.status === 'missing').length,
      questions: analysis?.client_questions?.length || 0,
    };
  }, [analysis]);

  const readiness = useMemo(() => {
    const requirements = analysis?.requirements || [];
    const missingDecisions = analysis?.missing_decisions || [];
    const vagueTerms = analysis?.vague_terms || [];
    const confirmed = requirements.filter((item) => item.status === 'confirmed').length;
    const unclear = requirements.filter((item) => item.status === 'unclear').length;
    const missing = missingDecisions.length + requirements.filter((item) => item.status === 'missing').length;
    let score = 100 - Math.min(45, missing * 8) - Math.min(30, unclear * 6) - Math.min(15, vagueTerms.length * 2);
    if (analysis && requirements.length === 0) score = 20;
    else if (analysis && confirmed === 0) score = Math.min(score, 45);
    score = Math.max(0, Math.min(100, Math.round(score)));
    const factors = [
      { label: 'Explicit requirements', status: confirmed ? 'good' : 'attention', detail: `${confirmed} requirement(s) are marked confirmed from the message.`, impact: confirmed },
      { label: 'Unclear requirements', status: unclear === 0 ? 'good' : 'attention', detail: unclear === 0 ? 'No unclear requirements detected.' : `${unclear} requirement(s) need a clearer definition.`, impact: unclear },
      { label: 'Missing decisions', status: missing === 0 ? 'good' : missing >= 3 ? 'blocked' : 'attention', detail: missing === 0 ? 'No missing decisions detected.' : `${missing} decision(s) should be confirmed.`, impact: missing },
      { label: 'Vague language', status: vagueTerms.length === 0 ? 'good' : 'attention', detail: vagueTerms.length === 0 ? 'No flagged vague terms.' : `${vagueTerms.length} vague term(s) need a measurable definition.`, impact: vagueTerms.length },
    ];
    const level = score >= 80 ? 'Ready for review' : score >= 55 ? 'Needs clarification' : 'Not ready to estimate';
    return { score, factors, level };
  }, [analysis]);
  const readinessScore = readiness.score;
  const readinessLevel = readiness.level;
  const riskReport = analysis?.risk_analysis || { score: 0, overall: 'low', summary: 'Run an analysis to see project risks.', risks: [] };
  const brief = analysis?.brief || EMPTY_BRIEF;

  const navigate = (next) => {
    setView(next);
    setMobileNav(false);
    setError('');
  };

  const startNewAnalysis = () => {
    setAnalysis(null);
    setProjectText('');
    setOriginalRequest('');
    setProjectTitle('Untitled project');
    setActiveProjectId(null);
    setActiveProject(null);
    setVersions([]);
    setClientMessage('');
    setComparisonResult(null);
    setComparisonText('');
    navigate('analyze');
  };

  const handleAnalyze = async (event) => {
    event?.preventDefault();
    const text = projectText.trim();
    if (text.length < 8) {
      setError('Paste a little more detail so the request can be analysed.');
      return;
    }
    setError('');
    setNotice('');
    setLoading(true);
    setOriginalRequest(text);
    setActiveProjectId(null);
    try {
      const data = await api('/api/analyze', { method: 'POST', body: JSON.stringify({ project_text: text, project_type: selectedTemplate }) });
      setAnalysis(data.analysis);
      setProjectTitle(data.analysis.project_title || 'Project brief');
      setEngine(data.engine || engine);
      setComparisonText(text);
      setTab('summary');
      setView('workspace');
      setNotice(data.engine === 'gemini' ? 'AI analysis completed.' : 'Rule-based demo analysis completed.');
    } catch (err) {
      setError(err.message || 'Could not analyse this request. Check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!analysis) return;
    setSaving(true);
    setError('');
    try {
      const title = (analysis.brief?.project_title || projectTitle || analysis.project_title || 'Untitled project').trim();
      const analysisForSave = { ...analysis, readiness_score: readiness.score, readiness_factors: readiness.factors };
      const payload = { title, original_request: originalRequest, analysis: analysisForSave };
      let result;
      if (activeProjectId) {
        result = await api(`/api/projects/${activeProjectId}`, { method: 'PUT', body: JSON.stringify({ title, analysis: analysisForSave }) });
      } else {
        result = await api('/api/projects', { method: 'POST', body: JSON.stringify(payload) });
      }
      setActiveProjectId(result.project.id);
      setActiveProject(result.project);
      const versionData = await api(`/api/projects/${result.project.id}/versions`).catch(() => ({ versions: [] }));
      setVersions(versionData.versions || []);
      await refreshProjects();
      setNotice('Project and version history saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openProject = async (id) => {
    setError('');
    try {
      const data = await api(`/api/projects/${id}`);
      const item = data.project;
      setAnalysis(item.analysis);
      setOriginalRequest(item.original_request || '');
      setProjectText(item.original_request || '');
      setComparisonText(item.original_request || '');
      setProjectTitle(item.title);
      setActiveProjectId(item.id);
      setActiveProject(item);
      setClientMessage('');
      const versionData = await api(`/api/projects/${id}/versions`).catch(() => ({ versions: [] }));
      setVersions(versionData.versions || []);
      setTab('summary');
      setView('workspace');
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteProject = async (id) => {
    if (!window.confirm('Delete this saved project and its version history? This cannot be undone.')) return;
    try {
      await api(`/api/projects/${id}`, { method: 'DELETE' });
      setProjects((old) => old.filter((item) => item.id !== id));
      if (activeProjectId === id) {
        setAnalysis(null);
        setActiveProjectId(null);
        setActiveProject(null);
        setView('dashboard');
      }
      setNotice('Project deleted.');
    } catch (err) {
      setError(err.message);
    }
  };

  const updateRequirement = (id, field, value) => {
    setAnalysis((current) => ({
      ...current,
      requirements: current.requirements.map((item) => {
        if (item.id !== id) return item;
        if (field === 'text' && value !== item.text) {
          return { ...item, text: value, evidence: '', status: 'unclear', reason: 'Edited by the reviewer. This revised wording is not automatically verified against the client message.' };
        }
        return { ...item, [field]: value };
      }),
    }));
  };

  const addRequirement = () => setAnalysis((current) => ({
    ...current,
    requirements: [...(current.requirements || []), {
      id: `U${Date.now()}`, category: 'Reviewer-added', text: 'New item — edit and confirm with the client',
      status: 'unclear', evidence: '', reason: 'Added during human review; it is not verified against the original message.', priority: 'important',
    }],
  }));

  const removeRequirement = (id) => setAnalysis((current) => ({ ...current, requirements: current.requirements.filter((item) => item.id !== id) }));
  const updateBrief = (field, value) => setAnalysis((current) => ({ ...current, brief: { ...(current.brief || EMPTY_BRIEF), [field]: value } }));

  const copyText = async (text, label = 'Copied to clipboard') => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(label);
    } catch {
      setError('Clipboard access was blocked. Select the text and copy it manually.');
    }
  };

  const makeClientMessage = async () => {
    if (!analysis) return;
    setMessageLoading(true);
    try {
      const data = await api('/api/analysis/message', { method: 'POST', body: JSON.stringify({ analysis, tone: messageTone }) });
      setClientMessage(data.message || '');
      setNotice('Client clarification message generated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setMessageLoading(false);
    }
  };

  const compareMessages = async () => {
    if (!originalRequest.trim() || !comparisonText.trim()) {
      setError('Both original and updated messages are required.');
      return;
    }
    setComparing(true);
    setError('');
    try {
      const payload = { original_text: originalRequest, updated_text: comparisonText };
      const [comparisonData, scopeData] = await Promise.all([
        api('/api/analysis/compare', { method: 'POST', body: JSON.stringify(payload) }),
        api('/api/analysis/scope', { method: 'POST', body: JSON.stringify(payload) }),
      ]);
      setComparisonResult({ comparison: comparisonData.comparison, scope: scopeData.scope });
    } catch (err) {
      setError(err.message);
    } finally {
      setComparing(false);
    }
  };

  const exportBrief = () => {
    if (!analysis) return;
    const currentBrief = analysis.brief || EMPTY_BRIEF;
    const lines = [
      `BRIEFREADY — PROJECT BRIEF`, `Project: ${currentBrief.project_title || projectTitle}`,
      '', 'PROJECT OBJECTIVE', currentBrief.objective || 'To be confirmed.',
      '', 'CONFIRMED DELIVERABLES', ...(currentBrief.confirmed_deliverables || []).map((value) => `- ${value}`),
      '', 'CONFIRMED CONSTRAINTS', ...(currentBrief.confirmed_constraints || []).map((value) => `- ${value}`),
      '', 'RESPONSIBILITIES', ...(currentBrief.responsibilities || []).map((value) => `- ${value}`),
      '', 'UNRESOLVED ITEMS — TO BE CONFIRMED', ...(currentBrief.unresolved_items || []).map((value) => `- ${value}`),
      '', 'SCOPE EXCLUSIONS', ...(currentBrief.scope_exclusions || []).map((value) => `- ${value}`),
      '', 'REQUIREMENTS', ...(analysis.requirements || []).map((item) => `- [${item.status.toUpperCase()}] ${item.text}${item.evidence ? ` | Evidence: “${item.evidence}”` : ''}`),
      '', 'CLIENT QUESTIONS', ...(analysis.client_questions || []).map((item) => `- [${item.priority}] ${item.question}`),
      '', 'READINESS SCORE', `${analysis.readiness_score ?? 0}/100`,
      '', 'ORIGINAL CLIENT REQUEST', originalRequest,
      '', 'Generated with BriefReady. Review and approve all details with the client before work begins.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${(currentBrief.project_title || 'briefready-project-brief').replace(/[^a-z0-9-_]/gi, '-').toLowerCase()}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice('Project brief exported as a text file. Use Print → Save as PDF for a formatted PDF.');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: House },
    { id: 'analyze', label: 'New analysis', icon: WandSparkles },
    { id: 'workspace', label: 'Project workspace', icon: FilePenLine, disabled: !analysis },
    { id: 'history', label: 'Project history', icon: History },
  ];

  const filteredProjects = projects.filter((item) => `${item.title} ${item.preview || ''}`.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className={`app-shell ${darkMode ? 'theme-dark' : 'theme-light'}`}>
      <div className="ambient ambient-a" /><div className="ambient ambient-b" /><div className="ambient ambient-c" />
      <div className="grid-overlay" aria-hidden="true" />
      <div className="app-frame">
        <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
          <div className="brand-lockup"><span className="brand-symbol"><Sparkles size={19} /></span><span><strong>BriefReady</strong><small>PROJECT INTELLIGENCE</small></span></div>
          <div className="sidebar-label">WORKSPACE</div>
          <nav className="side-nav">{navItems.map(({ id, label, icon: Icon, disabled }) => <button key={id} className={`nav-item ${view === id ? 'active' : ''}`} disabled={disabled} onClick={() => navigate(id)}><Icon size={17} /><span>{label}</span>{id === 'workspace' && analysis && <span className="nav-live-dot" />}</button>)}</nav>
          <div className="sidebar-divider" />
          <div className="sidebar-label">INTELLIGENCE</div>
          <div className="sidebar-feature"><span className="feature-icon"><ShieldCheck size={16} /></span><div><strong>Evidence first</strong><small>Every fact stays traceable</small></div></div>
          <div className="sidebar-feature"><span className="feature-icon violet"><Activity size={16} /></span><div><strong>Risk awareness</strong><small>Find gaps before work starts</small></div></div>
          <div className="sidebar-spacer" />
          <div className="sidebar-engine"><span className={`status-orb ${engine}`} /><div><strong>{engine === 'gemini' ? 'AI engine connected' : engine === 'demo' ? 'Demo analysis mode' : 'Engine status'}</strong><small>{model || (engine === 'demo' ? 'Local rule-based analysis' : 'Checking backend')}</small></div></div>
          <div className="sidebar-bottom"><span className="avatar-mark">BR</span><div><strong>BriefReady 2.0</strong><small>Requirement workspace</small></div><button className="icon-quiet" title="Settings information" onClick={() => setNotice('Settings and account controls can be added after authentication is implemented.')}><Settings2 size={16} /></button></div>
        </aside>

        <main className="main-area">
          <header className="topbar">
            <div className="topbar-left"><button className="mobile-menu icon-quiet" onClick={() => setMobileNav((value) => !value)} aria-label="Toggle navigation"><Menu size={19} /></button><div className="breadcrumb"><span>BriefReady</span><ChevronRight size={13} /><strong>{navItems.find((item) => item.id === view)?.label || 'Workspace'}</strong></div></div>
            <div className="topbar-actions"><span className="topbar-status"><span className={`status-orb ${engine}`} />{engine === 'gemini' ? 'AI active' : engine === 'demo' ? 'Demo mode' : 'Connecting'}</span><button className="icon-quiet theme-toggle" onClick={() => setDarkMode((value) => !value)} title="Toggle theme">{darkMode ? <Sun size={17} /> : <Moon size={17} />}</button><button className="topbar-new button button-primary" onClick={startNewAnalysis}><Plus size={15} /> New analysis</button></div>
          </header>

          {(error || notice) && <div className={`toast-banner ${error ? 'toast-error' : 'toast-success'}`} role="status">{error ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}<span>{error || notice}</span><button onClick={() => { setError(''); setNotice(''); }} aria-label="Dismiss notification"><X size={15} /></button></div>}

          <div className="content-area">
            {view === 'dashboard' && <AnimatedDashboard projects={projects} engine={engine} onNewAnalysis={startNewAnalysis} onOpenProject={openProject} />}

            {view === 'analyze' && (loading ? <AnalysisLoader /> : <div className="analyze-page page-enter">
              <div className="page-title-block"><div className="eyebrow"><span className="eyebrow-dot" /> NEW PROJECT REVIEW</div><h1>Start with the <span>client's words.</span></h1><p>Paste the request exactly as received. BriefReady will identify what is stated, what is unclear and what needs to be asked.</p></div>
              <form className="analysis-form panel" onSubmit={handleAnalyze}>
                <div className="form-topline"><div><span className="eyebrow">01 / SOURCE MESSAGE</span><h2>What did the client ask for?</h2></div><span className="secure-input"><ShieldCheck size={14} /> Processed for analysis</span></div>
                <div className="form-controls"><label className="template-select"><span>PROJECT TYPE</span><select value={selectedTemplate} onChange={(event) => setSelectedTemplate(event.target.value)}>{(templates.length ? templates : [{ id: 'website', label: 'Website' }, { id: 'mobile-app', label: 'Mobile app' }, { id: 'ecommerce', label: 'E-commerce' }, { id: 'custom', label: 'Custom project' }]).map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select></label><button type="button" className="text-button" onClick={() => setProjectText(SAMPLE_REQUEST)}><Lightbulb size={14} /> Load sample message</button></div>
                <textarea className="client-message-input" value={projectText} onChange={(event) => setProjectText(event.target.value)} placeholder="Example: We need a website for our bakery with online ordering. It should look modern and launch soon..." rows={9} maxLength={12000} />
                <div className="input-footer"><span>{projectText.length.toLocaleString()} / 12,000 characters</span><span>Do not paste passwords or sensitive personal data.</span></div>
                <div className="form-bottom"><div className="evidence-promise"><ShieldCheck size={16} /><span><strong>No invented commitments</strong><small>Unstated details remain marked as questions.</small></span></div><button type="submit" className="button button-primary analyze-submit" disabled={loading || projectText.trim().length < 8}><WandSparkles size={16} /> Analyse project request <ArrowRight size={16} /></button></div>
              </form>
              <div className="analysis-hint-grid"><div><CheckCircle2 size={16} /><span><strong>Confirmed</strong><small>Explicitly stated by the client</small></span></div><div><AlertCircle size={16} /><span><strong>Unclear</strong><small>Vague or not measurable yet</small></span></div><div><MessageSquareText size={16} /><span><strong>Missing</strong><small>Important decisions to ask about</small></span></div></div>
            </div>)}

            {view === 'workspace' && analysis && <div className="workspace-page page-enter">
              <div className="workspace-header"><div><div className="eyebrow"><span className="eyebrow-dot" /> ANALYSIS WORKSPACE</div><div className="workspace-title-row"><h1>{analysis.brief?.project_title || projectTitle}</h1><span className="project-type-pill">{(analysis.project_type || selectedTemplate || 'custom').replace('-', ' ')}</span></div><p>{analysis.executive_summary}</p></div><div className="workspace-actions"><button className="button button-secondary" onClick={exportBrief}><Download size={15} /> Export brief</button><button className="button button-primary" onClick={handleSave} disabled={saving}>{saving ? <LoaderCircle className="spin" size={15} /> : <Save size={15} />}{saving ? 'Saving' : activeProjectId ? 'Save changes' : 'Save project'}</button></div></div>
              <div className="workspace-tabbar">{[
                ['summary', 'Overview', Gauge], ['requirements', 'Requirements', ListChecks], ['risks', 'Risk analysis', ShieldCheck], ['scope', 'Scope changes', GitBranchIcon], ['questions', 'Client message', Send], ['brief', 'Project brief', FileCheck2],
              ].map(([id, label, Icon]) => <button key={id} className={`workspace-tab ${tab === id ? 'selected' : ''}`} onClick={() => setTab(id)}><Icon size={15} />{label}{id === 'requirements' && <span className="tab-count">{analysis.requirements?.length || 0}</span>}</button>)}</div>

              {tab === 'summary' && <div className="workspace-grid summary-layout">
                <div className="workspace-main-column"><ReadinessScore score={readinessScore} factors={readiness.factors} level={readinessLevel} />
                  <section className="panel summary-panel"><div className="panel-heading"><div><span className="eyebrow">ANALYSIS SNAPSHOT</span><h2>What the message tells us</h2></div><Sparkles size={18} className="panel-heading-icon" /></div><div className="summary-count-grid"><div className="summary-count confirmed"><strong>{counts.confirmed}</strong><span>Confirmed</span></div><div className="summary-count unclear"><strong>{counts.unclear}</strong><span>Unclear</span></div><div className="summary-count missing"><strong>{counts.missing}</strong><span>Missing decisions</span></div><div className="summary-count questions"><strong>{counts.questions}</strong><span>Questions</span></div></div><div className="summary-next-step"><span className="next-step-icon"><Lightbulb size={17} /></span><div><strong>Recommended next step</strong><p>{counts.missing || counts.unclear ? 'Resolve critical missing decisions and define unclear terms before estimating or promising delivery.' : 'Review the requirements and agree on acceptance criteria before work begins.'}</p></div><button className="icon-quiet" onClick={() => setTab('questions')}><ArrowRight size={16} /></button></div></section>
                  <div className="panel vague-panel"><div className="panel-heading"><div><span className="eyebrow">LANGUAGE CHECK</span><h2>Vague terms detected</h2></div><span className="subtle-count">{analysis.vague_terms?.length || 0} flagged</span></div>{analysis.vague_terms?.length ? <div className="vague-list">{analysis.vague_terms.map((item, index) => <div className="vague-row" key={`${item.term}-${index}`}><span className="vague-word">{item.term}</span><div><strong>{item.why_unclear}</strong><small>Ask: {item.clarification_hint}</small><em>Source: “{item.evidence}”</em></div></div>)}</div> : <div className="empty-inline"><CheckCircle2 size={19} /><div><strong>No vague terms were flagged.</strong><span>Still review each requirement for a measurable outcome.</span></div></div>}</div>
                </div>
                <div className="workspace-side-column"><RiskAnalysis report={riskReport} /><ProjectTimeline project={activeProject || { created_at: null, updated_at: null, versions_count: 0 }} versions={versions} /></div>
              </div>}

              {tab === 'requirements' && <section className="workspace-section"><div className="section-heading"><div><span className="eyebrow">EVIDENCE-LINKED REVIEW</span><h2>Requirements breakdown</h2><p>Edit the draft during human review. Changing requirement wording clears its source evidence.</p></div><button className="button button-secondary" onClick={addRequirement}><Plus size={15} /> Add review item</button></div><div className="requirement-list">{(analysis.requirements || []).map((item) => <RequirementCard key={item.id} item={item} onUpdate={updateRequirement} onDelete={removeRequirement} />)}</div>{(analysis.missing_decisions || []).length > 0 && <div className="panel missing-decisions-panel"><div className="panel-heading"><div><span className="eyebrow">OPEN DECISIONS</span><h2>Information not stated yet</h2></div><span className="subtle-count">{analysis.missing_decisions.length} open</span></div><div className="missing-decision-list">{analysis.missing_decisions.map((item, index) => <div className="missing-decision-row" key={`${item.decision}-${index}`}><span className={`priority-dot ${item.priority}`} /><div><strong>{item.decision}</strong><p>{item.why_it_matters}</p></div><span className={`severity-pill ${item.priority === 'critical' ? 'high' : item.priority === 'important' ? 'medium' : 'low'}`}>{item.priority}</span></div>)}</div></div>}</section>}

              {tab === 'risks' && <section className="workspace-section"><div className="section-heading"><div><span className="eyebrow">PROJECT RISK REVIEW</span><h2>What could create rework?</h2><p>These are explainable planning signals based on wording and missing information.</p></div></div><RiskAnalysis report={riskReport} /></section>}

              {tab === 'scope' && <section className="workspace-section"><ScopeComparison originalText={originalRequest} updatedText={comparisonText} setUpdatedText={setComparisonText} result={comparisonResult} onCompare={compareMessages} loading={comparing} /></section>}

              {tab === 'questions' && <section className="workspace-section"><div className="section-heading"><div><span className="eyebrow">CLIENT COMMUNICATION</span><h2>Prepare a clarification message</h2><p>Generate a polite draft from prioritised questions. Review it before sending.</p></div></div><div className="message-builder panel"><div className="message-builder-top"><div><span className="eyebrow">MESSAGE STYLE</span><h3>Choose the tone</h3></div><select value={messageTone} onChange={(event) => setMessageTone(event.target.value)}><option value="polite">Polite and professional</option><option value="friendly">Friendly</option><option value="formal">Formal</option></select></div><div className="question-preview-list">{(analysis.client_questions || []).map((item, index) => <div key={`${item.question}-${index}`} className="question-preview"><span className={`priority-dot ${item.priority}`} /><div><strong>{item.question}</strong><small>{item.why_it_matters}</small></div><span className="question-priority-label">{item.priority}</span></div>)}</div><button className="button button-primary" onClick={makeClientMessage} disabled={messageLoading}>{messageLoading ? <LoaderCircle className="spin" size={15} /> : <WandSparkles size={15} />} Generate client message</button>{clientMessage && <div className="generated-message"><div className="generated-message-head"><strong><MessageSquareText size={16} /> READY-TO-REVIEW MESSAGE</strong><button className="button button-secondary compact-button" onClick={() => copyText(clientMessage, 'Client message copied.')}><Copy size={14} /> Copy message</button></div><textarea value={clientMessage} onChange={(event) => setClientMessage(event.target.value)} rows={11} /><small>Review all details and remove anything that does not match your conversation before sending.</small></div>}</div></section>}

              {tab === 'brief' && <section className="workspace-section brief-workspace"><div className="section-heading"><div><span className="eyebrow">EDITABLE PROJECT DOCUMENT</span><h2>Project brief</h2><p>Confirmed details remain separate from unresolved items.</p></div><div className="button-row"><button className="button button-secondary" onClick={() => window.print()}><FileText size={15} /> Print / Save PDF</button><button className="button button-secondary" onClick={exportBrief}><Download size={15} /> Export text</button></div></div><div className="brief-document panel"><div className="brief-document-header"><div className="brief-doc-brand"><span className="brand-symbol small-brand"><Sparkles size={15} /></span><span><strong>BRIEFREADY</strong><small>PROJECT REQUIREMENT BRIEF</small></span></div><span className="draft-pill">DRAFT · REVIEW REQUIRED</span></div><label className="field-label">PROJECT TITLE</label><input className="brief-title-input" value={brief.project_title || ''} onChange={(event) => updateBrief('project_title', event.target.value)} /><label className="field-label">PROJECT OBJECTIVE</label><textarea className="brief-textarea" rows={3} value={brief.objective || ''} onChange={(event) => updateBrief('objective', event.target.value)} />
                <BriefListEditor label="CONFIRMED DELIVERABLES" values={brief.confirmed_deliverables || []} onChange={(value) => updateBrief('confirmed_deliverables', value)} />
                <BriefListEditor label="CONFIRMED CONSTRAINTS" values={brief.confirmed_constraints || []} onChange={(value) => updateBrief('confirmed_constraints', value)} />
                <BriefListEditor label="RESPONSIBILITIES" values={brief.responsibilities || []} onChange={(value) => updateBrief('responsibilities', value)} />
                <BriefListEditor label="UNRESOLVED ITEMS — TO BE CONFIRMED" values={brief.unresolved_items || []} onChange={(value) => updateBrief('unresolved_items', value)} />
                <BriefListEditor label="SCOPE EXCLUSIONS" values={brief.scope_exclusions || []} onChange={(value) => updateBrief('scope_exclusions', value)} />
                <div className="brief-document-footer"><ShieldCheck size={16} /> Unconfirmed items are not commitments. Review this brief with the client before work begins.</div>
              </div></section>}
            </div>}

            {view === 'history' && <div className="history-page page-enter"><div className="page-title-block"><div className="eyebrow"><span className="eyebrow-dot" /> YOUR PROJECT LIBRARY</div><h1>Project <span>history.</span></h1><p>Find previous analyses, reopen briefs and review saved versions.</p></div><div className="history-toolbar panel"><div className="history-search"><Search size={16} /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search projects or request text..." /><span>{filteredProjects.length} projects</span></div><button className="button button-primary" onClick={startNewAnalysis}><Plus size={15} /> New analysis</button></div>{filteredProjects.length ? <div className="history-project-grid">{filteredProjects.map((project) => <article className="history-project-card panel" key={project.id}><div className="history-card-top"><span className="history-project-icon"><FileText size={18} /></span><span className="version-count"><GitBranchIcon size={12} /> {project.versions_count || 0} versions</span></div><h3>{project.title}</h3><p>{project.preview || 'Saved project brief'}</p><div className="history-card-meta"><span><Clock3 size={12} /> Updated {formatDate(project.updated_at)}</span><span>{project.analysis?.requirements?.length || 0} requirements</span></div><div className="history-card-actions"><button className="button button-primary" onClick={() => openProject(project.id)}>Open project <ArrowRight size={14} /></button><button className="icon-quiet danger-quiet" onClick={() => deleteProject(project.id)} aria-label="Delete project"><Trash2 size={15} /></button></div></article>)}</div> : <div className="panel history-empty"><FolderOpen size={27} /><h3>No projects found</h3><p>{projects.length ? 'Try another search phrase.' : 'Save your first analysis to build your project history.'}</p><button className="button button-primary" onClick={startNewAnalysis}><Plus size={15} /> Create first analysis</button></div>}</div>}
          </div>
          <footer className="app-footer"><span>BRIEFREADY <b>2.0</b></span><span>Clarity before commitment.</span><span>Human review required</span></footer>
        </main>
      </div>
    </div>
  );
}

function BriefListEditor({ label, values = [], onChange }) {
  const update = (index, value) => onChange(values.map((item, i) => i === index ? value : item));
  const remove = (index) => onChange(values.filter((_, i) => i !== index));
  return <div className="brief-list-editor"><label className="field-label">{label}</label>{values.map((value, index) => <div className="brief-list-row" key={`${index}-${value.slice(0, 12)}`}><span className="brief-bullet" /><input value={value} onChange={(event) => update(index, event.target.value)} /><button className="icon-quiet danger-quiet" onClick={() => remove(index)} aria-label="Remove brief item"><X size={14} /></button></div>)}<button className="add-list-item" onClick={() => onChange([...values, 'New item — edit this text'])}><Plus size={13} /> Add item</button></div>;
}

function GitBranchIcon({ size = 15 }) {
  return <span className="git-branch-mark" style={{ width: size, height: size }}>⑂</span>;
}

export default App;
