import { memo, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BusFront, Check, BatteryFull, Signal, ShieldCheck, Plus, Minus, Pause, Play, Navigation2 } from 'lucide-react';
import type { Scenario } from './TransitInteractiveHero';

interface MapPoint {
  x: number;
  y: number;
}

interface CampusNode {
  id: string;
  label: string;
  x: number;
  y: number;
  isHub?: boolean;
}

interface SimBusConfig {
  id: string;
  busNumber: string;
  routeCode: string;
  routeName: string;
  corridorPoints: MapPoint[];
  initialProgress: number;
  speed: number;

  studentBoarded: number;
  studentCapacity: number;
  facultyBoarded: number;
  facultyCapacity: number;

  delayNote: string;
}

const CAMPUS_NODES: CampusNode[] = [
  { id: 'srikakulam', label: 'Srikakulam', x: 92, y: 495 },
  { id: 'singupuram', label: 'Singupuram', x: 146, y: 458 },
  { id: 'narasannapeta', label: 'Narasannapeta', x: 215, y: 418 },
  { id: 'kotabommali', label: 'Kotabommali', x: 350, y: 345 },
  { id: 'nandigama', label: 'Nandigama', x: 265, y: 170 },
  { id: 'kotturu', label: 'Kotturu', x: 470, y: 262 },
  { id: 'aitam', label: 'AITAM Campus', x: 590, y: 245, isHub: true },
  { id: 'tekkali', label: 'Tekkali', x: 705, y: 192 },
  { id: 'palasa', label: 'Palasa', x: 845, y: 112 },
];

const SIM_BUSES: SimBusConfig[] = [
  {
    id: 'bus-07',
    busNumber: 'Bus 07',
    routeCode: 'R004',
    routeName: 'Srikakulam → AITAM',
    corridorPoints: [
      { x: 92, y: 495 },
      { x: 146, y: 458 },
      { x: 215, y: 418 },
      { x: 350, y: 345 },
      { x: 470, y: 262 },
      { x: 590, y: 245 },
    ],
    initialProgress: 0.42,
    speed: 0.032,

    studentBoarded: 46,
    studentCapacity: 60,
    facultyBoarded: 7,
    facultyCapacity: 10,

    delayNote: 'On schedule • +1 min traffic buffer at Narasannapeta',
  },
  {
    id: 'bus-04',
    busNumber: 'Bus 04',
    routeCode: 'R001',
    routeName: 'Tekkali → AITAM',
    corridorPoints: [
      { x: 705, y: 192 },
      { x: 590, y: 245 },
    ],
    initialProgress: 0.35,
    speed: 0.045,

    studentBoarded: 52,
    studentCapacity: 60,
    facultyBoarded: 8,
    facultyCapacity: 10,

    delayNote: 'On schedule • Approaching AITAM East Corridor',
  },
  {
    id: 'bus-11',
    busNumber: 'Bus 11',
    routeCode: 'R002',
    routeName: 'Palasa → AITAM',
    corridorPoints: [
      { x: 845, y: 112 },
      { x: 705, y: 192 },
      { x: 590, y: 245 },
    ],
    initialProgress: 0.38,
    speed: 0.028,

    studentBoarded: 41,
    studentCapacity: 60,
    facultyBoarded: 6,
    facultyCapacity: 10,

    delayNote: 'Smooth corridor • Morning shift active',
  },
  {
    id: 'bus-14',
    busNumber: 'Bus 14',
    routeCode: 'R005',
    routeName: 'Nandigama → AITAM',
    corridorPoints: [
      { x: 265, y: 170 },
      { x: 470, y: 262 },
      { x: 590, y: 245 },
    ],
    initialProgress: 0.55,
    speed: 0.036,

    studentBoarded: 38,
    studentCapacity: 60,
    facultyBoarded: 5,
    facultyCapacity: 10,

    delayNote: 'On schedule • QR boarding verified at Nandigama',
  },
];

