// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs';
import {create} from 'tar';

// Explicit list: never include private drafts, test downloads, caches, or Git metadata.
const sources=['src','public','.github','.gitignore','.gitattributes','index.html','vite.config.js','package.json','package-lock.json','prepare-distribution.mjs','prepare-offline.mjs','sync-notices.mjs','verify.mjs','verify-design.mjs','verify-features.mjs','verify-formatting.mjs','verify-trash.mjs','verify-distribution.mjs','README.md','CONTRIBUTING.md','COPYRIGHT','LICENSE','THIRD_PARTY_NOTICES.md','THIRD_PARTY_LICENSES'];
for(const name of ['LICENSE','COPYRIGHT','THIRD_PARTY_NOTICES.md'])fs.copyFileSync(name,'dist/'+name);
fs.cpSync('THIRD_PARTY_LICENSES','dist/THIRD_PARTY_LICENSES',{recursive:true});
await create({gzip:true,file:'dist/source.tar.gz',portable:true},sources);
console.log('Included application source archive, AGPLv3, and third-party notices.');
