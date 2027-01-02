// Bundles src/ (with three.js) into the single page ../index.html
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url).pathname;
const r = await build({ entryPoints: [here + 'src/main.js'], bundle: true, minify: !process.argv.includes('--dev'), format: 'iife', target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
writeFileSync(here + '../index.html', readFileSync(here + 'template.html', 'utf8').replace('/*SCRIPT*/', () => js));
console.log('index.html', (js.length / 1024 | 0) + ' KB');
