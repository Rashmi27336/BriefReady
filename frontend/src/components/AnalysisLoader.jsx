import { useEffect, useState } from 'react';
import { BrainCircuit, CheckCircle2, CircleDot, ScanSearch, ShieldCheck } from 'lucide-react';

const stages = [
  { label: 'Reading the client message', detail: 'Keeping the original request as the evidence source.', Icon: ScanSearch },
  { label: 'Extracting requirements', detail: 'Separating confirmed facts from unclear wording.', Icon: BrainCircuit },
  { label: 'Checking missing decisions', detail: 'Looking for information that still needs client input.', Icon: CircleDot },
  { label: 'Preparing project insights', detail: 'Calculating readiness and reviewing potential risks.', Icon: ShieldCheck },
];

export default function AnalysisLoader() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive((value) => Math.min(value + 1, stages.length - 1)), 1100);
    return () => window.clearInterval(timer);
  }, []);
  return <div className="analysis-loader page-enter"><div className="loader-orb"><div className="loader-orb-inner"><BrainCircuit size={31} /></div><span className="loader-orbit-dot" /></div><span className="eyebrow">BRIEFREADY INTELLIGENCE</span><h2>Turning a message into clarity.</h2><p>Analysing the request and preparing evidence-linked insights.</p><div className="loader-stage-list">{stages.map(({ label, detail, Icon }, index) => <div className={`loader-stage ${index < active ? 'complete' : index === active ? 'active' : ''}`} key={label}><span className="loader-stage-icon">{index < active ? <CheckCircle2 size={16} /> : <Icon size={16} />}</span><div><strong>{label}</strong><small>{detail}</small></div><span className="loader-stage-state">{index < active ? 'Done' : index === active ? 'Working' : 'Waiting'}</span></div>)}</div><div className="loader-progress"><span style={{ width: `${((active + 1) / stages.length) * 100}%` }} /></div></div>;
}
