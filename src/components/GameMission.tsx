import { useEffect, useState } from 'react';
import { lessons } from '../data/course';
import { missions, missionUrl, regions, type Case, type Mission } from '../data/game';
import { missionLessons } from '../data/missionLessons';
import { sources } from '../data/sources';
import { classify, datasets } from '../lib/classifier';
import { recordGoal } from '../lib/progress';
import { updateProgress, useProgress } from '../lib/useProgress';
import Activity from './Activities';
import Reflection from './Reflection';
import LessonVisual from './LessonVisual';
import { StorageNotice } from './ProgressUI';

function CasePuzzle({ cases, onComplete, label }: {cases: Case[];onComplete:()=>void;label:string}) {
  const [step,setStep]=useState(0);const [choice,setChoice]=useState<number|null>(null);const [checked,setChecked]=useState(false);const [solved,setSolved]=useState(false);const item=cases[step];const right=choice===item.correct;
  const advance=()=>{if(step===cases.length-1){setSolved(true);onComplete();}else{setStep(step+1);setChoice(null);setChecked(false);}};
  return <div className="case-puzzle">{solved?<div role="status" className="case-solved"><strong>{cases.length===1?'Bonus puzzle solved.':`All ${cases.length} cases solved.`}</strong><p>You earned a star. You can replay these cases whenever you like.</p><button type="button" className="text-button" onClick={()=>{setStep(0);setChoice(null);setChecked(false);setSolved(false)}}>Replay puzzle</button></div>:<><p className="case-step">Case {step+1} of {cases.length}</p><progress value={step} max={cases.length} aria-label="Cases solved"/><form onSubmit={e=>{e.preventDefault();if(choice!==null)setChecked(true);}}><fieldset><legend>{item.prompt}</legend><div className="answer-options">{item.options.map((option,n)=><label className="answer-option" key={option}><input type="radio" name={`${label}-${step}`} checked={choice===n} onChange={()=>{setChoice(n);setChecked(false)}}/><span>{option}</span></label>)}</div></fieldset>{checked?<div className={right?'case-feedback correct':'case-feedback incorrect'} role="status"><strong>{right?'That works.':'Not quite.'}</strong><p>{item.why}</p>{right&&<button className="button" type="button" onClick={advance}>{step===cases.length-1?'Collect star':'Next case →'}</button>}</div>:<button className="button" type="submit" disabled={choice===null}>Check this case</button>}</form></>}</div>;
}
const corpus='the model learns from examples . the model makes a prediction . the source supports the claim . the source lists the date . the student checks the source . the student checks the claim . the model predicts the next word .';
function TokenTrail({onComplete}:{onComplete:()=>void}) {
  const [word,setWord]=useState('model');const [seen,setSeen]=useState<string[]>([]);
  const tokens=corpus.split(' ');const counts:Record<string,number>={};tokens.forEach((token,i)=>{if(token===word&&tokens[i+1])counts[tokens[i+1]]=(counts[tokens[i+1]]||0)+1;});
  return <div className="token-lab"><div className="evidence token-sample"><h3>Our practice text</h3><p>{corpus.replaceAll(' .', '.')}</p></div><p>Choose a word. The predictor counts which words followed it in this text.</p><div className="token-choices">{['model','source','student','the'].map(token=><button type="button" className="button secondary" aria-pressed={word===token} key={token} onClick={()=>{setWord(token);const next=[...new Set([...seen,token])];setSeen(next);if(next.length>=2)onComplete();}}>{token}</button>)}</div><div className="token-output" aria-live="polite"><strong>After “{word}”</strong>{Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([next,count])=><p key={next}><span>{next}</span><meter min="0" max="4" value={count} aria-label={`${next}: ${count} occurrences`} /> {count}</p>)}</div><p className="small muted">This counts words in one fixed sample. It cannot check whether a sentence is true. Choose two different words to finish this experiment.</p></div>;
}
function ModelTest({onComplete}:{onComplete:()=>void}) {
  const [set,setSet]=useState<'balanced'|'skewed'>('balanced');const [seen,setSeen]=useState<string[]>([]);
  const holdout=[{x:20,y:30,label:'A'},{x:76,y:67,label:'B'},{x:53,y:51,label:'A'},{x:89,y:22,label:'B'}] as const;
  const predictions=holdout.map(p=>({...p,prediction:classify(datasets[set],p.x,p.y)?.label}));
  return <div><p>These four test points were kept out of the training examples. Compare each known answer with the model’s prediction.</p><div className="segmented">{(['balanced','skewed'] as const).map(value=><button type="button" key={value} aria-pressed={set===value} onClick={()=>{setSet(value);const next=[...new Set([...seen,value])];setSeen(next);if(next.length===2)onComplete();}}>{value === 'balanced' ? 'Balanced' : 'Skewed'} examples</button>)}</div><div className="holdout-grid">{predictions.map((p,i)=><div key={i}><strong>Test point {i+1}</strong><span>Actual {p.label} · predicted {p.prediction}</span><span>{p.label===p.prediction?'Match':'Error to investigate'}</span></div>)}</div><p role="status">{seen.length} of 2 example sets compared. Look for mismatches between the actual and predicted labels.</p></div>;
}
function SourcePacket({onComplete}:{onComplete:()=>void}){
  const [open,setOpen]=useState<string[]>([]);const docs=[['Class survey, May 2026','24 students in one class answered. Of those, 15 support a garden, 6 are unsure, and 3 oppose it.'],['Seed budget, 2023','A preliminary list estimates seed costs. It does not measure monthly savings.'],['Garden photo, May 2025','A caption documents a garden opening. It contains no current survey data.']];
  return <div className="packet-grid">{docs.map(([title,body])=><button key={title} type="button" className="packet" aria-expanded={open.includes(title)} onClick={()=>{const next=[...new Set([...open,title])];setOpen(next);if(next.length===3)onComplete();}}><strong>{title}</strong><span>{open.includes(title)?body:'Open evidence'}</span></button>)}<p role="status">Open all three sources, then decide which claims they can actually support.</p></div>;
}
export default function GameMission({mission}:{mission:Mission}){
  const {progress}=useProgress();const goals=progress.goals[mission.id]||[];const complete=goals.includes(1)&&goals.includes(2);const next=missions[missions.findIndex(m=>m.id===mission.id)+1];
  const lesson=lessons.find(l=>l.id===mission.legacyId);
  const reading=missionLessons[mission.slug];
  const readingSourceIds=lesson?.sources || (mission.slug==='test-the-model'?['ml-test']:mission.slug==='token-trail'?['llm-intro']:['mla-citation']);
  const readingSources=sources.filter(source=>readingSourceIds.includes(source.id));
  const readingMinutes=Math.max(1,Math.ceil([reading.intro,...reading.sections.flatMap(section=>section.paragraphs),reading.example.text,reading.takeaway].join(' ').split(/\s+/).length/180));
  useEffect(()=>{updateProgress(p=>({...p,lastLessonId:mission.id}));},[mission.id]);
  const earn=(goal:1|2|3)=>updateProgress(p=>recordGoal(p,mission.id,goal));
  return <div className="game-mission"><StorageNotice/><div className="mission-head"><div><p className="eyebrow">{regions.find(r=>r.id===mission.region)?.title} · Mission {missions.findIndex(item=>item.id===mission.id)+1} of 12</p><h1>{mission.title}</h1><p>{mission.objective}</p></div><div className="mission-stars" role="img" aria-label={`${goals.length} of 3 stars earned`}>{[1,2,3].map(n=><span className={goals.includes(n)?'earned':''} key={n} aria-hidden="true">★</span>)}</div></div>
    <nav className="mission-route" aria-label="In this mission"><a href="#lesson">Read the lesson</a><a href="#experiment">Try the experiment</a><a href="#new-situations">Solve new situations</a></nav>
    <article className="mission-lesson" id="lesson" aria-labelledby="mission-lesson-title">
      <header><p className="eyebrow">Read first · About {readingMinutes} min</p><h2 id="mission-lesson-title">{reading.title}</h2></header>
      <p className="lesson-opening">{reading.intro}</p>
      {reading.sections.map(section=><section key={section.title}><h3>{section.title}</h3>{section.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</section>)}
      <LessonVisual key={mission.slug} slug={mission.slug}/>
      <aside className="lesson-example" aria-labelledby="lesson-example-title"><p className="eyebrow">An example</p><h3 id="lesson-example-title">{reading.example.title}</h3><p>{reading.example.text}</p></aside>
      <p className="lesson-takeaway"><strong>Keep in mind:</strong> {reading.takeaway}</p>
      <div className="lesson-footer"><a className="text-link" href="#experiment">Ready? Try the experiment <span aria-hidden="true">↓</span></a><details className="lesson-sources"><summary>Sources for this lesson</summary><ul>{readingSources.map(source=><li key={source.id}><a href={source.url}>{source.title}</a><span> · {source.publisher}</span></li>)}</ul></details></div>
    </article>
    <p className="mission-goals-intro">The experiment earns one star. Solving all three cases earns another and completes the mission. Try the optional bonus for a third star.</p>
    <ol className="goal-list"><li className={goals.includes(1)?'done':''}>Experiment {goals.includes(1)?'✓':''}</li><li className={goals.includes(2)?'done':''}>Solve three cases {goals.includes(2)?'✓':''}</li><li className={goals.includes(3)?'done':''}>Bonus puzzle {goals.includes(3)?'✓':''}</li></ol>
    <section className="mission-stage" id="experiment" aria-labelledby="experiment-title"><div className="stage-heading"><span>01</span><div><h2 id="experiment-title">Try it yourself</h2><p>Use the lesson above to guide your choices.</p></div></div><div className="experiment-guide"><h3>What to do</h3><ol>{reading.steps.map(step=><li key={step}>{step}</li>)}</ol></div>{lesson?<Activity lesson={lesson} onComplete={()=>earn(1)} />:mission.slug==='token-trail'?<TokenTrail onComplete={()=>earn(1)} />:mission.slug==='test-the-model'?<ModelTest onComplete={()=>earn(1)} />:<SourcePacket onComplete={()=>earn(1)} />}{goals.includes(1)&&<p className="experiment-complete success-text" role="status">Experiment complete. You earned a star.</p>}</section>
    <section className="mission-stage" id="new-situations" aria-labelledby="cases-title"><div className="stage-heading"><span>02</span><div><h2 id="cases-title">Try three new situations</h2><p>Choose an answer and check it. After a correct answer, continue to the next case. You can retry as often as you need.</p></div></div><details className="mission-hint"><summary>Need a hint?</summary><p>{mission.hint}</p></details><CasePuzzle cases={mission.cases} onComplete={()=>earn(2)} label={mission.slug} /></section>
    <details className="mission-stage bonus-stage"><summary>★ Bonus puzzle: one more twist</summary><p>One optional case for a third star.</p><CasePuzzle cases={[mission.bonus]} onComplete={()=>earn(3)} label={`${mission.slug}-bonus`} /></details>
    <div className="mission-reward" aria-live="polite"><h2>{complete?'Mission complete!':'Your mission progress'}</h2><p>{complete?'You earned 20 experience points (XP) and 10 supplies to build your camp.':`${goals.includes(1)?'Experiment done.':'Try the experiment.'} ${goals.includes(2)?'New situations solved.':'Answer the three new situations.'}`}</p>{complete&&<div className="reward-actions"><a className="button" href="/explore/?view=camp">Visit basecamp</a><a className="button secondary" href={next?missionUrl(next):'/expedition/'}>{next?'Next mission':'Open Day'}</a></div>}</div>
    <details className="field-notes"><summary>One more thing to remember</summary><p>{mission.fieldNote}</p><p><a href="/references/">Browse sources on the Reference Page</a></p></details>
    <Reflection lesson={lesson || {id:mission.id,reflection:`What did ${mission.title} reveal, and what would you check before relying on the result?`}}/>
  </div>;
}
