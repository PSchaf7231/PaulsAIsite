import {test,expect} from '@playwright/test';

const titles=['Ask in plain English','Madison opens homes for you','Madison remembers what you like','Talk to Paul when ready'];

async function openHowMadison(page:import('@playwright/test').Page){
 await page.goto('/');
 const section=page.getByRole('region',{name:'How Madison works.'});
 await section.scrollIntoViewIfNeeded();
 return section;
}

test('workflow examples stay illustrative and allow keyboard navigation',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const section=await openHowMadison(page);
 await expect(section.getByRole('tab')).toHaveCount(4);
 await expect(section.getByRole('button',{name:'Pause examples'})).toBeDisabled();
 await section.getByRole('tab').first().focus();
 await page.keyboard.press('End');
 await expect(section.getByRole('tab').last()).toBeFocused();
 await expect(section.getByRole('tabpanel')).toContainText('Example: request confirmed');
 await expect(section).toContainText('does not search, save information, or notify Paul');
 await expect(page.getByRole('dialog')).not.toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('selecting an example pauses automatic cycling',async({page})=>{
 const section=await openHowMadison(page);
 await section.getByRole('tab',{name:/Madison remembers/}).click();
 await expect(section.getByRole('tabpanel')).toContainText('Loved the kitchen');
 await expect(section.getByRole('button',{name:'Play examples'})).toBeVisible();
});

test('step boxes keep their labels visible and Play resumes after a tap',async({page})=>{
 await page.setViewportSize({width:720,height:900});
 const section=await openHowMadison(page);
 for(const title of titles){
  const tab=section.getByRole('tab',{name:new RegExp(title)});
  await expect(tab).toBeVisible();
  await expect(tab).toContainText(title);
  await expect(tab.locator('strong')).toBeVisible();
 }
 await section.getByRole('tab',{name:/Talk to Paul when ready/}).click();
 await expect(section.getByRole('tab',{name:/Talk to Paul when ready/})).toHaveAttribute('aria-selected','true');
 await expect(section.getByRole('tabpanel')).toContainText('Example: request confirmed');
 const play=section.getByRole('button',{name:'Play examples'});
 await expect(play).toBeVisible();
 await play.click();
 await expect(section.getByRole('button',{name:'Pause examples'})).toBeVisible();
 await section.getByRole('button',{name:'Pause examples'}).click();
 await expect(section.getByRole('button',{name:'Play examples'})).toBeVisible();
 await section.getByRole('tab',{name:/Ask in plain English/}).click();
 await expect(section.getByRole('tabpanel')).toContainText('3-bed with a pool in Delray');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
