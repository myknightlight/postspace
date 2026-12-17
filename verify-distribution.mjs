// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {list} from 'tar';
import {chromium} from '@playwright/test';
const entries=[];
await list({file:'dist/source.tar.gz',onReadEntry:entry=>entries.push(entry.path)});
for(const required of ['package-lock.json','LICENSE','COPYRIGHT','src/main.js','prepare-distribution.mjs','verify-distribution.mjs','.github/workflows/ci.yml'])assert.ok(entries.includes(required),'Missing '+required);
assert.ok(!entries.some(name=>/^(node_modules\/|dist\/|review\/|\.git\/|\.npm-cache\/)|GITHUB_REVIEW|\.env/.test(name)));
assert.match(fs.readFileSync('LICENSE','utf8'),/GNU AFFERO GENERAL PUBLIC LICENSE/);
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||(process.platform==='win32'?'msedge':'chromium'),headless:true});
try{
 const context=await browser.newContext(),page=await context.newPage();await page.goto('http://127.0.0.1:4173');await page.getByText('Offline ready',{exact:true}).waitFor();await page.locator('#source-license').click();assert.match(await page.locator('#dialog').textContent(),/There is no warranty/);const downloadEvent=page.waitForEvent('download');await page.getByRole('link',{name:'Download this build’s application source'}).click();assert.equal((await downloadEvent).suggestedFilename(),'source.tar.gz');
 await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await page.getByText('Working offline',{exact:true}).waitFor();await page.locator('#source-license').click();const response=await page.evaluate(async()=>{const r=await fetch('/LICENSE');return {status:r.status,text:await r.text()}});assert.equal(response.status,200);assert.match(response.text,/GNU AFFERO GENERAL PUBLIC LICENSE/);
 console.log('PASS: source archive contents/exclusions, license notices, in-app source download, and offline license access.');
}finally{await browser.close()}
