// SPDX-License-Identifier: AGPL-3.0-only
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||(process.platform==='win32'?'msedge':'chromium'),headless:true});
try{
const context=await browser.newContext({viewport:{width:1440,height:1000},colorScheme:'light'}),page=await context.newPage();
await page.goto('http://127.0.0.1:4173');await page.getByText('Offline ready',{exact:true}).waitFor();
assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
await page.getByRole('button',{name:'Switch to dark mode'}).click();await page.reload();await page.waitForLoadState('networkidle');assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
await page.screenshot({path:'review/notebook-dark.png',fullPage:true});
await page.getByRole('button',{name:'Switch to light mode'}).click();await page.screenshot({path:'review/notebook-light.png',fullPage:true});
await page.locator('#writing-font').selectOption('mono');await page.reload();await page.waitForLoadState('networkidle');assert.equal(await page.locator('#writing-font').inputValue(),'mono');await page.locator('#writing-font').selectOption('serif');
await page.setViewportSize({width:320,height:900});await page.locator('#write-view').click();assert.ok(await page.locator('#title').evaluate(el=>el.scrollHeight<=el.clientHeight+2));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'review/notebook-mobile.png',fullPage:true});
await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await page.getByText('Working offline',{exact:true}).waitFor();await page.locator('#preview-view').click();assert.equal(await page.evaluate(()=>document.fonts.check('17px "Source Serif 4"')),true);await page.getByRole('button',{name:'Switch to dark mode'}).click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
console.log('PASS: explicit light/dark toggle, persisted theme and font choice, wrapped mobile title, 320px layout, offline theme switching and bundled serif font.');
}finally{await browser.close()}
