// Extracts the two single-stroke Hershey fonts the film uses (from the MIT-licensed
// `hersheytext` npm package) into a compact JSON: per glyph an advance and strokes,
// with y flipped so that +y points up from the baseline (y=22 in the source).
import fs from 'node:fs';
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = {};
for (const name of ['scripts', 'futural']) {
  const g = {};
  src[name].chars.forEach((c, i) => {
    const strokes = c.d.split('M').filter(Boolean).map(s =>
      s.replace('L', ' ').trim().split(/\s+/).map(p => p.split(',').map(Number)));
    const xs = strokes.flat().map(p => p[0]);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const lastS = strokes[strokes.length - 1], last = lastS[lastS.length - 1];
    // Script lowercase joins: entry stroke starts at x=0 near the join line, exit ends near it.
    // A lowercase script glyph whose exit stroke ends on the join line at its right edge
    // advances exactly to that point, so the next letter's entry meets it.
    const joins = name === 'scripts' && Math.abs(last[1] - 17) <= 2 && last[0] === maxX;
    const shift = -minX;
    const adv = joins ? last[0] - minX : maxX - minX + (name === 'scripts' ? 3 : 4);
    g[i + 33] = { a: adv, j: joins ? 1 : 0, s: strokes.map(s => s.flatMap(([x, y]) => [x + shift, 22 - y])) };
  });
  out[name] = g;
}
process.stdout.write(JSON.stringify(out));
