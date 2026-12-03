import { test, expect } from '@playwright/test';
import { gardenPromptDefaults } from '../../src/data/promptExercise';
import { missions, missionUrl } from '../../src/data/game';
const promptPath='/learn/work-with-ai/build-a-prompt/';

test('the default includes its outline, and rebuilding uses the edited draft',async({page})=>{
  const sent:string[]=[];
  await page.route('**/api/ai',async route=>{
    sent.push(route.request().postDataJSON().input);
    await route.fulfill({contentType:'application/json',body:JSON.stringify({answer:'Who will water the herb beds during school breaks?'})});
  });
  await page.goto(promptPath);
  await expect(page.getByRole('textbox',{name:'Draft outline',exact:true})).toHaveValue(gardenPromptDefaults['Draft outline']);
  await page.getByRole('button',{name:'Build my prompt',exact:true}).click();
  await page.getByRole('button',{name:'Try with live AI',exact:true}).click();
  await expect(page.locator('.generated-response')).toContainText('herb beds');
  expect(sent[0]).toContain(gardenPromptDefaults['Draft outline']);
  const replacement='1. Plant mint in a container.\n2. Ask club members to take turns watering it.';
  await page.getByRole('textbox',{name:'Draft outline',exact:true}).fill(replacement);
  await expect(page.locator('.generated-response')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Try with live AI',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Build my prompt',exact:true}).click();
  await page.getByRole('button',{name:'Try with live AI',exact:true}).click();
  await expect(page.locator('.generated-response')).toBeVisible();
  expect(sent).toHaveLength(2);expect(sent[1]).toContain(replacement);expect(sent[1]).not.toContain(gardenPromptDefaults['Draft outline']);
});

test('a long combined prompt is explained before it can be sent',async({page})=>{
  let called=false;await page.route('**/api/ai',route=>{called=true;return route.abort();});
  await page.goto(promptPath);
  for(const field of ['Task','Context','Constraints','Format'])await page.getByRole('textbox',{name:field,exact:true}).fill('x'.repeat(350));
  await page.getByRole('textbox',{name:'Draft outline',exact:true}).fill('x'.repeat(600));
  await page.getByRole('button',{name:'Build my prompt',exact:true}).click();
  await expect(page.getByRole('alert')).toContainText('Shorten it to 1,600 or fewer');
  await expect(page.getByRole('button',{name:'Try with live AI',exact:true})).toBeDisabled();expect(called).toBe(false);
});

test('every reflection sends its own mission and restores the saved feedback',async({page})=>{
  test.setTimeout(60000);
  const sent:string[]=[];
  const grade={criteria:[{score:2,feedback:'You answered the question.'},{score:2,feedback:'Your reasoning is clear.'},{score:1,feedback:'Add one example.'}],feedback:'You have a useful starting point.',nextStep:'Give a specific example.'};
  await page.route('**/api/ai',async route=>{sent.push(route.request().postDataJSON().lessonId);await route.fulfill({contentType:'application/json',body:JSON.stringify({grade})});});
  for(const mission of missions) {
    await page.goto(missionUrl(mission));await page.locator('.reflection>summary').click();
    const answer=`For ${mission.title}, I would test the result against separate evidence and explain the limits before using it.`;
    await page.getByRole('textbox',{name:'Your answer',exact:true}).fill(answer);
    await page.getByRole('button',{name:'Check my reflection',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Reflection score: 5 of 6',exact:true})).toBeVisible();
    expect(sent.at(-1)).toBe(mission.id);
    await page.reload();await page.locator('.reflection>summary').click();
    await expect(page.getByRole('textbox',{name:'Your answer',exact:true})).toHaveValue(answer);
    await expect(page.getByRole('heading',{name:'Reflection score: 5 of 6',exact:true})).toBeVisible();
  }
  expect(sent).toHaveLength(12);
});

test('the preview exposes JSON AI responses instead of a static error page',async({request})=>{
  const response=await request.get('/api/ai');expect(response.status()).toBe(405);expect(response.headers()['content-type']).toContain('application/json');
  const invalid=await request.post('/api/ai',{data:{lessonId:'unknown',input:'test'}});expect(invalid.status()).toBe(400);expect((await invalid.json()).error).toBeTruthy();
});
