// Assembles the standalone page: inlines the Hershey glyphs and the sound module.
import fs from 'node:fs';
const here = new URL('.', import.meta.url).pathname;
let html = fs.readFileSync(here + 'film.src.html', 'utf8');
html = html.replace('/*FONTS*/', fs.readFileSync(here + 'hershey.json', 'utf8').trim());
html = html.replace('/*SOUND*/', fs.readFileSync(here + 'sound.js', 'utf8').trim());
fs.writeFileSync(here + '../index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
