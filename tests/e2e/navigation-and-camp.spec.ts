import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { studentTools } from '../../src/data/studentTools';

test('mobile navigation opens, closes with Escape, and resets after selecting a page',async({page})=>{
  for(const width of [320,390,760]) {
    await page.setViewportSize({width,height:900});await page.goto('/explore/');
    const menu=page.getByRole('button',{name:'Menu',exact:true});
    const nav=page.getByRole('navigation',{name:'Main navigation'});
    await expect(menu).toHaveAttribute('aria-expanded','false');await expect(nav).toBeHidden();
    await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');await expect(nav.getByRole('link')).toHaveCount(4);
    await page.keyboard.press('Escape');await expect(menu).toBeFocused();await expect(nav).toBeHidden();
    await menu.click();await nav.getByRole('link',{name:'Resources',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Your AI toolkit.',exact:true})).toBeVisible();
    await expect(menu).toHaveAttribute('aria-expanded','false');await expect(nav).toBeHidden();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.setViewportSize({width:1100,height:900});
  await expect(page.getByRole('button',{name:'Menu',exact:true})).toBeHidden();
  await expect(page.getByRole('navigation',{name:'Main navigation'})).toBeVisible();
});

test('region trial labels stay separate from numbered missions and Open Day',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [793,1024,1440,1920,3440]) {
    await page.setViewportSize({width,height:1100});await page.goto('/explore/');
    const trials=page.locator('.trial-pin');await expect(trials).toHaveCount(4);
    for(const [i,trial] of (await trials.all()).entries()) {
      await expect(trial).toContainText(`Trial ${i+1}`);
      const box=(await trial.boundingBox())!;
      for(const mission of await page.locator('.world-pin:not(.trial-pin)').all()) {
        const other=(await mission.boundingBox())!;
        const overlaps=box.x<other.x+other.width&&box.x+box.width>other.x&&box.y<other.y+other.height&&box.y+box.height>other.y;
        expect(overlaps,`trial ${i+1} overlaps a mission at ${width}px`).toBe(false);
      }
    }
    await trials.nth(1).click();await expect(page.locator('.world-panel h2')).toHaveText('Work with AI trial');
    await expect(page.getByRole('link',{name:'Enter trial'})).toHaveAttribute('href','/trials/work-with-ai/');
  }
});

test('camp plot labels fit the scene and select the right building on phones and desktops',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [320,390,793,1440,2560]) {
    await page.setViewportSize({width,height:1000});await page.goto('/explore/?view=camp');
    const pins=page.locator('.camp-pin');await expect(pins).toHaveCount(6);
    const scene=(await page.locator('.camp-scene').boundingBox())!;
    for(const pin of await pins.all()) {
      const box=(await pin.boundingBox())!;
      expect(Math.round(box.height)).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(scene.x);expect(box.x+box.width).toBeLessThanOrEqual(scene.x+scene.width);
      expect(box.y+box.height).toBeLessThanOrEqual(scene.y+scene.height);
      const name=(await pin.getAttribute('aria-label'))!.split(',')[0];
      await pin.click();await expect(page.locator('.camp-panel h3')).toHaveText(name);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

test('new content reveals after scrolling and respects reduced motion',async({page})=>{
  await page.setViewportSize({width:1440,height:800});await page.goto('/explore/');
  await page.getByRole('button',{name:'Basecamp',exact:true}).click();
  const directory=page.locator('.camp-directory');await expect(directory).toHaveClass(/reveal-pending/);
  await directory.scrollIntoViewIfNeeded();await expect(directory).toHaveClass(/is-visible/);
  await page.goto('/resources/');
  const card=page.locator('.student-tool-card').last();await expect(card).toHaveClass(/reveal-pending/);
  await card.scrollIntoViewIfNeeded();await expect(card).toHaveClass(/is-visible/);
  await expect(card).toHaveCSS('opacity','1');
  await card.hover();await expect(card).not.toHaveCSS('transform','none');
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/resources/');
  await page.locator('.student-tool-card').last().scrollIntoViewIfNeeded();
  await expect(page.locator('.student-tool-card').last()).toHaveCSS('opacity','1');
  await expect(page.locator('.student-tool-card').last()).toHaveCSS('transition-duration','0s');
});

test('Resources links to the verified tools and both menu states pass automated accessibility checks',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const colorScheme of ['light','dark'] as const) {
    await page.emulateMedia({colorScheme});await page.setViewportSize({width:390,height:900});await page.goto('/resources/');
    for(const tool of studentTools) {
      const link=page.getByRole('link',{name:`${tool.name} (opens in a new tab)`,exact:true});
      await expect(link).toHaveAttribute('href',tool.url);await expect(link).toHaveAttribute('rel',/noopener/);
    }
    for(const open of [false,true]) {
      if(open)await page.getByRole('button',{name:'Menu',exact:true}).click();
      const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
      expect(results.violations.map(item=>({id:item.id,nodes:item.nodes.map(node=>node.target)}))).toEqual([]);
    }
  }
});

test('wide and narrow pages use only opacity for their view transitions',async({page})=>{
  await page.goto('/');
  await page.evaluate(()=>{
    const audit=window as Window&{transitionFrames?:Keyframe[][];transitionFinished?:Promise<void>};
    audit.transitionFrames=[];
    document.addEventListener('astro:before-swap',event=>{
      const transition=(event as Event&{viewTransition:ViewTransition}).viewTransition;
      audit.transitionFinished=transition.finished;
      void transition.ready.then(()=>{
        for(const animation of document.getAnimations()) {
          const effect=animation.effect;
          if(effect instanceof KeyframeEffect&&effect.pseudoElement?.startsWith('::view-transition'))audit.transitionFrames!.push(effect.getKeyframes());
        }
      }).catch(()=>{});
    });
  });
  for(const [link,heading] of [['Explore','Choose your next mission.'],['Resources','Your AI toolkit.'],['Field Notebook','Your Field Notebook'],['Reference Page','Reference Page']]) {
    await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:link,exact:true}).click();
    await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
    await page.evaluate(()=>(window as Window&{transitionFinished?:Promise<void>}).transitionFinished);
  }
  const result=await page.evaluate(()=>({native:typeof document.startViewTransition==='function',frames:(window as Window&{transitionFrames?:Keyframe[][]}).transitionFrames!}));
  if(result.native)expect(result.frames.length).toBeGreaterThan(0);
  for(const animation of result.frames)for(const frame of animation){expect(frame.transform??'none').toBe('none');expect(frame.width).toBeUndefined();expect(frame.height).toBeUndefined();}
});