const STANDBY_RECOVERY_BUS: SimBusConfig = {
  id: 'bus-09',
  busNumber: 'Bus 09 (Standby)',
  routeCode: 'R002-REC',
  routeName: 'AITAM Hub → Palasa Recovery',
  corridorPoints: [
    { x: 590, y: 245 },
    { x: 705, y: 192 },
    { x: 760, y: 160 },
  ],
  initialProgress: 0.25,
  speed: 0.055,

  studentBoarded: 0,
  studentCapacity: 60,
  facultyBoarded: 1,
  facultyCapacity: 10,

  delayNote: 'Standby Bus 09 allocated for Bus 11 breakdown recovery',
};

function pointsToSvgPath(points: MapPoint[]): string {
  return points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
}

const routeMetrics = new WeakMap<MapPoint[], { lengths: number[]; total: number }>();

function measureRoute(points: MapPoint[]) {
  const cached = routeMetrics.get(points);
  if (cached) return cached;
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  const metrics = { lengths, total: lengths.reduce((sum, length) => sum + length, 0) };
  routeMetrics.set(points, metrics);
  return metrics;
}

function interpolateAlongPolyline(
  points: MapPoint[],
  t: number
): { x: number; y: number; angleDeg: number; segment: number } {
  if (points.length === 0) return { x: 0, y: 0, angleDeg: 0, segment: 0 };
  if (points.length === 1) return { x: points[0].x, y: points[0].y, angleDeg: 0, segment: 0 };

  const { lengths: segLens, total: totalLen } = measureRoute(points);
  let target = Math.max(0, Math.min(1, t)) * totalLen;
  for (let i = 0; i < segLens.length; i++) {
    if (target <= segLens[i] || i === segLens.length - 1) {
      const ratio = segLens[i] === 0 ? 0 : target / segLens[i];
      const p0 = points[i];
      const p1 = points[i + 1];
      const angleDeg = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;
      return {
        x: p0.x + (p1.x - p0.x) * ratio,
        y: p0.y + (p1.y - p0.y) * ratio,
        angleDeg, segment: i,
      };
    }
    target -= segLens[i];
  }
  const last = points[points.length - 1];
  return { x: last.x, y: last.y, angleDeg: 0, segment: 0 };
}

const PaperMap = memo(function PaperMap() {
  return <g aria-hidden="true">
    <defs>
      <pattern id="atlas-plots" width="108" height="79" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
        <rect width="108" height="79" fill="#fcfcf9"/>
        <path d="M2 2H50V35H2z M54 2H105V35H54z M2 39H30V76H2z M34 39H72V76H34z M76 39H105V76H76z" fill="#e7eae4"/>
        <path d="M5 42h22v30H5z M58 6h42v26H58z" fill="#dfe4df"/>
      </pattern>
    </defs>
    <rect x="-2100" y="-1600" width="5000" height="3600" fill="url(#atlas-plots)"/>
    <path d="M-70 210Q80 240 148 126T318 -40H-70Z M310 590Q335 490 450 460T610 300Q690 365 610 457T501 610Z" fill="#c5dbbb"/>
    <path d="M-140 260Q140 90 245 166T500 205Q598 158 737 127T1100 -30 M55 700Q75 344 242 284T558 86L680 -60 M330 730Q380 532 528 452T814 300L1130 222" fill="none" stroke="#d4cec1" strokeWidth="12"/>
    <path d="M-140 260Q140 90 245 166T500 205Q598 158 737 127T1100 -30 M55 700Q75 344 242 284T558 86L680 -60 M330 730Q380 532 528 452T814 300L1130 222" fill="none" stroke="#fffdf5" strokeWidth="8"/>
    <path d="M-80 360C150 432 220 220 365 288S560 450 695 356S875 241 1100 273" fill="none" stroke="#b7d6de" strokeWidth="14"/>
    <path d="M-1000 2100Q187 1060 335 840Q492 550 681 490T1004 256Q1190 140 1700 -300L3000 -1600V2200Z" fill="#d0e5e9" stroke="#f7f4e5" strokeWidth="9"/>
    <g fill="none" stroke="#bdd9df" strokeWidth="1.5">
      {[18, 35, 54].map(offset=><path key={offset} transform={`translate(${offset} ${offset})`} d="M335 840Q492 550 681 490T1004 256"/>)}
    </g>
    <g transform="translate(588 210)" stroke="#678a83" strokeLinejoin="round">
      <path d="m-39 6 38-20 38 14-37 22z" fill="#c4d7bd"/>
      <path d="m-29 2 23-12 13 5-23 13z m30 8 21-12 9 4-21 12z" fill="#fcfbef"/>
      <path d="m-29 2 13 6v7l-13-6z m30 8 9 4v6l-9-4z" fill="#a6b8ad"/>
      <path d="m-16 8 23-13v7l-23 13z m26 6 21-12v6l-21 12z" fill="#c8d3c6"/>
    </g>
    <g fontFamily="monospace" fontSize="13" textAnchor="middle" fill="#3d5b69">
      {[[302, 377, 'R004'], [370, 204, 'R005'], [800, 153, 'R002']].map(([x,y,code])=>
        <g key={code} transform={`translate(${x} ${y})`}><rect x="-22" y="-12" width="44" height="18" rx="3" fill="#fafbf5" stroke="#b2c0bb"/><text>{code}</text></g>)}
    </g>
    <g fill="#657f78" fontSize="13" fontFamily="monospace" letterSpacing="3"><text x="132" y="70">EASTERN GHATS</text><text x="640" y="541" transform="rotate(-24 640 541)">BAY OF BENGAL</text></g>
  </g>;
});

