import { lessons, modules, moduleLessons } from '../data/course';
import { missions, regions, regionMissions, type RegionId } from '../data/game';
import { parseReflectionGrade, type ReflectionGrade, type SavedReflection } from './reflection';

export interface Progress {
  version: 2; activities: string[]; checks: string[]; quizBest: Record<string,number>; capstoneBest: number;
  lastLessonId: string | null; reflections: Record<string,SavedReflection>;
  goals: Record<string,number[]>; trialBest: Record<string,number>; openDayBest: number;
  camp: Record<string,{level:1|2;banner:0|1}>; legacyXp: number; legacyBadges: string[]; legacyFinalEarned: boolean;
}
export const STORAGE_KEY='fieldwork-ai.progress.v2';
export const LEGACY_KEY='fieldwork-ai.progress.v1';
export const plots=[
  {id:'discovery-tent',title:'Discovery Tent',destination:'/learn/understand-ai/rules-and-patterns/',description:'Patterns and rules'},
  {id:'model-yard',title:'Model Yard',destination:'/learn/understand-ai/learning-from-data/',description:'Classifier experiments'},
  {id:'prompt-workshop',title:'Prompt Workshop',destination:'/learn/work-with-ai/build-a-prompt/',description:'Prompts and live AI'},
  {id:'evidence-observatory',title:'Evidence Observatory',destination:'/missions/source-detective/',description:'Claims and sources'},
  {id:'research-library',title:'Research Library',destination:'/resources/',description:'Tools and field notes'},
  {id:'exhibition-pavilion',title:'Exhibition Pavilion',destination:'/expedition/',description:'The Open Day exhibit'},
] as const;
export const freshProgress=():Progress=>({version:2,activities:[],checks:[],quizBest:{},capstoneBest:0,lastLessonId:null,reflections:{},goals:{},trialBest:{},openDayBest:0,camp:{},legacyXp:0,legacyBadges:[],legacyFinalEarned:false});
const ids=new Set(missions.map(m=>m.id));
const score=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)?Math.min(100,Math.max(0,n)):0;
const validIds=(v:unknown):string[]=>Array.isArray(v)?[...new Set(v.filter((x):x is string=>typeof x==='string'&&ids.has(x)))]:[];
function fields(raw:Record<string,unknown>){
  const activities=validIds(raw.activities),checks=validIds(raw.checks),quizBest:Record<string,number>={};
  for(const m of modules) if(raw.quizBest&&typeof raw.quizBest==='object'&&Object.hasOwn(raw.quizBest,m.id))quizBest[m.id]=score((raw.quizBest as Record<string,unknown>)[m.id]);
  const reflections:Record<string,SavedReflection>={};
  for(const m of missions){const e=raw.reflections&&typeof raw.reflections==='object'?(raw.reflections as Record<string,SavedReflection>)[m.id]:undefined;const grade=parseReflectionGrade(e?.grade);if(grade&&typeof e?.answer==='string'&&e.answer.trim()&&e.answer.length<=1600)reflections[m.id]={answer:e.answer,grade};}
  return {activities,checks,quizBest,capstoneBest:score(raw.capstoneBest),lastLessonId:typeof raw.lastLessonId==='string'&&ids.has(raw.lastLessonId)?raw.lastLessonId:null,reflections};
}
export function migrateProgress(value:unknown):Progress{
  if(!value||typeof value!=='object'||(value as {version?:number}).version!==1)return freshProgress();
  const base=fields(value as Record<string,unknown>),goals:Record<string,number[]>={};
  for(const id of ids){const g=[base.activities.includes(id)?1:0,base.checks.includes(id)?2:0].filter(Boolean);if(g.length)goals[id]=g;}
  const completed=lessons.filter(l=>base.activities.includes(l.id)&&base.checks.includes(l.id)).map(l=>l.id);
  const badges=modules.filter(m=>moduleLessons(m.id).every(l=>completed.includes(l.id))&&(base.quizBest[m.id]||0)>=80);
  const legacyFinalEarned=badges.length===modules.length&&base.capstoneBest>=80;
  return {...freshProgress(),...base,goals,legacyBadges:badges.map(m=>m.id),legacyFinalEarned,legacyXp:badges.length*50+(legacyFinalEarned?100:0)};
}
export function sanitizeProgress(value:unknown):Progress{
  if(value&&typeof value==='object'&&(value as {version?:number}).version===1)return migrateProgress(value);
  if(!value||typeof value!=='object'||(value as {version?:number}).version!==2)return freshProgress();
  const raw=value as Record<string,unknown>,base=fields(raw),goals:Record<string,number[]>={},trialBest:Record<string,number>={},camp:Progress['camp']={};
  for(const id of ids){const g=raw.goals&&typeof raw.goals==='object'?(raw.goals as Record<string,unknown>)[id]:undefined;const normalized=[...new Set([...(Array.isArray(g)?g.filter(n=>n===1||n===2||n===3):[]),...(base.activities.includes(id)?[1]:[]),...(base.checks.includes(id)?[2]:[])])];if(normalized.length)goals[id]=normalized;}
  for(const r of regions)if(raw.trialBest&&typeof raw.trialBest==='object'&&Object.hasOwn(raw.trialBest,r.id))trialBest[r.id]=score((raw.trialBest as Record<string,unknown>)[r.id]);
  if(raw.camp&&typeof raw.camp==='object')for(const p of plots){const c=(raw.camp as Record<string,{level?:number;banner?:number}>)[p.id];if(c&&(c.level===1||c.level===2))camp[p.id]={level:c.level,banner:c.banner===1?1:0};}
  const legacyXp=typeof raw.legacyXp==='number'&&Number.isFinite(raw.legacyXp)?Math.min(250,Math.max(0,raw.legacyXp)):0;
  const legacyBadges=Array.isArray(raw.legacyBadges)?[...new Set(raw.legacyBadges.filter((id):id is string=>typeof id==='string'&&modules.some(m=>m.id===id)))]:[];
  const legacyFinalEarned=raw.legacyFinalEarned===true;
  const result={...freshProgress(),...base,goals,trialBest,openDayBest:score(raw.openDayBest),camp,legacyXp,legacyBadges,legacyFinalEarned};
  if(Object.values(camp).reduce((n,c)=>n+(c.level===2?40:10),0)>deriveProgress({...result,camp:{}}).suppliesEarned)result.camp={};
  return result;
}
export function deriveProgress(p:Progress){
  const completed=missions.filter(m=>p.goals[m.id]?.includes(1)&&p.goals[m.id]?.includes(2)).map(m=>m.id);
  const badges:string[]=regions.filter(r=>regionMissions(r.id).every(m=>completed.includes(m.id))&&(p.trialBest[r.id]||0)>=80).map(r=>r.id);
  const capstoneEarned=badges.length===4&&p.openDayBest>=80;
  const suppliesEarned=completed.length*10+badges.length*20+(capstoneEarned?40:0);
  const spent=plots.reduce((n,plot)=>n+(p.camp[plot.id]?.level===2?40:p.camp[plot.id]?.level===1?10:0),0);
  const campaignXp=completed.length*20+badges.length*50+(capstoneEarned?100:0);
  return {completed,badges,capstoneEarned,xp:campaignXp+p.legacyXp,campaignXp,suppliesEarned,supplies:Math.max(0,suppliesEarned-spent),stars:missions.reduce((n,m)=>n+(p.goals[m.id]?.length||0),0),next:missions.find(m=>!completed.includes(m.id))};
}
export function recordGoal(p:Progress,id:string,goal:1|2|3):Progress{
  if(!ids.has(id)||p.goals[id]?.includes(goal))return p;
  return {...p,goals:{...p.goals,[id]:[...(p.goals[id]||[]),goal]},activities:goal===1?[...new Set([...p.activities,id])]:p.activities,checks:goal===2?[...new Set([...p.checks,id])]:p.checks};
}
export const recordActivity=(p:Progress,id:string)=>recordGoal(p,id,1);
export const recordCheck=(p:Progress,id:string)=>recordGoal(p,id,2);
export function recordTrial(p:Progress,id:RegionId,value:number):Progress{return regions.some(r=>r.id===id)?{...p,trialBest:{...p.trialBest,[id]:Math.max(p.trialBest[id]||0,score(value))}}:p;}
export const recordOpenDay=(p:Progress,value:number):Progress=>({...p,openDayBest:Math.max(p.openDayBest,score(value))});
export function buyPlot(p:Progress,id:string):Progress{if(!plots.some(plot=>plot.id===id))return p;const level:number=p.camp[id]?.level??0;if(level===2||deriveProgress(p).supplies<(level===0?10:30))return p;return {...p,camp:{...p.camp,[id]:{level:(level+1) as 1|2,banner:p.camp[id]?.banner||0}}};}
export function setBanner(p:Progress,id:string,banner:0|1):Progress{if(p.camp[id]?.level!==2||!plots.some(plot=>plot.id===id))return p;return {...p,camp:{...p.camp,[id]:{level:2,banner}}};}
export function recordScore(p:Progress,id:string,value:number):Progress{if(id==='capstone')return {...p,capstoneBest:Math.max(p.capstoneBest,score(value))};if(!modules.some(m=>m.id===id))return p;return {...p,quizBest:{...p.quizBest,[id]:Math.max(p.quizBest[id]||0,score(value))}};}
export function recordReflection(p:Progress,id:string,answer:string,value:ReflectionGrade):Progress{const grade=parseReflectionGrade(value);if(!ids.has(id)||!answer.trim()||answer.length>1600||!grade)return p;return {...p,reflections:{...p.reflections,[id]:{answer:answer.trim(),grade}}};}
