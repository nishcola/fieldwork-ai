import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import lessons from '../../src/data/lessons.json' with {type:'json'};
import { missions as allMissions, missionUrl } from '../../src/data/game';
const missions=[...lessons.map(lesson=>({id:lesson.id})),{id:'test-the-model'},{id:'token-trail'},{id:'source-detective'}];
const regions=[{id:'understand-ai'},{id:'work-with-ai'},{id:'check-evidence'},{id:'use-ai-responsibly'}];
const trials: Record<string,number[]>={'understand-ai':[0,1,1,0,1],'work-with-ai':[1,1,0,1,0],'check-evidence':[0,0,0,1,0],'use-ai-responsibly':[0,1,0,1,2]};
const openDayQuestions=[1,1,1,1,2];
const freshProgress=()=>({version:2,activities:[],checks:[],quizBest:{},capstoneBest:0,lastLessonId:null,reflections:{},goals:{} as Record<string,number[]>,trialBest:{},openDayBest:0,camp:{},legacyXp:0});

const first='/learn/understand-ai/rules-and-patterns/';
async function solveCases(page: import('@playwright/test').Page, section: string, answers: number[]){const area=page.locator(section);for(let i=0;i<answers.length;i++){await area.getByRole('radio').nth(answers[i]).check();await area.getByRole('button',{name:'Check this case'}).click();if(i<answers.length-1)await area.getByRole('button',{name:'Next case →'}).click();else await area.getByRole('button',{name:'Collect star'}).click();}}