const fleets = [...SIM_BUSES, STANDBY_RECOVERY_BUS];
const startProgress = Object.fromEntries(fleets.map(b => [b.id, b.initialProgress]));
const stopName = (p: MapPoint) => CAMPUS_NODES.find(n => n.x === p.x && n.y === p.y)?.label ?? 'Transfer point';

export function TransitCoreMapHero({ scenario }: { scenario: Scenario }) {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const markers = useRef<Record<string, SVGGElement | null>>({});
  const lens = useRef<SVGUseElement>(null);
  const camera = useRef<MapPoint | null>(null);
  const progress = useRef({ ...startProgress });
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  const [paused, setPaused] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [selected, setSelected] = useState('bus-07');
  const [scans, setScans] = useState<Record<string, number>>({});
  const [facultyBoardings, setFacultyBoardings] = useState<Record<string, number>>({});
  const [offsetBus, setOffsetBus] = useState<string | null>(null);
  const [dispatch, setDispatch] = useState(0);
  const [, refreshTelemetry] = useState(0);
  const [transfer, setTransfer] = useState<MapPoint[]>(STANDBY_RECOVERY_BUS.corridorPoints);
  const recovery = scenario === 'RECOVER';
  useEffect(() => {
    if (scenario === 'RECOVER') {
      const phase = progress.current['bus-11'] % 2;
      const target = interpolateAlongPolyline(SIM_BUSES[2].corridorPoints, phase > 1 ? 2 - phase : phase);
      setTransfer([STANDBY_RECOVERY_BUS.corridorPoints[0], target]);
      progress.current['bus-09'] = 0;
      setDispatch(0);
      setSelected('bus-11');
    } else setSelected(id => id === 'bus-09' ? 'bus-07' : id);
  }, [scenario]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (root.current) observer.observe(root.current);
    const syncTab = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', syncTab);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncTab);
    };
  }, []);
  const running = visible && tabVisible && !paused && !reduced;
  useEffect(() => {
    let frame = 0, previous = 0, sampled = 0;
    function update(time: number) {
      const delta = previous ? Math.min((time - previous) / 1000, .08) : 0;
      previous = time;
      for (const bus of fleets) {
        const marker = markers.current[bus.id];
        if (!marker) continue;
        const standby = bus.id === 'bus-09';
        const stopped = recovery && (bus.id === 'bus-11' || (standby && dispatch < 2));
        let phase = progress.current[bus.id];
        if (!stopped) phase += delta * bus.speed * .46;
        phase = standby ? Math.min(phase, 1) : phase % 2;
        progress.current[bus.id] = phase;
        const pos = interpolateAlongPolyline(standby ? transfer : bus.corridorPoints, phase > 1 ? 2 - phase : phase);
        marker.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
        marker.firstElementChild?.setAttribute('transform', `rotate(${pos.angleDeg + (phase > 1 ? 180 : 0)})`);
        if (bus.id === selected) {
          const last = camera.current ?? pos;
          const blend = running ? 1 - Math.exp(-delta * 9) : 1;
          camera.current = { x: last.x + (pos.x - last.x) * blend, y: last.y + (pos.y - last.y) * blend };
          lens.current?.setAttribute('transform', `translate(${-camera.current.x} ${-camera.current.y})`);
        }
      }
      if (time - sampled >= 1000) { sampled = time; refreshTelemetry(n => n + 1); }
      if (running) frame = requestAnimationFrame(update);
    }
    update(0);
    return () => cancelAnimationFrame(frame);
  }, [running, recovery, dispatch, transfer, selected]);
  const buses = recovery && dispatch === 2 ? fleets : SIM_BUSES;
  const bus = buses.find(b => b.id === selected) ?? buses[0];
  const standby = bus.id === 'bus-09';
  const points = standby ? transfer : bus.corridorPoints;
  const phase = progress.current[bus.id];
  const fraction = phase > 1 ? 2 - phase : phase;
  const position = interpolateAlongPolyline(points, fraction);
  const from = points[position.segment + (phase > 1 ? 1 : 0)];
  const next = points[position.segment + (phase > 1 ? 0 : 1)];
  const broken = recovery && bus.id === 'bus-11';
  const trafficBuffer = bus.id === 'bus-07' && stopName(next) === 'Narasannapeta' ? 1 : 0;
  const eta = Math.ceil(Math.hypot(position.x - next.x, position.y - next.y) / 18) + trafficBuffer;
  const scanned = scans[bus.id] ?? 0;
  const students = bus.studentBoarded + Number(scanned > 0);
  const faculty = bus.facultyBoarded + (facultyBoardings[bus.id] ?? 0);
  const predict = scenario === 'PREDICT';
  const mismatch = scenario === 'VERIFY' && offsetBus === bus.id;
  const arrived = dispatch === 2 && progress.current['bus-09'] >= 1;
  const select = (id: string) => setSelected(id);
  let status = mismatch ? 'GPS mismatch' : 'Dual GPS verified';
  if (broken) status = dispatch === 2 ? 'Replacement dispatched' : 'Breakdown reported';
  if (standby) status = 'Recovery dispatch';

  let notice = 'Driver ±8 m · Incharge ±11 m · Signals agree.';
  if (scanned === 1) notice = 'Attendance verified · One seat recorded.';
  if (scanned === 2) notice = 'Duplicate blocked · Attendance unchanged.';
  if (mismatch) notice = 'Driver and incharge fixes differ by 84 m. Verification held.';
  if (predict) notice = bus.delayNote;
  if (recovery) {
    notice = [
      'Bus 11 stopped. Standby check required.',
      'Bus 09 passed inspection and capacity checks.',
      'Admin approved · Bus 09 allocated to Bus 11.',
    ][dispatch];
    if (arrived) notice = 'Bus 09 at transfer point · Replacement ready for boarding.';
  }

  function scanBoardingPass() {
    setScans(previous => ({
      ...previous,
      [bus.id]: Math.min(2, (previous[bus.id] ?? 0) + 1),
    }));
  }

  function boardFacultyMember() {
    const quota = bus.facultyCapacity - bus.facultyBoarded;
    setFacultyBoardings(previous => ({
      ...previous,
      [bus.id]: Math.min(quota, (previous[bus.id] ?? 0) + 1),
    }));
  }

  function advanceDispatch() {
    setDispatch(dispatch + 1);
    if (dispatch === 1) setSelected('bus-09');
  }
  return <div className="atlas-board" ref={root} data-running={Boolean(running)}>
    <div className="atlas-chart">
      <svg viewBox="10 35 920 525" aria-label="Illustrative campus network. Select a bus to inspect its journey.">
        <motion.g animate={{scale: zoom ? 1.35 : 1, x: zoom ? (460-position.x)*.45 : 0, y: zoom ? (260-position.y)*.45 : 0}}
          transition={reduced ? {duration:0} : {type:'spring', stiffness:100, damping:25}} style={{transformOrigin:'470px 270px'}}>
          <g id="atlas-network-drawing"><PaperMap/>
          {buses.map(b => {
            const d = pointsToSvgPath(b.id === 'bus-09' ? transfer : b.corridorPoints);
            const color = recovery && b.id === 'bus-11' ? '#b34b37' : b.id === 'bus-09' ? '#128664' : b.id === bus.id ? '#15365c' : '#7595a1';
            return <g key={b.id}><path d={d} fill="none" stroke="white" strokeWidth="10"/>
              <motion.path d={d} fill="none" animate={{pathLength:1, stroke:color}} initial={reduced ? false : {pathLength:0}}
                transition={{duration:reduced ? 0 : .85}} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/></g>;
          })}
          {CAMPUS_NODES.map(node => <g key={node.id} transform={`translate(${node.x} ${node.y})`}>
            <circle r={node.isHub ? 11 : 5} fill={node.isHub ? '#15365c' : 'white'} stroke="#15365c" strokeWidth="2"/>
            {node.isHub && <circle r="4" fill="white"/>}
            <text className="atlas-stop" textAnchor="middle" y={node.isHub ? 32 : -14}>{node.label}</text></g>)}
          {buses.map(b => <g key={b.id} ref={el => {markers.current[b.id]=el;}} className="atlas-marker" role="button" tabIndex={0}
            aria-label={`Select ${b.busNumber}`} aria-pressed={bus.id === b.id} onClick={() => select(b.id)}
            onKeyDown={e => {if(e.key === 'Enter' || e.key === ' ') {e.preventDefault();select(b.id);}}}>
            <g><circle r="23" fill="transparent"/>
              {bus.id === b.id && <circle className="atlas-pulse" r="19" fill="none" stroke="#087a68" strokeWidth="2"/>}
              {scenario === 'VERIFY' && bus.id === b.id && <motion.circle r="7" cy="-11" fill="#10b981" stroke="white" strokeWidth="2"
                animate={{cx: mismatch ? 35 : 3}} transition={{duration:reduced ? 0 : .45}}/>}
              <rect x="-20" y="-10" width="40" height="20" rx="6" fill="white" stroke="#15365c" strokeWidth="2.4"/>
              <rect x="-15" y="-6" width="22" height="12" rx="3" fill="#dae4e9"/>
              <path d="M-12 -6v4m6 -4v4m6 -4v4m-12 4v4m6 -4v4m6 -4v4" stroke="#577387" strokeWidth="3"/>
              <path d="M-12 -8h18M-12 8h18" stroke="#15365c" strokeWidth="3"/>
              <rect x="11" y="-6" width="5" height="12" rx="2" fill="#15365c"/></g>
          </g>)}</g>
        </motion.g>
      </svg>
      <div className="atlas-compass"><Navigation2 size={16}/> N</div>
      <div className="atlas-map-tools"><button aria-label={zoom ? 'Zoom out' : 'Zoom in'} aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? <Minus/> : <Plus/>}</button>
        {!reduced && <button aria-label={paused ? 'Resume simulation' : 'Pause simulation'} onClick={() => setPaused(!paused)}>{paused ? <Play/> : <Pause/>}</button>}</div>
    </div>
    <div className="atlas-caption"><span>PLATE 01</span><strong>Coastal campus network</strong><small>Illustrative routes · Andhra Pradesh</small></div>
    <motion.div className="atlas-phone" initial={reduced ? false : { y: 28, rotate: -2, opacity: 0 }}
      animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{type:'spring', stiffness:150, damping:23}}>
      <div className="atlas-device"><b>09:41</b><i/><span><Signal size={12}/><BatteryFull size={15}/></span></div>
      <div className="atlas-phone-title"><BusFront size={16}/> TransitCore <small>STUDENT</small></div>
      <div className="atlas-phone-map">
        <svg aria-hidden="true" focusable="false" viewBox="-140 -70 280 140" preserveAspectRatio="xMidYMid slice">
          <use ref={lens} href="#atlas-network-drawing" pointerEvents="none"/>
        </svg>
        <span>{bus.busNumber} · {broken ? 'Journey held' : `${eta} min to next stop`}</span>
      </div>
      <div className="atlas-phone-body">
        <label htmlFor="atlas-bus">Assigned vehicle</label>
        <select id="atlas-bus" value={bus.id} onChange={e=>select(e.target.value)}>{buses.map(b=><option key={b.id} value={b.id}>{b.busNumber}</option>)}</select>
        <div className="atlas-route">{bus.routeCode} · {bus.routeName}</div>
        <motion.div key={`${scenario}-${bus.id}`} initial={reduced ? false : {opacity:.5,y:4}} animate={{opacity:1,y:0}} transition={{type:'spring',damping:26}}>
          <div className="atlas-status"><ShieldCheck size={13}/>{status}</div>
          <div className="atlas-journey"><div><small>FROM {stopName(from)}</small><b>{stopName(next)}</b></div><strong>{broken ? 'Held' : `${eta} min`}</strong></div>
          <div className="atlas-seat"><span>Students <b>{students}/{bus.studentCapacity}</b></span><span>Faculty <b>{faculty}/{bus.facultyCapacity}</b></span></div>
          <p>{bus.studentCapacity + bus.facultyCapacity - students - faculty} seats available · {broken ? 'Delayed' : trafficBuffer ? '+1 min traffic' : 'On schedule'}</p>
        </motion.div>
        <div className="atlas-notice" role="status">{notice}</div>
        {scenario === 'VERIFY' && <>
          <button className="atlas-signal-action" aria-pressed={mismatch} onClick={()=>setOffsetBus(mismatch ? null : bus.id)}>{mismatch ? 'Align GPS signals' : 'Offset incharge GPS'}</button>
          <button disabled={mismatch} className="atlas-phone-action" onClick={scanBoardingPass}>{scanned ? 'Rescan same QR' : 'Scan boarding QR'} <Check size={13}/></button></>}
        {recovery && dispatch < 2 && <button className="atlas-phone-action" onClick={advanceDispatch}>{dispatch ? 'Approve dispatch' : 'Screen standby bus'}</button>}
        {recovery && dispatch === 2 && !arrived && <button className="atlas-phone-action" onClick={()=>{
          progress.current['bus-09']=1;
          const end=transfer[transfer.length-1];
          if (selected === 'bus-09') {
            camera.current = end;
            lens.current?.setAttribute('transform', `translate(${-end.x} ${-end.y})`);
          }
          markers.current['bus-09']?.setAttribute('transform',`translate(${end.x} ${end.y})`);
          refreshTelemetry(n=>n+1);
        }}>Advance to transfer</button>}
        {predict && <><progress aria-label="Route progress" max={1} value={phase>1 ? 1-fraction : fraction}/>
          <button className="atlas-phone-action" disabled={faculty >= bus.facultyCapacity}
            onClick={boardFacultyMember}>
            {faculty >= bus.facultyCapacity ? 'Faculty seats full' : 'Board one faculty member'}</button></>}
      </div><div className="atlas-homebar"/>
    </motion.div>
  </div>;
}

