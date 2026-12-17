// SPDX-License-Identifier: AGPL-3.0-only
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||(process.platform==='win32'?'msedge':'chromium'),headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1050},permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
await page.goto('http://127.0.0.1:4173');await page.waitForLoadState('networkidle');await page.getByText('Offline ready',{exact:true}).waitFor();
await fs.mkdir('review',{recursive:true});await page.screenshot({path:'review/desktop.png',fullPage:true});
await page.locator('#new').click();await page.locator('#title').fill('Verification draft');await page.locator('#markdown-input').fill('## Hello\n\nA **bold** idea with five words.');await page.getByText('Saved on this device',{exact:true}).waitFor();
assert.equal(await page.locator('#preview strong').textContent(),'bold');await page.reload();await page.waitForLoadState('networkidle');await page.getByRole('button',{name:/Verification draft/}).click();assert.match(await page.locator('#markdown-input').inputValue(),/bold/);
await page.locator('#rich').click();await page.locator('#rich-input').fill('Rich text survives switching.');await page.locator('#markdown').click();assert.match(await page.locator('#markdown-input').inputValue(),/Rich text survives switching/);
await page.locator('#export').click();let dl=page.waitForEvent('download');await page.locator('#export-md').click();assert.equal((await dl).suggestedFilename(),'Verification draft.md');dl=page.waitForEvent('download');await page.locator('#export-html').click();assert.equal((await dl).suggestedFilename(),'Verification draft.html');await page.locator('#copy-rich').click();await page.getByText('Formatted text copied.',{exact:true}).waitFor();await page.locator('#close-dialog').click();
dl=page.waitForEvent('download');await page.locator('#backup').click();const backup=await dl;await backup.saveAs('review/backup.json');
await page.locator('#more').click();await page.locator('#delete').click();await page.locator('#trash').click();await page.getByRole('button',{name:/Verification draft/}).click();await page.locator('#more').click();await page.locator('#restore').click();assert.equal(await page.locator('#title').inputValue(),'Verification draft');
await page.locator('#import-file').setInputFiles('review/backup.json');await page.getByText(/drafts imported as separate copies/).waitFor();
await page.locator('#markdown-input').fill('<script>alert(1)</script>\n\n[bad](javascript:alert(1))\n\n![remote](https://example.com/test.png)');assert.equal(await page.locator('#preview script,#preview img,#preview [href^="javascript:"]').count(),0);
await page.getByText('Saved on this device',{exact:true}).waitFor();await context.setOffline(true);await page.reload();await page.waitForLoadState('domcontentloaded');await page.getByText('Working offline',{exact:true}).waitFor();assert.ok(await page.locator('#title').isVisible());await context.setOffline(false);
await page.locator('#drafts').click();await page.locator('#search').fill('little space');await page.locator('#doc-list button').first().click();await page.locator('#search').fill('');
for(const width of [320,390,768]){await page.setViewportSize({width,height:900});await page.locator('#write-view').click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow at ${width}`);await page.screenshot({path:`review/mobile-${width}.png`,fullPage:true})}
await page.emulateMedia({colorScheme:'dark'});await page.screenshot({path:'review/dark.png',fullPage:true});assert.deepEqual(errors,[]);console.log('PASS: save/reload, mode conversion, sanitized preview, MD/HTML downloads, formatted clipboard, backup/import, trash/restore, offline reload, responsive widths, dark mode; no page errors.');
}finally{await browser.close()}

