import { useEffect, useId, useRef, useState } from 'react';
import type { Lesson } from '../data/course';
import { reflectionRubric, parseReflectionGrade, type ReflectionGrade } from '../lib/reflection';
import { recordReflection } from '../lib/progress';
import { updateProgress, useProgress } from '../lib/useProgress';
import Icon from './Icon';

export default function Reflection({ lesson }: { lesson: Pick<Lesson, 'id' | 'reflection'> }) {
  const id = useId();
  const { progress } = useProgress();
  const saved = progress.reflections[lesson.id];
  const edited = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const [answer, setAnswer] = useState('');
  const [grade, setGrade] = useState<ReflectionGrade | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (!edited.current && saved) { setAnswer(saved.answer); setGrade(saved.grade); } }, [saved]);
  useEffect(() => () => controller.current?.abort(), []);

  async function assess() {
    if (pending || !answer.trim()) return;
    setPending(true); setError(''); setGrade(null);
    const abort = new AbortController(); controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 20000);
    try {
      const response = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'reflection', lessonId: lesson.id, input: answer.trim() }), signal: abort.signal });
      if (response.status === 429) throw new Error('Too many requests. Wait a minute, then try again.');
      if (!response.headers.get('Content-Type')?.includes('application/json')) throw new Error('Couldn’t get feedback. Try again in a moment.');
      const payload = await response.json() as { grade?: unknown; error?: string };
      if (!response.ok) throw new Error(payload.error || 'Couldn’t get feedback. Try again in a moment.');
      const result = parseReflectionGrade(payload.grade);
      if (!result) throw new Error('The feedback was incomplete. Try again.');
      setGrade(result);
      updateProgress(previous => recordReflection(previous, lesson.id, answer.trim(), result));
    } catch (caught) {
      if (!abort.signal.aborted || controller.current === abort) setError(caught instanceof Error && caught.name !== 'AbortError' ? caught.message : 'Feedback took too long. Try again.');
    } finally { clearTimeout(timeout); setPending(false); }
  }

  return <details className="reflection"><summary>A moment to reflect</summary>
    <p id={`${id}-question`}>{lesson.reflection}</p>
    <form onSubmit={event => { event.preventDefault(); void assess(); }}>
      <label className="reflection-label" htmlFor={`${id}-answer`}>Your answer</label>
      <textarea id={`${id}-answer`} aria-describedby={`${id}-question`} rows={5} maxLength={1600} required disabled={pending} value={answer} placeholder="Explain what you think and why." onChange={event => { edited.current = true; setAnswer(event.target.value); setGrade(null); setError(''); }} />
      <div className="reflection-actions"><button className="button secondary" type="submit" disabled={pending || !answer.trim()}>{pending ? 'Reading your answer…' : 'Check my reflection'}<Icon name="note" size={20} /></button><span className="small muted">{answer.length} / 1,600</span></div>
    </form>
    <details className="reflection-rubric"><summary>How your answer is scored</summary><p>Each area earns 0, 1, or 2 points: missing, partly explained, or clearly explained.</p><ul>{reflectionRubric.map(item => <li key={item.label}><strong>{item.label}.</strong> {item.description}</li>)}</ul></details>
    <div aria-live="polite" aria-busy={pending}>
      {error && <p className="notice reflection-error">{error}</p>}
      {grade && <section className="reflection-feedback" aria-label="Reflection feedback"><div className="reflection-score"><h3>Reflection score: {grade.score} of 6</h3><span className="small muted">Gemini feedback</span></div><p>{grade.feedback}</p><ul>{grade.criteria.map((item, index) => <li key={reflectionRubric[index].label}><div><strong>{reflectionRubric[index].label}</strong><span>{item.score} / 2</span></div><p>{item.feedback}</p></li>)}</ul><p><strong>Try this next:</strong> {grade.nextStep}</p></section>}
    </div>
  </details>;
}
