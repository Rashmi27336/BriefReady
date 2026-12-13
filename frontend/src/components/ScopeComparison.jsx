import { ArrowDownUp, GitCompareArrows, LoaderCircle, PlusCircle, MinusCircle, CheckCircle2 } from 'lucide-react';

export default function ScopeComparison({ originalText, updatedText, setUpdatedText, result, onCompare, loading }) {
  const comparison = result?.comparison;
  const scope = result?.scope;
  return (
    <div className="scope-page">
      <div className="section-intro"><span className="eyebrow">CHANGE INTELLIGENCE</span><h2>See what changed in the request.</h2><p>Compare the original client message with an update. New wording is flagged for human review, never auto-approved as project scope.</p></div>
      <div className="compare-input-grid">
        <label className="compare-input-card"><span><span className="compare-dot old" /> ORIGINAL MESSAGE</span><textarea value={originalText} rows={8} readOnly aria-label="Original client request (read only)" /></label>
        <label className="compare-input-card"><span><span className="compare-dot new" /> UPDATED MESSAGE</span><textarea value={updatedText} onChange={(event) => setUpdatedText(event.target.value)} rows={8} placeholder="Paste the updated client message..." /></label>
      </div>
      <button className="button button-primary compare-button" onClick={onCompare} disabled={loading || !originalText.trim() || !updatedText.trim()}>{loading ? <LoaderCircle className="spin" size={16} /> : <GitCompareArrows size={16} />} Compare messages <ArrowDownUp size={15} /></button>
      {comparison && <div className="comparison-results page-enter">
        <div className="comparison-metrics"><div><strong>{comparison.added?.length || 0}</strong><span>New statements</span></div><div><strong>{comparison.removed?.length || 0}</strong><span>Removed / changed</span></div><div><strong>{comparison.similarity_percent ?? 0}%</strong><span>Text similarity</span></div></div>
        <div className="comparison-grid">
          <div className="change-column added"><div className="change-heading"><PlusCircle size={17} /><h3>New in updated message</h3></div>{comparison.added?.length ? comparison.added.map((item, i) => <p className="change-item" key={i}>{item}</p>) : <div className="no-change"><CheckCircle2 size={16} /> No new sentences detected.</div>}</div>
          <div className="change-column removed"><div className="change-heading"><MinusCircle size={17} /><h3>Removed or reworded</h3></div>{comparison.removed?.length ? comparison.removed.map((item, i) => <p className="change-item" key={i}>{item}</p>) : <div className="no-change"><CheckCircle2 size={16} /> No removed sentences detected.</div>}</div>
        </div>
        <div className="scope-review-banner"><div><strong>{scope?.message || 'Comparison complete.'}</strong><span>{scope?.review_status === 'pending_human_review' ? 'Review the additions with the client before updating the agreement.' : 'No sentence-level changes were found.'}</span></div><span className="review-pill">HUMAN REVIEW REQUIRED</span></div>
        <p className="disclaimer-line">{comparison.warning}</p>
      </div>}
    </div>
  );
}
