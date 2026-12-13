import { AlertCircle, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

const severityIcon = { high: AlertCircle, medium: AlertTriangle, low: CheckCircle2 };

export default function RiskAnalysis({ report }) {
  const risks = report?.risks || [];
  const overall = report?.overall || 'low';
  const Icon = severityIcon[overall] || ShieldAlert;
  return (
    <section className="risk-section">
      <div className={`risk-summary risk-${overall}`}>
        <div className="risk-summary-icon"><Icon size={23} /></div>
        <div className="risk-summary-copy"><span className="eyebrow">PROJECT RISK INDEX · {overall.toUpperCase()}</span><h3>{report?.score ?? 0}<small> / 100 risk points</small></h3><p>{report?.summary || 'Run an analysis to see project risks.'}</p></div>
        <div className="risk-meter"><div style={{ width: `${Math.max(0, Math.min(100, report?.score || 0))}%` }} /></div>
      </div>
      <div className="risk-card-grid">{risks.map((risk, index) => <article className={`risk-card severity-${risk.severity}`} key={`${risk.title}-${index}`}>
        <div className="risk-card-top"><span className={`severity-pill ${risk.severity}`}>{risk.severity} risk</span><span className="risk-index">RISK {String(index + 1).padStart(2, '0')}</span></div>
        <h3>{risk.title}</h3><p>{risk.description}</p>
        {risk.evidence && <blockquote>“{risk.evidence}”</blockquote>}
        <div className="risk-recommendation"><strong>Recommended action</strong><span>{risk.recommendation}</span></div>
      </article>)}</div>
      <p className="disclaimer-line"><ShieldAlert size={14} /> Rule-based planning signals only. Review risks with the client and your project team.</p>
    </section>
  );
}
