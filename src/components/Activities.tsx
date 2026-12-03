import { useEffect, useId, useState } from 'react';
import type { Lesson } from '../data/course';
import { classify, datasets } from '../lib/classifier';
import Icon from './Icon';
import PromptLab from './PromptLab';

interface Task { prompt: string; options: string[]; answer: number; why: string }
function ChoiceTasks({ tasks, onComplete }: { tasks: Task[]; onComplete: () => void }) {
  const id = useId(); const [choices, setChoices] = useState<Record<number, number>>({}); const [checked, setChecked] = useState(false);
  const allCorrect = tasks.every((task, index) => choices[index] === task.answer);
  return <form onSubmit={event => { event.preventDefault(); setChecked(true); if (allCorrect) onComplete(); }}>
    {tasks.map((task, index) => <fieldset className="activity-task" key={task.prompt}><legend>{task.prompt}</legend><div className="answer-options compact">{task.options.map((option, i) => <label className="answer-option" key={option}><input type="radio" name={`${id}-task-${index}`} checked={choices[index] === i} onChange={() => { setChoices(previous => ({ ...previous, [index]: i })); setChecked(false); }} /><span>{option}</span></label>)}</div>{checked && <p className={choices[index] === task.answer ? 'success-text' : 'error-text'}>{choices[index] === task.answer ? 'Good observation. ' : 'Try another approach. '}{task.why}</p>}</fieldset>)}
    <button className="button" type="submit">Check my choices<Icon name="check" /></button><p role="status">{checked ? allCorrect ? 'Nice work. Now try the new situations below.' : 'Read the feedback, then try again.' : ''}</p>
  </form>;
}
export function ClassifierLab({ onComplete = () => {}, compact = false }: { onComplete?: () => void; compact?: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [dataset, setDataset] = useState<'balanced' | 'skewed'>('balanced');
  const [x, setX] = useState(57); const [y, setY] = useState(53);
  const [result, setResult] = useState<ReturnType<typeof classify>>(null);
  const [seen, setSeen] = useState<string[]>([]); const id = useId();
  const run = () => { setResult(classify(datasets[dataset], x, y)); const next = [...new Set([...seen, dataset])]; setSeen(next); if (next.length === 2) onComplete(); };
  return <div className={`classifier ${compact ? 'classifier-compact' : ''}`}>
    <div className="classifier-chart"><svg viewBox="0 0 400 280" role="img" aria-label={`${dataset} example set. Test point: horizontal value ${x}, vertical value ${y}.${result ? ` Prediction: group ${result.label}.` : ' Run a prediction to see the closest examples.'}`}>
      <path d="M40 20v220h335" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {[25, 50, 75, 100].map(tick => <g key={tick}><path d={`M${40 + tick * 3.2} 237v6M37 ${240 - tick * 2.1}h6`} stroke="currentColor" /><text x={40 + tick * 3.2} y="260" textAnchor="middle" className="chart-tick">{tick}</text><text x="28" y={245 - tick * 2.1} textAnchor="end" className="chart-tick">{tick}</text></g>)}
      {result?.neighbors.map(point => <line key={point.id} x1={40 + x * 3.2} y1={240 - y * 2.1} x2={40 + point.x * 3.2} y2={240 - point.y * 2.1} stroke="#58766b" strokeDasharray="4 5" />)}
      {datasets[dataset].map(point => point.label === 'A' ? <circle key={point.id} cx={40 + point.x * 3.2} cy={240 - point.y * 2.1} r="6" fill="var(--blue)" /> : <path key={point.id} d={`M${40 + point.x * 3.2} ${233 - point.y * 2.1}l7 13h-14Z`} fill="var(--gold-ink)" />)}
      <path d={`M${40 + x * 3.2} ${231 - y * 2.1}l9 9-9 9-9-9Z`} fill="var(--forest)" stroke="#fff" strokeWidth="2" />
    </svg><p className="chart-legend"><span className="dot blue" />Class A <span className="triangle" />Class B <span className="diamond" />Your test point</p></div>
    <div className="classifier-controls"><fieldset><legend>Choose the examples</legend><div className="segmented">{(['balanced', 'skewed'] as const).map(value => <button type="button" key={value} aria-pressed={dataset === value} onClick={() => { setDataset(value); setResult(null); }}>{value === 'balanced' ? 'Balanced' : 'Skewed'}</button>)}</div></fieldset>
      <label className="range-label" htmlFor={`${id}-x`}>Left to right <output>{x}</output></label><input id={`${id}-x`} type="range" min="0" max="100" value={x} onChange={event => { setX(Number(event.target.value)); setResult(null); }} />
      <label className="range-label" htmlFor={`${id}-y`}>Bottom to top <output>{y}</output></label><input id={`${id}-y`} type="range" min="0" max="100" value={y} onChange={event => { setY(Number(event.target.value)); setResult(null); }} />
      <button className="button" disabled={!ready} onClick={run}>Run prediction<Icon /></button>
      <div className="prediction" aria-live="polite">{result ? <><strong>Prediction: Group {result.label}</strong><p>Of the three closest examples, {result.votesA} are A and {result.votesB} are B. The larger group wins.</p></> : <p>Move the test point, then see which examples are closest.</p>}</div>
      {!compact && <p className="small muted">Run a prediction with both example sets to complete the experiment. {seen.length} of 2 tested.</p>}
    </div>
  </div>;
}
function ClaimsLab({ onComplete }: { onComplete: () => void }) {
  const [selected, setSelected] = useState<number[]>([]); const [checked, setChecked] = useState(false);
  const claims = ['24 students were surveyed.', '90% support a school garden.', '15 surveyed students support a garden.', 'The garden will save $400 every month.'];
  return <form onSubmit={event => { event.preventDefault(); setChecked(true); if (selected.length === 2 && selected.includes(1) && selected.includes(3)) onComplete(); }}><div className="evidence"><h4>The evidence</h4><p>24 students surveyed. 15 support a garden. No budget data collected.</p></div><fieldset><legend>Select the two claims the evidence doesn’t support.</legend><div className="answer-options">{claims.map((claim, i) => <label className="answer-option" key={claim}><input type="checkbox" checked={selected.includes(i)} onChange={() => { setChecked(false); setSelected(previous => previous.includes(i) ? previous.filter(value => value !== i) : [...previous, i]); }} /><span>{claim}</span></label>)}</div></fieldset><button className="button" type="submit">Inspect the claims<Icon name="search" /></button><p role="status">{checked ? selected.length === 2 && selected.includes(1) && selected.includes(3) ? 'Exactly. 15 of 24 is 62.5%, and the packet contains no savings evidence.' : 'Compare each claim with the evidence. Which percentage matches 15 of 24? Was a cost study done?' : ''}</p></form>;
}
function OrderLab({ onComplete }: { onComplete: () => void }) {
  const steps = ['Read the assignment rules and try it yourself', 'Ask for the help the rules allow', 'Check claims against the sources', 'Revise and make sure you can explain your work', 'Say how you used AI if required'];
  const [order, setOrder] = useState([2, 1, 4, 0, 3]); const [checked, setChecked] = useState(false);
  const move = (index: number, delta: number) => { setOrder(previous => { const next = [...previous]; [next[index], next[index + delta]] = [next[index + delta], next[index]]; return next; }); setChecked(false); };
  return <div><p>Put the steps in order from first to last. Use the arrow buttons beside each step to move it.</p><ol className="order-list">{order.map((step, index) => <li key={step}><span>{steps[step]}</span><div><button aria-label={`Move ${steps[step]} up`} disabled={index === 0} onClick={() => move(index, -1)}>↑</button><button aria-label={`Move ${steps[step]} down`} disabled={index === 4} onClick={() => move(index, 1)}>↓</button></div></li>)}</ol><button className="button" onClick={() => { setChecked(true); if (order.every((value, i) => value === i)) onComplete(); }}>Check the workflow<Icon name="check" /></button><p role="status">{checked ? order.every((value, i) => value === i) ? 'That’s the order: check the rules, try it yourself, get help, verify, revise, and disclose.' : 'Start with the rules and your own attempt. Check the facts before revising, then explain the help you used.' : ''}</p></div>;
}
function FairnessLab({ onComplete }: { onComplete: () => void }) {
  const [seen, setSeen] = useState<string[]>([]);
  return <div><p className="small">In this example, a transcription tool was tested on two groups of 20 recordings.</p><div className="fairness-groups">{[{ label: 'Group A', value: 18 }, { label: 'Group B', value: 10 }].map(group => <button className="group-result" aria-expanded={seen.includes(group.label)} key={group.label} onClick={() => setSeen(previous => [...new Set([...previous, group.label])])}><strong>{group.label}</strong><span>{seen.includes(group.label) ? `${group.value} of 20 correct (${group.value * 5}%)` : 'Inspect the results'}</span>{seen.includes(group.label) && <progress value={group.value} max={20} aria-label={`${group.label} correct results`} />}</button>)}</div><p>Combined result: 28 of 40 correct, or 70%.</p>{seen.length === 2 ? <ChoiceTasks onComplete={onComplete} tasks={[{ prompt: 'What should the team do next?', options: ['Start using it because the overall score looks good', 'Study the mistakes and examples, then test improvements with the people affected', 'Rename the groups and start using it'], answer: 1, why: 'The group results expose an important difference. Investigate it before deciding whether the tool is suitable.' }]} /> : <p role="status">Inspect both groups before deciding what to do.</p>}</div>;
}
export default function Activity({ lesson, onComplete }: { lesson: Lesson; onComplete: () => void }) {
  switch (lesson.slug) {
    case 'rules-and-patterns': return <ChoiceTasks onComplete={onComplete} tasks={[
      { prompt: 'A timer sounds when its countdown reaches zero.', options: ['Written rule', 'Learns patterns from examples', 'Generates new content'], answer: 0, why: 'The programmer can tell the timer to sound when it reaches zero.' },
      { prompt: 'A spam filter learns from emails marked “spam” or “not spam.”', options: ['Written rule only', 'Learns patterns from examples', 'Generates new content'], answer: 1, why: 'The examples teach the filter what spam can look like.' },
      { prompt: 'A model drafts new practice questions from a supplied topic.', options: ['Countdown rule', 'Only retrieves a stored question', 'Generates new content'], answer: 2, why: 'This described task generates content. One app can use several approaches.' },
    ]} />;
    case 'learning-from-data': return <ClassifierLab onComplete={onComplete} />;
    case 'generation-and-uncertainty': return <ClaimsLab onComplete={onComplete} />;
    case 'choose-the-tool': return <ChoiceTasks onComplete={onComplete} tasks={[
      { prompt: 'Calculate a class average from supplied numbers.', options: ['Calculator or spreadsheet', 'Image generator', 'Guess a plausible number'], answer: 0, why: 'Calculate from the numbers you were given so you can check the result.' },
      { prompt: 'Confirm a quoted historical claim.', options: ['Trust a confident paragraph', 'Open and read the original source', 'Choose the fastest reply'], answer: 1, why: 'Read the original source to see whether it contains that quotation.' },
      { prompt: 'Find another way to practice vocabulary, where AI assistance is permitted.', options: ['Submit generated work without checking', 'Upload private class records', 'Request practice questions, then check their answers'], answer: 2, why: 'Practice questions can help you study. Check their answers before learning from them.' },
    ]} />;
    case 'build-a-prompt': return <PromptLab lessonId={lesson.id} onComplete={onComplete} />;
    case 'check-and-improve': return <OrderLab onComplete={onComplete} />;
    case 'bias-and-representation': return <FairnessLab onComplete={onComplete} />;
    case 'privacy-and-verification': return <ChoiceTasks onComplete={onComplete} tasks={[
      { prompt: 'Choose an input for a generic summarization exercise.', options: ['Private grades with student names', 'A made-up paragraph without personal information', 'A friend’s private message'], answer: 1, why: 'A made-up paragraph lets you practice without sharing anyone’s private information.' },
      { prompt: 'You see an unverified viral screenshot. What next?', options: ['Share it because it looks authentic', 'Make the caption more convincing', 'Find the original publication and check another reliable source'], answer: 2, why: 'A screenshot can be edited. Find the original and check whether its claim is supported.' },
    ]} />;
    default: return <><div className="evidence"><h4>Example assignment policy</h4><p>AI may suggest practice questions or give feedback on your outline. It may not write the paragraphs you submit. Explain any AI help you use.</p></div><ChoiceTasks onComplete={onComplete} tasks={[
      { prompt: 'Ask for outline feedback, revise yourself, and disclose the assistance.', options: ['Allowed under this policy', 'Not allowed under this policy', 'Ask for clarification'], answer: 0, why: 'The rules allow outline feedback as long as you explain the help you used.' },
      { prompt: 'Submit generated paragraphs after changing a few words.', options: ['Allowed under this policy', 'Not allowed under this policy', 'Always allowed if cited'], answer: 1, why: 'Changing a few words does not meet the rule that you must write the paragraphs yourself.' },
      { prompt: 'Use AI for a translation task not addressed by this policy.', options: ['Assume it is allowed', 'Assume every translation is forbidden', 'Ask for clarification before using it'], answer: 2, why: 'Ask the teacher about a use the rules do not mention.' },
    ]} /></>;
  }
}
