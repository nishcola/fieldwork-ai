import type { CSSProperties } from 'react';
import { plots, type Progress } from '../lib/progress';

type PlotId = typeof plots[number]['id'];
const positions = [{x:220,y:215},{x:600,y:205},{x:980,y:215},{x:220,y:510},{x:600,y:520},{x:980,y:510}];
const mobilePositions = [{x:100,y:135},{x:300,y:135},{x:100,y:375},{x:300,y:375},{x:100,y:615},{x:300,y:615}];

function Pine({x,y,scale=1}:{x:number;y:number;scale?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cy="22" rx="23" ry="8" fill="#365c4420"/>
    <path d="M0 17v-48" stroke="#766044" strokeWidth="7"/>
    <path d="M0-77 27-28H15l20 35H-35l20-35h-12Z" fill="#547b57"/>
    <path d="M0-77v84h-35l20-35h-12Z" fill="#365e49"/>
  </g>;
}

function Planting({x,y,scale=1}:{x:number;y:number;scale?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cy="12" rx="36" ry="11" fill="#426c5420"/>
    <path d="M-31 7q-9-23 11-22 3-24 23-13 18-13 22 11 22 0 15 24Z" fill="#6e9564"/>
    <path d="m-12 2 2-19m15 19 7-22" stroke="#4f7954" strokeWidth="3"/>
    <circle cx="-20" cy="-4" r="4" fill="#eecb76"/><circle cx="14" cy="-9" r="4" fill="#f3e9c2"/>
  </g>;
}

function Building({id,level,banner}:{id:PlotId;level:1|2;banner:0|1}) {
  const upgraded=level===2;
  const flagAnchor:Record<PlotId,[number,number]>={'discovery-tent':[-29,-65],'model-yard':[0,-70],'prompt-workshop':[0,-64],'evidence-observatory':[-5,-87],'research-library':[0,-92],'exhibition-pavilion':[0,-91]};
  const [flagX,flagY]=flagAnchor[id];
  let structure;
  switch(id) {
    case 'discovery-tent': structure=<>
      {upgraded&&<><path d="M-87 31-113 59m190-30 34 30" stroke="#94714b" strokeWidth="3"/><path d="M-117 60v-15m230 15v-15" stroke="#6b5b3f" strokeWidth="4"/><path d="m-61-49-41 54h30" fill="#a0ac76" stroke="#52664a" strokeWidth="3"/></>}
      <path d="M-91 42-29-65 62 42Z" fill="#e7c67f" stroke="#6a6548" strokeWidth="4"/>
      <path d="m-29-65 74 2 64 105H62Z" fill="#bd965b" stroke="#6a6548" strokeWidth="4"/>
      <path d="M-29-65 62 42H-91Z" fill="#e9cf96"/>
      <path d="m-29-31 42 73h-75Z" fill="#425d48"/>
      <path d="m-29-31-5 73h-28Z" fill="#f1dca6"/><path d="m-29-31 5 73h37Z" fill="#d7b76e"/>
      <path d="M-102 45H116M-29-76v18" stroke="#6b6045" strokeWidth="4"/>
      <rect x="59" y="-9" width="20" height="17" rx="3" fill="#e3c481" stroke="#6a6548" strokeWidth="3"/>
      {upgraded&&<><path d="m-70 42-14 25h43l11-25" fill="#a7b98c" stroke="#52664a" strokeWidth="3"/><path d="M-53 50v16" stroke="#52664a" strokeWidth="3"/></>}
    </>;break;
    case 'model-yard': structure=<>
      <path d="m-103-17 54-33 149 34-49 37Z" fill="#d3c69c" stroke="#74805b" strokeWidth="3"/>
      <path d="M-100-17v61m47-42v58M98-16v60M51 18v42M-100 7l47 19m-47 5 47 19m151-43-47 19m47 5-47 19" fill="none" stroke="#8b7750" strokeWidth="6"/>
      <path d="M-20-60v98m65-83v98" stroke="#536849" strokeWidth="7"/>
      <path d="m-40-79 109 23v65L-40-14Z" fill="#3f695d" stroke="#345448" strokeWidth="4"/>
      <path d="m-27-64 82 17v39l-82-17Z" fill="#d6e7d1"/>
      <path d="m-17-29 20-19 16 20 19-9" fill="none" stroke="#7b9a78" strokeWidth="3"/>
      <circle cx="-16" cy="-45" r="5" fill="#3f7b92"/><circle cx="4" cy="-33" r="5" fill="#b48a35"/><circle cx="35" cy="-19" r="5" fill="#3f7b92"/>
      <path d="m-74 19 29 7v26l-29-6Z" fill="#a78a5d" stroke="#746748" strokeWidth="3"/>
      {upgraded&&<><path d="M83-4v-58m-14 7 14-15 15 15" fill="none" stroke="#4c6353" strokeWidth="4"/><rect x="-15" y="25" width="45" height="24" rx="4" fill="#e4d5ac" stroke="#52664a" strokeWidth="3"/><circle cx="-3" cy="37" r="5" fill="#5c9290"/><path d="M10 33h12m-12 7h8" stroke="#6b7b58" strokeWidth="3"/></>}
    </>;break;
    case 'prompt-workshop': structure=<>
      <path d="M-86-43H72V46H-86Z" fill="#c29462" stroke="#685b43" strokeWidth="4"/>
      <path d="M-87-43H72V-8H-87m0 26H72" fill="none" stroke="#ac7f50" strokeWidth="4"/>
      <path d="m-103-42 9-32 180 17 11 29Z" fill="#5c7b65" stroke="#405d4c" strokeWidth="4"/>
      <path d="M47-63v-36h19v37" fill="#a2795d" stroke="#685b43" strokeWidth="4"/>
      <rect x="-67" y="-24" width="45" height="33" rx="3" fill="#c9d9cb" stroke="#685b43" strokeWidth="4"/>
      <path d="M-45-24V9m-22-17h45" stroke="#685b43" strokeWidth="3"/>
      <path d="M5 46V-21h37v67" fill="#6b7754" stroke="#685b43" strokeWidth="4"/>
      <rect x="19" y="-11" width="14" height="25" rx="2" fill="#e4d0a2"/><path d="M22-3h8m-8 6h6" stroke="#8e7751" strokeWidth="2"/>
      <path d="M-113 37h56m-50 0v24m44-24v24" stroke="#796345" strokeWidth="6"/>
      <path d="M-98 31v-14m-6 3h12m15 8 11-13" stroke="#536b5b" strokeWidth="4"/>
      {upgraded&&<><path d="M54 11h53v31H54Z" fill="#b18b5d" stroke="#685b43" strokeWidth="3"/><path d="M50 9h61M62 43v17m36-17v17" stroke="#685b43" strokeWidth="5"/><path d="M-105-24h83v13h-83Z" fill="#d1b270"/><path d="M-104-11V30" stroke="#685b43" strokeWidth="4"/></>}
    </>;break;
    case 'evidence-observatory': structure=<>
      <path d="M-65-14H65v58H-65Z" fill="#d4d6bd" stroke="#4b6258" strokeWidth="4"/>
      <path d="M-75-12a75 75 0 0 1 150 0Z" fill="#6f9a9a" stroke="#4b6258" strokeWidth="4"/>
      <path d="M-5-86c-34 13-47 35-47 74m43-74c24 15 34 39 34 74" fill="none" stroke="#507a7b" strokeWidth="4"/>
      <path d="m-3-54 61-43 13 21L7-35Z" fill="#e0dcc3" stroke="#4b6258" strokeWidth="4"/>
      <path d="m58-97 13 21m-49-4 13 21" stroke="#4b6258" strokeWidth="7"/>
      <path d="M-16 44V4q16-20 32 0v40" fill="#637d72" stroke="#4b6258" strokeWidth="3"/>
      <circle cx="-43" cy="12" r="10" fill="#8ab9bc" stroke="#4b6258" strokeWidth="3"/>
      {upgraded&&<><path d="M85 46V-10m-14 57 14-25 15 25" stroke="#4b6258" strokeWidth="4"/><circle cx="85" cy="-18" r="16" fill="#e1d29c" stroke="#4b6258" strokeWidth="3"/><path d="M85-28v20m-10-10h20" stroke="#b58b3d" strokeWidth="3"/><path d="M-61 31H-28m56 0h33" stroke="#9da88d" strokeWidth="4"/></>}
    </>;break;
    case 'research-library': structure=<>
      <path d="M-92-37H92v82H-92Z" fill="#e2d7b6" stroke="#5a654e" strokeWidth="4"/>
      <path d="m-107-37 107-55 107 55Z" fill="#587660" stroke="#405d4c" strokeWidth="4"/>
      <path d="M-96 45H96m-105 12h218" stroke="#a29e7a" strokeWidth="8"/>
      <path d="M-78-25v65m44-65v65m68-65v65m44-65v65" stroke="#c0b68e" strokeWidth="10"/>
      <path d="M-17 44V1a17 17 0 0 1 34 0v43" fill="#536c55"/>
      <path d="M-66 0h23v24h-23Zm109 0h23v24H43Z" fill="#92b5ac"/>
      <path d="M-18-57q10-8 18-1 8-7 18 1v18q-10-6-18 0-8-6-18 0Z" fill="#ecd7a0" stroke="#d7bd7b" strokeWidth="2"/><path d="M0-58v19" stroke="#7b805c" strokeWidth="2"/>
      {upgraded&&<><path d="M93 14h25v33H93Z" fill="#b59561" stroke="#5a654e" strokeWidth="3"/><path d="M99 18v22m7-22v22m6-22v22" stroke="#5c7d72" strokeWidth="4"/><circle cx="99" cy="52" r="5" fill="#5a654e"/><circle cx="113" cy="52" r="5" fill="#5a654e"/><path d="M-63-8v33M62-8v33" stroke="#5a654e" strokeWidth="3"/></>}
    </>;break;
    case 'exhibition-pavilion': structure=<>
      <path d="M-96 48H96l-13-18H-83Z" fill="#c8b789" stroke="#827654" strokeWidth="3"/>
      <path d="M-75-21v61M75-21v61M0-62v95" stroke="#796b4a" strokeWidth="7"/>
      <path d="M-106-19Q-35-44 0-91q35 47 106 72-20 19-40 0-22 20-44 0-22 20-44 0-22 20-44 0-20 19-40 0Z" fill="#ecdcac" stroke="#7c7955" strokeWidth="4"/>
      <path d="M0-91Q-19-48-22-19m22-72q19 43 22 72" stroke="#c9955f" strokeWidth="12" fill="none"/>
      <path d="M-77 2Q0 26 77 2" fill="none" stroke="#6c7755" strokeWidth="2"/>
      <path d="m-65 5 12 3-8 13Zm28 6 12 2-8 13Zm28 3H3l-5 13Zm28-1 12-2-4 14Zm28-5 12-3-2 14Z" fill="#8eaa91"/>
      <path d="M-38 14h28v25h-28Zm48 0h28v25H10Z" fill="#f1ead1" stroke="#7c7955" strokeWidth="3"/>
      <path d="m-33 32 7-10 9 10m33-7h16m-16 7h11" stroke="#73998b" strokeWidth="3" fill="none"/>
      {upgraded&&<><path d="M-103 44V-1m206 45V-1" stroke="#796b4a" strokeWidth="4"/><path d="M-103 0h24l-8 13h-16Zm206 0H79l8 13h16Z" fill="#b78c43"/></>}
    </>;break;
  }
  return <g className="camp-structure" data-building={id} data-level={level} key={`${id}-${level}`} strokeLinecap="round" strokeLinejoin="round">
    {structure}
    {upgraded&&<g transform={`translate(${flagX} ${flagY})`}><path d="M0 0v-36" stroke="#53634c" strokeWidth="3"/><path d="M0-36h27l-8 14H0Z" fill={banner===1?'#346e8c':'#c4933c'}/></g>}
  </g>;
}

function Landscape({mobile,camp,stars}:{mobile:boolean;camp:Progress['camp'];stars:number}) {
  const width=mobile?400:1200,height=mobile?800:720;
  const places=mobile?mobilePositions:positions;
  const groundId=mobile?'camp-ground-portrait':'camp-ground-landscape';
  return <svg className={mobile?'camp-mobile-scene':'camp-landscape'} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
    <defs><linearGradient id={groundId} x2="0" y2="1"><stop stopColor="#d8e4c9"/><stop offset="1" stopColor="#b0cba3"/></linearGradient><pattern id={`${groundId}-grass`} width="64" height="60" patternUnits="userSpaceOnUse"><path d="m8 30 3-5m29 23 3-7" stroke="#8baa7d" strokeWidth="2" opacity=".55"/></pattern></defs>
    <rect width={width} height={height} fill={`url(#${groundId})`}/><rect width={width} height={height} fill={`url(#${groundId}-grass)`}/>
    {mobile?<>
      <path d="M178 0Q250 110 202 230T201 477T197 800" fill="none" stroke="#d5c59a" strokeWidth="44"/>
      <path d="M178 0Q250 110 202 230T201 477T197 800" fill="none" stroke="#f0e2b9" strokeWidth="32"/>
      <path d="M-20 765Q180 706 420 779" fill="none" stroke="#86ae9d" strokeWidth="48"/><path d="M-20 770Q180 719 420 784" fill="none" stroke="#8ebcb7" strokeWidth="30"/>
      {[{x:28,y:66,scale:.7},{x:370,y:65,scale:.9},{x:26,y:317,scale:.55},{x:376,y:535,scale:.7},{x:31,y:739,scale:.6},{x:369,y:744,scale:.6}].map((p,i)=><Pine key={i} {...p}/>)}
      <Planting x={48} y={476} scale={.6}/><Planting x={353} y={271} scale={.65}/><Planting x={339} y={740} scale={.6}/>
    </>:<>
      <path d="M-35 116Q235 4 513 79t720-21M-31 607Q270 555 573 650t674-56" fill="none" stroke="#a8bf94" strokeWidth="3" opacity=".55"/>
      <path d="M-35 398Q178 279 420 356t425 10 390-75" fill="none" stroke="#d6c79d" strokeWidth="60"/>
      <path d="M-35 398Q178 279 420 356t425 10 390-75" fill="none" stroke="#f3e6c2" strokeWidth="43"/>
      {positions.map((p,i)=><path key={i} d={`M${p.x} ${p.y+50}Q${p.x+20} ${i<3?340:410} ${p.x} ${i<3?345:380}`} stroke="#eadcb2" strokeWidth="20" fill="none"/>)}
      <path d="M-25 650Q296 585 596 657t640-14" fill="none" stroke="#80a98f" strokeWidth="72"/>
      <path d="M-25 657Q296 598 596 666t640-15" fill="none" stroke="#8bb9b4" strokeWidth="47"/>
      <path d="m52 652 59-7m627 37 69-2m220-12 79-12" stroke="#bdd5c4" strokeWidth="4" strokeLinecap="round"/>
      {[{x:43,y:104,scale:1.15},{x:99,y:77,scale:.85},{x:147,y:106,scale:.7},{x:1121,y:104,scale:1.1},{x:1170,y:68,scale:.8},{x:1070,y:73,scale:.65},{x:43,y:547,scale:.9},{x:91,y:581,scale:.7},{x:1157,y:530,scale:1},{x:1107,y:577,scale:.65},{x:39,y:739,scale:.8},{x:1158,y:744,scale:1.05}].map((p,i)=><Pine key={i} {...p}/>)}
      {[{x:68,y:209},{x:1139,y:203},{x:415,y:101},{x:793,y:99},{x:73,y:419},{x:1124,y:410},{x:404,y:575},{x:818,y:577}].map((p,i)=><Planting key={i} {...p}/>)}
      <g transform="translate(583 665) rotate(6)"><path d="M-38-28v55m76-55v55" stroke="#846c48" strokeWidth="5"/><path d="M-35-21H35v36h-70Z" fill="#b69b6a" stroke="#846c48" strokeWidth="3"/><path d="M-20-21v36M0-21v36m20-36v36" stroke="#8e7951" strokeWidth="2"/></g>
      <g transform="translate(610 90)"><ellipse cy="18" rx="45" ry="13" fill="#6e885b25"/><path d="m-24 11 10-29h27l19 29Z" fill="#9ca78c"/><path d="m-14-18 7 29h-17Z" fill="#83967e"/><path d="m9 15 6-11h18l9 11Z" fill="#8fa080"/></g>
    </>}
    {places.map((point,i)=>{
      const plot=plots[i],built=camp[plot.id];
      return <g key={plot.id} transform={`translate(${point.x} ${point.y}) scale(${mobile ? 0.67 : 1})`}>
        <ellipse cy="53" rx="111" ry="28" fill="#4d745b" opacity=".18"/>
        {built?<Building id={plot.id} level={built.level} banner={built.banner}/>:<g className="camp-empty-plot"><ellipse cy="20" rx="82" ry="36" fill="#dacda4" stroke="#859c70" strokeWidth="3" strokeDasharray="9 7"/><path d="M-63 19V-8m126 27V-8" stroke="#8b7651" strokeWidth="5"/><path d="m-29 19 29-20 29 20m-29-20v41" fill="none" stroke="#aeaa7c" strokeWidth="3"/></g>}
      </g>;
    })}
    {stars===36&&<g transform={mobile?'translate(200 285) scale(.7)':'translate(595 389)'}><path d="M0 27V-54" stroke="#52654b" strokeWidth="5"/><path d="M0-54h65L51-18H0Z" fill="#d6b45f"/><text x="9" y="-29" fill="#365242" fontSize="18" fontWeight="bold">36★</text></g>}
  </svg>;
}

export default function CampScene({camp,stars,selected,onSelect}:{camp:Progress['camp'];stars:number;selected:string;onSelect:(id:string)=>void}) {
  return <div className="camp-scene" role="group" aria-label="Six basecamp building plots">
    <Landscape mobile={false} camp={camp} stars={stars}/><Landscape mobile camp={camp} stars={stars}/>
    {plots.map((plot,i)=>{
      const point=positions[i],phone=mobilePositions[i];
      const location={left:`${point.x/12}%`,top:`${(point.y+91)/720*100}%`,'--camp-phone-x':`${phone.x/4}%`,'--camp-phone-y':`${(phone.y+73)/8}%`} as CSSProperties;
      return <button type="button" className={`camp-pin ${selected===plot.id?'selected':''}`} style={location} key={plot.id} aria-pressed={selected===plot.id} aria-label={`${plot.title}, ${camp[plot.id]?.level===2?'upgraded':camp[plot.id]?'built':'empty plot'}`} onClick={()=>onSelect(plot.id)}><span className="camp-pin-number">{i+1}</span><span>{plot.title}</span></button>;
    })}
  </div>;
}
