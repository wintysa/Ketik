import { build } from 'esbuild';
import fs from 'node:fs';
const r = await build({ entryPoints: ['entry.js'], bundle: true, format: 'iife', write: false, minify: false, target: 'es2020' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync('index.html', fs.readFileSync('template.html', 'utf8').replace('/*BUNDLE*/', () => js));
console.log('ok', fs.statSync('index.html').size);