test('fresh mission, retry, reward, camp build, reload, and reset',async({page})=>{
 await page.goto(first);const activity=page.locator('.mission-stage').first();for(const [i,answer] of [0,1,2].entries())await activity.locator('.activity-task').nth(i).getByRole('radio').nth(answer).check();await activity.getByRole('button',{name:'Check my choices'}).click();
 const cases=page.locator('.mission-stage').nth(1);await cases.getByRole('radio').nth(1).check();await cases.getByRole('button',{name:'Check this case'}).click();await expect(cases.getByText('Not quite.')).toBeVisible();await solveCases(page,'.mission-stage:nth-of-type(2)',[0,1,2]);await expect(page.getByRole('heading',{name:'Mission complete!'})).toBeVisible();
 await page.getByRole('link',{name:'Visit basecamp'}).click();await expect(page.locator('.supply-counter').filter({hasText:'10 supplies'})).toBeVisible();await page.getByRole('button',{name:'Build Discovery Tent'}).click();await expect(page.locator('.supply-counter').filter({hasText:'0 supplies'})).toBeVisible();await page.reload();await page.getByRole('button',{name:'Basecamp'}).click();await expect(page.getByText('Built',{exact:true}).first()).toBeVisible();
 await page.goto('/notebook/');await expect(page.getByText('20 campaign XP')).toBeVisible();await page.getByRole('button',{name:'Reset progress'}).click();await page.getByRole('button',{name:'Reset everything'}).click();await expect(page.getByText('0 campaign XP')).toBeVisible();await page.reload();await expect(page.getByText('0 campaign XP')).toBeVisible();
});
test('new word predictor changes with context and completes its mission',async({page})=>{await page.goto('/missions/token-trail/');await expect(page.getByText('After “model”')).toBeVisible();await page.getByRole('button',{name:'source',exact:true}).click();await expect(page.getByText('After “source”')).toBeVisible();await page.getByRole('button',{name:'student',exact:true}).click();await expect(page.getByText('Experiment complete. You earned a star.')).toBeVisible();await solveCases(page,'.mission-stage:nth-of-type(2)',[0,1,0]);await expect(page.getByRole('heading',{name:'Mission complete!'})).toBeVisible();});
test('trials, final, and all buildings use exactly 240 supplies',async({page})=>{await page.goto('/');const p=freshProgress();for(const m of missions)p.goals[m.id]=[1,2];await page.evaluate(record=>localStorage.setItem('fieldwork-ai.progress.v2',JSON.stringify(record)),p);const run=async(answers:number[])=>{for(let i=0;i<5;i++){await page.locator('.trial-rounds').getByRole('radio').nth(answers[i]).check();await page.getByRole('button',{name:'Check round'}).click();await page.getByRole('button',{name:i===4?/Finish/:/Next/}).click();}};for(const r of regions){await page.goto(`/trials/${r.id}/`);await run(trials[r.id]);}await page.goto('/expedition/');await run(openDayQuestions);await expect(page.getByText('Final badge earned.',{exact:false})).toBeVisible();await page.goto('/explore/?view=camp');await expect(page.locator('.supply-counter').filter({hasText:'240 supplies'})).toBeVisible();for(const plot of ['Discovery Tent','Model Yard','Prompt Workshop','Evidence Observatory','Research Library','Exhibition Pavilion']){await page.getByRole('button',{name:new RegExp(`^${plot} Empty$`)}).click();await page.getByRole('button',{name:`Build ${plot}`}).click();await page.getByRole('button',{name:`Upgrade ${plot}`}).click();}await expect(page.locator('.supply-counter').filter({hasText:'0 supplies'})).toBeVisible();await page.goto('/notebook/');await expect(page.getByText('540 campaign XP')).toBeVisible();});
test('v1 migration preserves old earned credit and reflection',async({page})=>{await page.goto('/');const grade={score:6,criteria:[0,1,2].map(()=>({score:2,feedback:'Thoughtful explanation.'})),feedback:'Good reasoning.',nextStep:'Try another point.'};const p={version:1,activities:[missions[0].id],checks:[missions[0].id],quizBest:{},capstoneBest:0,lastLessonId:missions[0].id,reflections:{[missions[0].id]:{answer:'My saved reflection.',grade}}};await page.evaluate(record=>{localStorage.removeItem('fieldwork-ai.progress.v2');localStorage.setItem('fieldwork-ai.progress.v1',JSON.stringify(record));},p);await page.goto('/notebook/');await expect(page.getByText('20 campaign XP')).toBeVisible();await expect(page.getByText('10 supplies',{exact:false}).first()).toBeVisible();await expect(page.getByText('Saved reflections')).toBeVisible();expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('fieldwork-ai.progress.v2')!).version)).toBe(2);await page.getByRole('button',{name:'Reset progress'}).click();await page.getByRole('button',{name:'Reset everything'}).click();expect(await page.evaluate(()=>localStorage.getItem('fieldwork-ai.progress.v1'))).toBeNull();await expect(page.getByText('0 campaign XP')).toBeVisible();});
test('storage failure and AI outage leave puzzles usable',async({page})=>{await page.addInitScript(()=>Object.defineProperty(Storage.prototype,'setItem',{value(){throw new DOMException('Blocked','SecurityError')}}));await page.route('**/api/ai',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Feedback unavailable.'})}));await page.goto('/learn/work-with-ai/build-a-prompt/');await expect(page.getByText('Your progress is available for this session.')).toBeVisible();await page.getByRole('button',{name:'Build my prompt'}).click();await page.getByText('Compare two example responses',{exact:true}).click();await page.getByRole('button',{name:'Try with live AI'}).click();await expect(page.getByText('Feedback unavailable.')).toBeVisible();await expect(page.getByText('Experiment complete. You earned a star.')).toBeVisible();});
test('map proportions and accessible navigation across widths and themes',async({page})=>{test.setTimeout(90000);await page.emulateMedia({reducedMotion:'reduce'});for(const width of [320,390,793,1440,1920,2560,3440]){await page.setViewportSize({width,height:1050});await page.goto('/explore/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow ${width}`).toBe(true);if(width>760){const ratio=await page.locator('.world-scene').evaluate(el=>{const r=el.getBoundingClientRect();return r.width/r.height});expect(ratio).toBeCloseTo(1664/934,1);const map=await page.locator('.world-map').boundingBox();for(const pin of await page.locator('.world-pin').all()){const box=await pin.boundingBox();expect(box!.x).toBeGreaterThan(map!.x);expect(box!.x+box!.width).toBeLessThan(map!.x+map!.width);}}else await expect(page.getByRole('link',{name:'Source Detective'})).toBeVisible();}await page.setViewportSize({width:1440,height:900});await page.goto('/explore/');await page.evaluate(()=>{document.documentElement.style.zoom='2'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'200% zoom overflow').toBe(true);await page.evaluate(()=>{document.documentElement.style.zoom='1'});for(const theme of ['light','dark']){await page.goto('/explore/');const current=await page.locator('html').getAttribute('data-theme');if(current!==theme)await page.getByRole('button',{name:'Dark mode'}).click();for(const path of ['/explore/','/explore/?view=camp',first,'/missions/token-trail/','/trials/check-evidence/','/notebook/']){await page.goto(path);const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(result.violations.map(v=>({path,id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);}}});
test('map buttons have breathing room at narrow and wide desktop sizes',async({page})=>{for(const width of [793,1024,1440,1920]){await page.setViewportSize({width,height:1000});await page.goto('/explore/');const first=await page.getByRole('link',{name:'Play mission'}).boundingBox();const second=await page.getByRole('link',{name:'Visit basecamp'}).boundingBox();expect(first).not.toBeNull();expect(second).not.toBeNull();const horizontalGap=second!.x-(first!.x+first!.width);const verticalGap=second!.y-(first!.y+first!.height);expect(Math.max(horizontalGap,verticalGap),`button gap at ${width}px`).toBeGreaterThanOrEqual(10);}}
);

test('every mission teaches the idea before its experiment without hydration errors',async({page})=>{
 test.setTimeout(60000);
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 for(const [index,mission] of allMissions.entries()){
  await page.goto(missionUrl(mission));
  await expect(page.locator('.mission-head .eyebrow')).toContainText(`Mission ${index+1} of 12`);
  await expect(page.locator('.mission-lesson')).toBeVisible();
  await expect(page.locator('.lesson-example')).toBeVisible();
  await expect(page.locator('.experiment-guide li')).toHaveCount(3);
  expect(await page.evaluate(()=>Boolean(document.querySelector('.mission-lesson')!.compareDocumentPosition(document.querySelector('#experiment')!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await page.getByRole('link',{name:'Try the experiment',exact:true}).click();
  await expect(page.locator('#experiment')).toBeInViewport();
 }
 expect(errors).toEqual([]);
});

test('navbar navigation stays in the document and preserves theme, progress, and browser history',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(first);
 await page.evaluate(()=>{(window as Window&{navigationMarker?:string}).navigationMarker='same-document';});
 const activity=page.locator('#experiment');
 for(const [i,answer] of [0,1,2].entries())await activity.locator('.activity-task').nth(i).getByRole('radio').nth(answer).check();
 await activity.getByRole('button',{name:'Check my choices'}).click();
 await expect(page.locator('.experiment-complete')).toBeVisible();
 for(const name of ['Field Notebook','Resources','Reference Page','Explore']){
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name,exact:true}).click();
  await expect(page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name,exact:true})).toHaveAttribute('aria-current','page');
  expect(await page.evaluate(()=>(window as Window&{navigationMarker?:string}).navigationMarker)).toBe('same-document');
  const theme=await page.locator('html').getAttribute('data-theme');
  await page.getByRole('button',{name:'Dark mode'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme==='dark'?'light':'dark');
 }
 await page.goBack();await expect(page.getByRole('heading',{name:'Reference Page',exact:true})).toBeVisible();
 await page.goForward();await expect(page.getByRole('heading',{name:'Choose your next mission.',exact:true})).toBeVisible();
 await page.locator('.world-directory').getByRole('link',{name:'Signal Sort',exact:true}).click();
 await expect(page.locator('.experiment-complete')).toBeVisible();
 expect(errors).toEqual([]);
});

test('activity feedback has room after the button on desktop and phone',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900});await page.goto(first);
  const activity=page.locator('#experiment');
  await activity.getByRole('button',{name:'Check my choices'}).click();
  const button=await activity.getByRole('button',{name:'Check my choices'}).boundingBox();
  const retry=await activity.getByText('Read the feedback, then try again.',{exact:true}).boundingBox();
  expect(retry!.y-(button!.y+button!.height)).toBeGreaterThanOrEqual(15);
  for(const [i,answer] of [0,1,2].entries())await activity.locator('.activity-task').nth(i).getByRole('radio').nth(answer).check();
  await activity.getByRole('button',{name:'Check my choices'}).click();
  const feedback=await activity.getByText('Nice work. Now try the new situations below.',{exact:true}).boundingBox();
  const success=await activity.locator('.experiment-complete').boundingBox();
  expect(success!.y-(feedback!.y+feedback!.height)).toBeGreaterThanOrEqual(20);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
