import { useId, useState } from 'react';
import type { Question } from '../data/course';
import Icon from './Icon';

export default function Quiz({ questions, onResult, single = false }: { questions: Question[]; onResult: (score: number) => void; single?: boolean }) {
  const id = useId();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [missing, setMissing] = useState(false);
  const correct = questions.filter((question, index) => answers[index] === question.correct).length;
  const score = Math.round(correct / questions.length * 100);
  return <form className="quiz" onSubmit={event => { event.preventDefault(); if (Object.keys(answers).length < questions.length) { setMissing(true); const unanswered = questions.findIndex((_question, index) => answers[index] === undefined); event.currentTarget.querySelectorAll('fieldset')[unanswered]?.querySelector('input')?.focus(); return; } setMissing(false); setSubmitted(true); onResult(score); }}>
    {questions.map((question, index) => <fieldset key={question.question}><legend>{!single && <span className="question-number">{index + 1}.</span>} {question.question}</legend>
      <div className="answer-options">{question.options.map((option, optionIndex) => <label className={`answer-option ${submitted && answers[index] === optionIndex ? (optionIndex === question.correct ? 'correct' : 'incorrect') : ''}`} key={option}>
        <input type="radio" name={`${id}-${index}`} value={optionIndex} checked={answers[index] === optionIndex} onChange={() => { setAnswers(previous => ({ ...previous, [index]: optionIndex })); setSubmitted(false); setMissing(false); }} /><span>{option}</span>
      </label>)}</div>
      {submitted && <p className={`answer-feedback ${answers[index] === question.correct ? 'correct' : 'incorrect'}`}><strong>{answers[index] === question.correct ? 'That’s it.' : 'Take another look.'}</strong> {question.explanation}</p>}
    </fieldset>)}
    <div aria-live="polite">{missing && <p className="error-text">Choose an answer for every question, then check your work.</p>}{submitted && <p className="quiz-result">{single ? (score === 100 ? 'Knowledge check complete.' : 'Try again when you are ready.') : `${correct} of ${questions.length} correct. Your score: ${score}%. ${score >= 80 ? 'Assessment passed.' : 'Review the explanations and try again. You need 80% to pass.'}`}</p>}</div>
    <button className="button" type="submit">{submitted ? 'Check again' : single ? 'Check my answer' : 'Check my work'}<Icon name="check" size={20} /></button>
  </form>;
}
