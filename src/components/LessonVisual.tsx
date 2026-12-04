import { useState, type ReactNode } from 'react';
import { classify, datasets } from '../lib/classifier';
import '../styles/lesson-visuals.css';

function Choices({ label, options, value, onChange }: { label: string; options: string[]; value: number; onChange: (n: number) => void }) {
  return <div className="lv-choices" role="group" aria-label={label}>{options.map((option, n) => <button type="button" key={option} aria-pressed={value === n} onClick={() => onChange(n)}>{option}</button>)}</div>;
}
function Readout({ children }: { children: ReactNode }) { return <div className="lv-readout" role="status">{children}</div>; }
function Machine() {
  const [mode, setMode] = useState(0);
  const [open, setOpen] = useState(false);
  const paths = [
    ['Battery: 8%', 'Is it below 10%?', 'Yes → show warning'],
    ['A new email', 'Compare learned patterns', 'Predict: possible spam'],
    ['Ask for a poem', 'Use context + learned patterns', 'Generate a new draft'],
  ];
  return <><Choices label="Machine mechanism" options={['Written rule', 'Learned pattern', 'Generation']} value={mode} onChange={setMode}/><div className={`lv-machine ${open ? 'lv-open' : ''}`} aria-hidden="true"><div className="lv-machine-floor"/>{paths[mode].map((text, i) => <div className={`lv-machine-layer lv-layer-${i}`} key={i}><span>0{i + 1}</span><strong>{text}</strong><i>{i === 0 ? 'INPUT' : i === 1 ? 'PROCESS' : 'OUTPUT'}</i></div>)}</div><button className="lv-action" type="button" aria-pressed={open} onClick={() => setOpen(!open)}>{open ? 'Close the glass box' : 'Pull the layers apart'}</button><Readout>{paths[mode].join(' → ')}. {mode === 0 ? 'A programmer supplies the decision rule.' : mode === 1 ? 'The prediction can be wrong.' : 'A new draft still needs checking.'}</Readout><p className="lv-caption">A conceptual cutaway, not a literal picture of an AI system.</p></>;
}
function Landscape() {
  const [dataset, setDataset] = useState(0);
  const [x, setX] = useState(60);
  const [y, setY] = useState(55);
  const points = datasets[dataset ? 'skewed' : 'balanced'];
  const result = classify(points, x, y)!;
  return <><Choices label="Landscape examples" options={['Balanced terrain', 'Skewed terrain']} value={dataset} onChange={setDataset}/><div className="lv-landscape"><svg viewBox="0 0 420 310" role="img" aria-label={`Rover at ${x}, ${y}. Neighbors: ${result.neighbors.map(p => p.label).join(', ')}. Predicted ${result.label}.`}>
    <path className="lv-ground" d="M35 245 295 285 390 65 130 25Z"/>
    <g transform="matrix(2.6 .4 .95 -2.2 35 245)">{[0,20,40,60,80,100].map(n => <path className="lv-grid" key={n} d={`M${n} 0V100 M0 ${n}H100`}/>)}{result.neighbors.map(p => <line className="lv-tether" key={p.id} x1={x} y1={y} x2={p.x} y2={p.y}/>)}{points.map(p => p.label === 'A' ? <circle key={p.id} className="lv-point-a" cx={p.x} cy={p.y} r="2.6"/> : <path key={p.id} className="lv-point-b" d={`M${p.x} ${p.y + 3.5}l-3.5 -6h7Z`}/>)}<path className="lv-rover" d={`M${x} ${y + 4}l-4 -4 4 -4 4 4Z`}/></g>
    <text x="36" y="293">A: blue circles · B: gold triangles · Rover: diamond</text></svg></div><div className="lv-sliders"><label>Feature X: {x}<input type="range" min="0" max="100" value={x} onChange={e => setX(+e.target.value)}/></label><label>Feature Y: {y}<input type="range" min="0" max="100" value={y} onChange={e => setY(+e.target.value)}/></label></div><Readout>Rover ({x}, {y}) → predicted {result.label}. Nearest votes: A {result.votesA}, B {result.votesB}. Switch terrain without moving the rover.</Readout><details><summary>Inspect the plotted examples</summary><p>{points.map(p => `${p.label} at (${p.x}, ${p.y})`).join('; ')}.</p></details><p className="lv-caption">Distance is measured on the flat feature plane. Votes are neighbor agreement, not a probability of correctness.</p></>;
}
const samples = ['birds can fly', 'birds can fly', 'birds can swim', 'fish can swim'];
function Garden() {
  const [subject, setSubject] = useState(0);
  const [word, setWord] = useState<number | null>(null);
  const options = subject ? ['swim'] : ['fly', 'swim'];
  const counts = options.map(w => samples.filter(s => s === `${subject ? 'fish' : 'birds'} can ${w}`).length);
  return <><Choices label="Sentence start" options={['birds can…', 'fish can…']} value={subject} onChange={n => {setSubject(n);setWord(null);}}/><div className="lv-garden"><svg viewBox="0 0 440 220" aria-hidden="true"><path className="lv-stem" d="M220 215V150"/>{options.map((w, i) => <g key={w}><path className={`lv-branch ${word === i ? 'lv-branch-selected' : ''}`} style={{strokeWidth: counts[i] * 5 + 2}} d={`M220 155 Q220 100 ${options.length === 1 ? 220 : i ? 325 : 115} 55`}/><circle className="lv-leaf" cx={options.length === 1 ? 220 : i ? 325 : 115} cy="55" r="35"/><text x={options.length === 1 ? 220 : i ? 325 : 115} y="60" textAnchor="middle">{w}</text></g>)}<text x="220" y="195" textAnchor="middle">{subject ? 'fish' : 'birds'} can</text></svg></div><div className="lv-choices" role="group" aria-label="Grow a continuation">{options.map((w, i) => <button type="button" key={w} aria-pressed={word === i} onClick={() => setWord(i)}>Grow “{w}” · {counts[i]} in sample</button>)}<button type="button" onClick={() => setWord(null)}>Rewind</button></div><Readout>{word === null ? 'Choose a branch. Thickness shows how often a continuation occurs in this sample.' : `“${subject ? 'fish' : 'birds'} can ${options[word]}.” ${!subject && word === 0 ? 'A common continuation does not mean every bird can fly. Penguins are a counterexample.' : 'The count describes this sample. It does not independently verify a claim.'}`}</Readout><details><summary>See the practice text behind the branches</summary><p>{samples.join('. ')}.</p></details><p className="lv-caption">A word-count illustration. Real language models use tokens and much richer context.</p></>;
}
const claims = [
  { text: '15 of 24 students support a garden.', source: 'Class survey: 15 support, 6 unsure, 3 oppose. 24 respondents in total.', verdict: 'Supported by this fictional class survey.' },
  { text: '90% of students support a garden.', source: 'Class survey: 15 of 24 support it. 15 ÷ 24 × 100 = 62.5%, not 90%.', verdict: 'The percentage contradicts the record. The survey also represents one class.' },
  { text: 'The garden will save $400 each month.', source: 'No savings or budget data was collected.', verdict: 'Unsupported. A cost and savings estimate needs additional evidence.' },
];
function Xray() {
  const [claim, setClaim] = useState(0);
  const [scan, setScan] = useState(false);
  return <><div className={`lv-xray ${scan ? 'lv-scanning' : ''}`}><p className="lv-document-label">Fictional answer · select a claim</p>{claims.map((c, i) => <button type="button" key={c.text} aria-pressed={claim === i} onClick={() => {setClaim(i);setScan(false);}}>{c.text}</button>)}<div className="lv-evidence-link" aria-hidden="true">{scan ? claim === 0 ? '● ━━━━━ ●' : '● ━╳━ ○' : '● · · · · ○'}</div><div className="lv-source"><strong>Evidence window</strong><p>{scan ? claims[claim].source : 'Inspect the record before deciding whether to trust the claim.'}</p></div></div><button className="lv-action" type="button" aria-pressed={scan} onClick={() => setScan(!scan)}>{scan ? 'Close the X-ray' : 'X-ray this claim'}</button><Readout>{scan ? claims[claim].verdict : 'A polished answer is only the surface. Select a claim, then inspect its connection to evidence.'}</Readout></>;
}
const promptParts = [
  ['Task', 'Ask me questions about my science comparison.', 'The model is asked to help with questions.'],
  ['Context', 'Plant A grew 8 cm; plant B grew 5 cm in one week.', 'The request supplies observations to work with.'],
  ['Constraint', 'Do not write my conclusion.', 'The student keeps the conclusion as their own task.'],
  ['Format', 'Give two questions.', 'The requested response has a clear shape.'],
];
function Sculpture() {
  const [enabled, setEnabled] = useState([true, false, false, false]);
  const [selected, setSelected] = useState(0);
  return <><div className="lv-sculpture" aria-hidden="true">{promptParts.map(([name], i) => <div key={name} className={`lv-block ${enabled[i] ? 'lv-block-on' : ''} ${selected === i ? 'lv-block-selected' : ''}`}><span>0{i + 1}</span><strong>{name}</strong></div>)}</div><fieldset className="lv-parts"><legend>Assemble the instructions</legend>{promptParts.map(([name], i) => <label key={name}><input type="checkbox" checked={enabled[i]} onChange={e => {setEnabled(enabled.map((v, n) => n === i ? e.target.checked : v));setSelected(i);}}/>{name}</label>)}</fieldset><div className="lv-prompt"><strong>Your assembled prompt</strong><p>{promptParts.filter((_, i) => enabled[i]).map(p => p[1]).join(' ') || 'Select an instruction to start building.'}</p></div><Readout>{enabled[selected] ? promptParts[selected][2] : `${promptParts[selected][0]} removed. Compare what the prompt now leaves unspecified.`}</Readout><details><summary>Compare two authored responses</summary><p><strong>Without supplied context:</strong> “What are you comparing, and what did you measure?”</p><p><strong>With all four instructions:</strong> “Did both plants receive the same amount of light? What else could you measure besides height?”</p><p>These are authored illustrations, not live outputs. More instructions do not guarantee accuracy or quality.</p></details></>;
}
const clues = ['Name', 'School', 'Club', 'Meeting time', 'Location'];
function Constellation() {
  const [chosen, setChosen] = useState([false, false, false, false, false]);
  const count = chosen.filter(Boolean).length;
  const positions = [[220,35],[355,100],[300,225],[130,225],[65,100]];
  return <><div className="lv-constellation"><svg viewBox="0 0 440 270" aria-hidden="true">{positions.map(([x,y], i) => <g key={i}>{chosen[i] && <line className="lv-tether" x1={x} y1={y} x2="220" y2="135"/>}<circle className={chosen[i] ? 'lv-star lv-star-on' : 'lv-star'} cx={x} cy={y} r="12"/><text x={x} y={y + 30} textAnchor="middle">{clues[i]}</text></g>)}<circle className="lv-person" cx="220" cy="135" r={25 + count * 3}/><text x="220" y="140" textAnchor="middle">?</text></svg></div><fieldset className="lv-parts"><legend>Connect fictional details</legend>{clues.map((clue, i) => <label key={clue}><input type="checkbox" checked={chosen[i]} onChange={e => setChosen(chosen.map((v,n) => n === i ? e.target.checked : v))}/>{clue}</label>)}</fieldset><Readout>{chosen[0] ? 'A name is a direct identifying detail. Try removing it and connecting the other clues.' : count >= 3 ? 'Even without a name, school, activity, time, and place may narrow down who someone is. Removing a name is not a guarantee of anonymity.' : 'Connect details to see how context can make someone identifiable. A single detail can also be sensitive.'}</Readout><p className="lv-caption">A fictional illustration of combining clues, not an identification tool or a privacy risk score.</p></>;
}
function Fairness() {
  const [split, setSplit] = useState(0);
  const rows = split ? [['Group A',18,20],['Group B',10,20]] as const : [['Combined',28,40]] as const;
  return <><Choices label="Evaluation view" options={['Overall lens', 'Separate the groups']} value={split} onChange={setSplit}/><div className="lv-scoreboard">{rows.map(([name,correct,total]) => <div key={name}><strong>{name} · {correct}/{total} correct ({correct / total * 100}%)</strong><div className="lv-score-dots" aria-hidden="true">{Array.from({length:total}, (_,i) => <span className={i < correct ? 'lv-hit' : 'lv-miss'} key={i}>{i < correct ? '✓' : '×'}</span>)}</div></div>)}</div><Readout>{split ? '90% for A and 50% for B. The 70% total hid a difference. Investigate errors and context with affected users before deciding what to change.' : '28 of 40 correct: 70%. What might this total hide? Open the group lens.'}</Readout><p className="lv-caption">Synthetic speech-transcription results. A group disparity starts an investigation; it is not a complete fairness judgment.</p></>;
}
const sequences: Record<string, { title: string; steps: string[]; notes: string[] }> = {
  'workflow-circuit': { title: 'Follow the workflow circuit', steps: ['Your attempt','Bounded help','Independent check','Your revision','Disclosure'], notes: ['Read the assignment policy and make your own first attempt.','Where permitted, ask for one specific kind of help.','Open original evidence. Asking the same model again is not an independent check.','Fix errors and make sure you can explain the reasoning.','Explain the assistance according to the assignment rules.'] },
  'authorship-trail': { title: 'Trace the authorship layers', steps: ['My outline','AI feedback','My decisions','My writing'], notes: ['The student creates an outline under a policy that permits outline feedback.','The assistant suggests questions about gaps. It does not write submission paragraphs.','The student checks facts and chooses which suggestions to use.','Disclosure: I used AI feedback on my outline, checked the facts, and wrote the paragraphs myself.'] },
  'source-detective': { title: 'Follow the source trail', steps: ['Screenshot','Original notice','Date and scope','What it supports'], notes: ['A shared screenshot says a bus pass costs $12. A screenshot alone is not enough.','Trace it to the fictional transport notice it came from.','The notice is dated 2022 and covers student weekly passes.','It supports that historical price for that pass. To confirm today’s fare, find a current notice.'] },
  'test-the-model': { title: 'Open the unseen-example chamber', steps: ['Practice set','Separate test set','Inspect errors'], notes: ['Fictional plant model: 10 of 10 practice photos correct. These were available during fitting.','Separate shaded photos: 4 of 10 correct. These were not used for fitting.','The practice result hid a weakness. Check realistic new conditions before relying on the model.'] },
};
function Trail({ slug }: { slug: string }) {
  const [step,setStep] = useState(0);
  const scene = sequences[slug];
  return <><div className="lv-trail" aria-hidden="true">{scene.steps.map((name,i) => <div className={step === i ? 'lv-station lv-station-active' : 'lv-station'} key={name}><span>{String(i + 1).padStart(2,'0')}</span><strong>{name}</strong></div>)}</div><Choices label={scene.title} options={scene.steps} value={step} onChange={setStep}/><Readout>{scene.notes[step]}</Readout><p className="lv-caption">An authored walkthrough. Select any station to inspect that part of the process.</p></>;
}
function Toolbench() {
  const [task,setTask] = useState(0);
  const tools = ['Spreadsheet','Original source','AI assistant'];
  const descriptions = ['Add the supplied receipt amounts in a spreadsheet and check the formula.','Open the school’s event policy and read the actual rule.','If permitted, ask for practice questions and check the answers.'];
  return <><Choices label="Job to do" options={['Total receipts','Check an event rule','Practice vocabulary']} value={task} onChange={setTask}/><div className="lv-toolbench" aria-hidden="true">{tools.map((tool,i) => <div className={task === i ? 'lv-tool lv-tool-active' : 'lv-tool'} key={tool}><span>{['Σ','¶','?'][i]}</span><strong>{tool}</strong><i>{task === i ? 'FIRST STEP' : 'TOOL'}</i></div>)}</div><Readout>{descriptions[task]} A workflow can combine tools; choose the next step for the job.</Readout></>;
}
const scenes: Record<string, [string,string]> = {
  'signal-sort': ['The glass-box machine','Switch mechanisms, then pull the machine apart.'],
  'dataset-rescue': ['The prediction landscape','Move the rover, or change the examples around it.'],
  'token-trail': ['The sentence garden','Grow a sentence from the patterns in a tiny sample.'],
  'evidence-hunt': ['The evidence X-ray','Look beneath a confident answer and inspect its support.'],
  'prompt-forge': ['The prompt sculpture','Add and remove instructions to see what each contributes.'],
  'privacy-filter': ['The privacy constellation','Connect clues and notice what removing a name leaves behind.'],
  'fairness-lens': ['One score, two experiences','Open the lens to reveal what the total hides.'],
  'toolbelt-match': ['The task workbench','Change the job and see which tool offers a useful first step.'],
  ...Object.fromEntries(Object.entries(sequences).map(([slug,s]) => [slug,[s.title,'Select a station to look inside the process.']])),
};
export default function LessonVisual({ slug }: { slug: string }) {
  const scene = scenes[slug];
  if (!scene) return null;
  return <section className="lesson-visual" aria-label={scene[0]}><header className="lv-header"><span className="lv-tag">Inside the lesson</span><h3>{scene[0]}</h3><p>{scene[1]}</p></header><div className="lv-body">{slug === 'signal-sort' ? <Machine/> : slug === 'dataset-rescue' ? <Landscape/> : slug === 'token-trail' ? <Garden/> : slug === 'evidence-hunt' ? <Xray/> : slug === 'prompt-forge' ? <Sculpture/> : slug === 'privacy-filter' ? <Constellation/> : slug === 'fairness-lens' ? <Fairness/> : slug === 'toolbelt-match' ? <Toolbench/> : <Trail slug={slug}/>}</div><footer className="lv-footer"><span aria-hidden="true">◇</span> Explore freely. Your experiment and stars are below.</footer></section>;
}
