// SPDX-License-Identifier: AGPL-3.0-only
import {defineConfig} from 'vite';
export default defineConfig({build:{rollupOptions:{output:{manualChunks(id){if(id.includes('/node_modules/katex/'))return 'math';if(id.includes('/node_modules/highlight.js/'))return 'highlighting'}}}}});
