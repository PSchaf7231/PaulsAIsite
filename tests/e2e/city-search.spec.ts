import {test,expect} from '@playwright/test';
test('each neighborhood opens its own city search',async({page})=>{
 for(const city of ['Palm Beach','Delray Beach','Boca Raton','Jupiter','West Palm Beach','Palm Beach Gardens']){
  await page.goto('/');
  const link=page.locator('.home-place').filter({has:page.getByRole('heading',{name:city,exact:true})});
  await link.click();
  await expect(page.locator('.filters select').first()).toHaveValue(city);
  expect(new URL(page.url()).searchParams.get('city')).toBe(city);
  for(const label of await page.locator('.card-city').allTextContents())expect(label.split(',')[0]).toBe(city);
  await expect(page.getByRole('link',{name:'Photo credits',exact:true})).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
