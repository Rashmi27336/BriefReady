export default function ReadinessScore({ score = 0, factors = [], level = '' }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;
  const tone = safeScore >= 80 ? 'good' : safeScore >= 55 ? 'moderate' : 'low';

  return (
    <section className="panel readiness-panel">
      <div className="panel-heading"><div><span className="eyebrow">PROJECT READINESS</span><h2>Clarity score</h2></div><span className={`score-tag ${tone}`}>{level || (tone === 'good' ? 'Review-ready' : tone === 'moderate' ? 'Needs review' : 'Needs work')}</span></div>
      <div className="readiness-main">
        <div className={`score-ring ${tone}`}>
          <svg viewBox="0 0 132 132" role="img" aria-label={`Readiness score ${safeScore} out of 100`}>
            <circle className="score-track" cx="66" cy="66" r={radius} />
            <circle className="score-progress" cx="66" cy="66" r={radius} strokeDasharray={circumference} strokeDashoffset={offset} />
          </svg>
          <div className="score-center"><strong>{safeScore}</strong><span>/ 100</span></div>
        </div>
        <div className="readiness-copy"><strong>{tone === 'good' ? 'A strong starting point' : tone === 'moderate' ? 'A few decisions remain' : 'Clarify before committing'}</strong><p>This heuristic score reflects the information found in the client message. It is a review aid, not an approval or guarantee.</p></div>
      </div>
      <div className="factor-list">{factors.map((factor, index) => <div className="factor-row" key={`${factor.label}-${index}`}>
        <span className={`factor-state ${factor.status}`} />
        <div><strong>{factor.label}</strong><small>{factor.detail}</small></div>
      </div>)}</div>
    </section>
  );
}
