// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs';
const assets=fs.readdirSync('dist/assets').filter(name=>!name.endsWith('.woff')).map(name=>'/assets/'+name);
const legalFiles=['/LICENSE','/COPYRIGHT','/THIRD_PARTY_NOTICES.md','/source.tar.gz',...fs.readdirSync('dist/THIRD_PARTY_LICENSES',{recursive:true,withFileTypes:true}).filter(entry=>entry.isFile()).map(entry=>'/'+(entry.parentPath+'/'+entry.name).replaceAll('\\','/').replace(/^dist\//,''))];
const source=fs.readFileSync('public/sw.js','utf8').replace("['/','/icon.svg','/manifest.webmanifest']",JSON.stringify(['/','/icon.svg','/manifest.webmanifest',...assets,...legalFiles]));
fs.writeFileSync('dist/sw.js',source);
