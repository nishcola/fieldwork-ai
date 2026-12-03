import { useEffect, useId, useRef, useState } from 'react';
import { assemblePrompt, gardenPromptDefaults, promptCharacterLimit, validatePrompt, type PromptFields } from '../data/promptExercise';
import Icon from './Icon';

export default function PromptLab({lessonId,onComplete}:{lessonId:string;onComplete:()=>void}) {
  const id=useId();
  const [fields,setFields]=useState<PromptFields>({...gardenPromptDefaults});
  const [built,setBuilt]=useState('');
  const [compared,setCompared]=useState(false);
  const [pending,setPending]=useState(false);
  const [answer,setAnswer]=useState('');
  const [buildError,setBuildError]=useState('');
  const [requestError,setRequestError]=useState('');
  const [copyStatus,setCopyStatus]=useState('');
  const controller=useRef<AbortController|null>(null);
  const length=assemblePrompt(fields).length;
  useEffect(()=>()=>controller.current?.abort(),[]);

  function edit(key:keyof PromptFields,value:string) {
    setFields(previous=>({...previous,[key]:value}));
    setBuilt('');setAnswer('');setBuildError('');setRequestError('');setCopyStatus('');
  }
  function build() {
    const result=validatePrompt(fields);
    if(result.error){setBuildError(result.error);setBuilt('');return;}
    setBuildError('');setRequestError('');setCopyStatus('');setBuilt(result.prompt);
    if(compared)onComplete();
  }
  async function live() {
    if(pending||!built)return;
    setPending(true);setRequestError('');setAnswer('');
    const abort=new AbortController();controller.current=abort;
    const timeout=setTimeout(()=>abort.abort(),20000);
    try {
      const response=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lessonId,input:built}),signal:abort.signal});
      if(response.status===429)throw new Error('Too many requests. Wait a minute, then try again.');
      if(!response.headers.get('Content-Type')?.includes('application/json'))throw new Error('Live AI is unavailable right now. Try again later or compare the example responses.');
      const payload:unknown=await response.json();
      const result=payload&&typeof payload==='object'?payload as Record<string,unknown>:{};
      if(!response.ok||typeof result.answer!=='string'||!result.answer.trim())throw new Error(typeof result.error==='string'?result.error:'Live AI is unavailable right now. Try again later or compare the example responses.');
      setAnswer(result.answer);
    } catch(error) {
      setRequestError(error instanceof TypeError?'Couldn’t reach the AI service. Check your connection and try again.':error instanceof Error&&error.name!=='AbortError'?error.message:'AI took too long to respond. Try again or compare the examples.');
    } finally {clearTimeout(timeout);setPending(false);}
  }

  return <div className="prompt-lab">
    <p className="prompt-start">A made-up garden project is filled in for you, including the draft. Try it as it is, or change the fields. Everything below goes into your prompt.</p>
    <form onSubmit={event=>{event.preventDefault();build();}}>
      <div className="prompt-fields">{(Object.entries(fields) as [keyof PromptFields,string][]).map(([key,value])=><label className={key==='Draft outline'?'prompt-draft':undefined} key={key}>{key}<textarea rows={key==='Draft outline'?5:3} maxLength={key==='Draft outline'?600:350} disabled={pending} required value={value} onChange={event=>edit(key,event.target.value)}/></label>)}</div>
      <div className="prompt-build-actions"><button className="button" disabled={pending} type="submit">Build my prompt<Icon name="note"/></button><span className={`small ${length>promptCharacterLimit?'error-text':'muted'}`}>{length.toLocaleString('en-US')} / {promptCharacterLimit.toLocaleString('en-US')} characters</span></div>
      {buildError&&<p className="error-text prompt-build-error" role="alert">{buildError}</p>}
    </form>
    {built&&<section className="built-prompt"><h4>Your prompt</h4><pre>{built}</pre><button className="text-button" onClick={async()=>{try{await navigator.clipboard.writeText(built);setCopyStatus('Prompt copied.');}catch{setCopyStatus('Select the prompt text above and copy it manually.');}}}>Copy prompt</button><span role="status">{copyStatus}</span></section>}
    <details className="comparison" onToggle={event=>{if(event.currentTarget.open){setCompared(true);if(built)onComplete();}}}>
      <summary>Compare two example responses</summary><p className="small">These written examples use the garden draft above. Notice whether the feedback gives you something specific to work on.</p>
      <div className="response-pair"><div><h4>A vague response</h4><p>“Everyone wants the garden. It will save lots of money. You should build it immediately.”</p><p className="small">This response makes claims about everyone and about money without checking the evidence.</p></div><div><h4>A response that uses the draft</h4><p>“Your outline proposes two herb beds. Where would you put them, and how would you check the light? Who could water them during school breaks? What would you need to price before asking for permission?”</p><p className="small">These questions use details from the draft and point to decisions you still need to make. They do not invent a budget.</p></div></div>
    </details>
    <section className="live-extension" aria-labelledby={`${id}-live-title`}>
      <h4 id={`${id}-live-title`}>Try with live AI</h4>
      <button className="button secondary" disabled={!built||pending} onClick={()=>void live()}>{pending?'Waiting for a response…':'Try with live AI'}<Icon name="flask"/></button>
      {!built&&<p className="live-hint">Build a prompt to try it.</p>}
      <div aria-live="polite" aria-busy={pending}>{requestError&&<p className="notice">{requestError}</p>}{answer&&<div className="generated-response"><p className="small"><strong>Live AI response. Verify before using.</strong></p><p className="preserve-lines">{answer}</p></div>}</div>
    </section>
  </div>;
}
