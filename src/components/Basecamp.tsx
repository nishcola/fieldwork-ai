import { useState } from 'react';
import { buyPlot, deriveProgress, plots, setBanner } from '../lib/progress';
import { updateProgress, useProgress } from '../lib/useProgress';
import CampScene from './CampScene';

export default function Basecamp() {
  const {progress}=useProgress();
  const state=deriveProgress(progress);
  const [selected,setSelected]=useState<string>(plots[0].id);
  const plot=plots.find(item=>item.id===selected)!;
  const level:number=progress.camp[plot.id]?.level??0;
  return <>
    <div className="camp-header"><div><p className="eyebrow">Your expedition home</p><h2>Build your basecamp.</h2></div><strong className="supply-counter">◈ {state.supplies} supplies</strong></div>
    <div className="camp-layout">
      <CampScene camp={progress.camp} stars={state.stars} selected={selected} onSelect={setSelected}/>
      <aside className="camp-panel"><div className="camp-panel-content" key={plot.id}>
        <p className="eyebrow">Plot {plots.indexOf(plot)+1} of 6</p><h3>{plot.title}</h3><p>{plot.description}</p>
        <p className="camp-state">{level===0?'Empty plot':level===1?'Built':'Upgraded'}</p>
        <p>{level===0?'Build for 10 supplies.':level===1?'Upgrade for 30 supplies.':'Your building is fully upgraded.'}</p>
        {level<2?<button className="button" type="button" disabled={state.supplies<(level===0?10:30)} onClick={()=>updateProgress(previous=>buyPlot(previous,plot.id))}>{level===0?'Build':'Upgrade'} {plot.title}</button>:<fieldset className="banner-chooser"><legend>Banner color</legend><button type="button" aria-pressed={progress.camp[plot.id]?.banner===0} onClick={()=>updateProgress(previous=>setBanner(previous,plot.id,0))}>Saffron</button><button type="button" aria-pressed={progress.camp[plot.id]?.banner===1} onClick={()=>updateProgress(previous=>setBanner(previous,plot.id,1))}>Blue</button></fieldset>}
        {level>0&&<a className="text-link" href={plot.destination}>Go to {plot.title} →</a>}
        {state.stars===36&&<p className="camp-banner">★ Master Explorer banner unlocked</p>}
      </div></aside>
    </div>
    <div className="camp-directory"><h2>Choose a plot</h2>{plots.map(item=><button type="button" key={item.id} aria-pressed={selected===item.id} onClick={()=>setSelected(item.id)}>{item.title}<span>{progress.camp[item.id]?.level===2?'Upgraded':progress.camp[item.id]?'Built':'Empty'}</span></button>)}</div>
  </>;
}
