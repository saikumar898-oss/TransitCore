import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Radio, Route, ShieldCheck, LifeBuoy } from 'lucide-react';
import { TransitCoreMapHero } from './TransitCoreMapHero';
import '../../styles/transit-atlas.css';

const scenarios = [
  { name: 'VERIFY', icon: ShieldCheck, copy: 'Compare two GPS signals and record each boarding once.' },
  { name: 'PREDICT', icon: Route, copy: 'Follow the next stop, its arrival estimate and remaining seats.' },
  { name: 'RECOVER', icon: LifeBuoy, copy: 'Screen a standby vehicle and approve its dispatch.' },
] as const;
export type Scenario = typeof scenarios[number]['name'];

export function TransitInteractiveHero({ onExperienceClick }: { onExperienceClick: () => void }) {
  const [scenario, setScenario] = useState<Scenario>('VERIFY');
  const reduced = useReducedMotion();
  return <section className="atlas" id="home" aria-label="Campus transit simulation">
    <div className="atlas-intro">
      <div className="atlas-network-badge"><b><span className="atlas-light" /> AITAM</b> Campus transportation</div>
      <h1>{['Every journey.', 'Verified and connected.'].map((line, i) =>
        <span className="atlas-mask" key={line}><motion.span
          initial={reduced ? false : { y: '105%' }} animate={{ y: 0 }}
          transition={{ duration: .6, delay: i * .07, ease: [.22, 1, .36, 1] }}>{line}{' '}</motion.span></span>)}</h1>
      <p>Verified tracking, smarter boarding, and intelligent fleet recovery — connected in one AITAM campus transportation system.</p>
      <div className="atlas-actions">
        <button onClick={onExperienceClick}>Experience TransitCore <ArrowRight size={16}/></button>
      </div>
      <div className="atlas-modes">
        <div className="atlas-kicker"><Radio size={14}/> Operating modes</div>
        <div className="atlas-switch">{scenarios.map(({name, icon: Icon}) =>
          <button key={name} aria-pressed={scenario === name} onClick={() => setScenario(name)}><Icon size={14}/>{name}</button>)}</div>
        <p>{scenarios.find(item => item.name === scenario)?.copy}</p>
      </div>
    </div>
    <TransitCoreMapHero scenario={scenario}/>
  </section>;
}
