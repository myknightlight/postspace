// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs';
import path from 'node:path';
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
let summary='# Third-party notices\n\nOriginal Post Space application code is AGPL-3.0-only. Components below retain their own licenses and copyrights. Versions match package-lock.json. DOMPurify is used under its Apache-2.0 option; its alternate MPL text is also included. Font and icon notices retain their original terms.\n\n';
for(const [dir,entry]of Object.entries(lock.packages)){
 if(!dir||entry.dev)continue;
 const info=JSON.parse(fs.readFileSync(path.join(dir,'package.json'),'utf8')),target=info.name.replaceAll('/','__').replace(/^@/,'');
 const files=fs.readdirSync(dir).filter(name=>/^(licen[sc]e|copying|notice|ofl)([.\-_]|$)/i.test(name)&&fs.statSync(path.join(dir,name)).isFile());
 if(!files.length)throw Error('Missing third-party license: '+info.name);
 fs.mkdirSync(path.join('THIRD_PARTY_LICENSES',target),{recursive:true});summary+=`## ${info.name} ${info.version}\n\nLicense: ${entry.license||info.license}.\n\n`;
 for(const file of files){fs.copyFileSync(path.join(dir,file),path.join('THIRD_PARTY_LICENSES',target,file));summary+=`- [${file}](THIRD_PARTY_LICENSES/${target}/${file})\n`}summary+='\n';
}
fs.writeFileSync('THIRD_PARTY_NOTICES.md',summary);
