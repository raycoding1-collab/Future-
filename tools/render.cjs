// Renders the film exactly as the page draws it: every frame by its film time, the
// soundtrack from the same synthesis, then muxes both with ffmpeg.
// usage: node tools/render.cjs out.mp4 [fps] [--vertical] [--audio-only | --video-only --from s --to s]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const out = path.resolve(args.find(a => a.endsWith('.mp4')) || 'the-line.mp4');
const fps = +(args.find(a => /^\d+$/.test(a)) || 30);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? +args[i + 1] : undefined };
const V = args.includes('--vertical');
const page_url = 'file://' + path.resolve(__dirname, '../index.html') + (V ? '?render&v' : '?render');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: V ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('page error', e));
  await page.goto(page_url);
  const dur = await page.evaluate(() => window.__dur);
  const wav = out.replace(/\.mp4$/, '.wav');
  if (!args.includes('--video-only')) {
  /* audio */
  const t0 = Date.now();
  const info = await page.evaluate(async () => { const a = await window.__audio(); window.__A = a; return { sr: a.sr, n: a.L.length } });
  console.log('audio', info, ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  {
    const n = info.n, buf = Buffer.alloc(44 + n * 4);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(info.sr, 24); buf.writeUInt32LE(info.sr * 4, 28);
    buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
    const CH = 1 << 20;
    for (let a = 0; a < n; a += CH) {
      const b64 = await page.evaluate(([a, CH]) => {
        const A = window.__A, m = Math.min(CH, A.L.length - a), i16 = new Int16Array(m * 2);
        for (let i = 0; i < m; i++) { i16[2 * i] = Math.max(-1, Math.min(1, A.L[a + i])) * 32767; i16[2 * i + 1] = Math.max(-1, Math.min(1, A.R[a + i])) * 32767 }
        let s = ''; const u8 = new Uint8Array(i16.buffer); for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
        return btoa(s);
      }, [a, CH]);
      Buffer.from(b64, 'base64').copy(buf, 44 + a * 4);
    }
    fs.writeFileSync(wav, buf); console.log('wrote', wav);
  }
  }
  if (args.includes('--audio-only')) { await browser.close(); return }
  /* video */
  const from = opt('--from') || 0, to = Math.min(dur, opt('--to') || dur);
  const vo = args.includes('--video-only'), tmp = vo ? out : out.replace(/\.mp4$/, '.video.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round((to - from) * fps); const t1 = Date.now();
  for (let i = 0; i < N; i++) {
    const b64 = await page.evaluate(t => { window.__frame(t); return document.getElementById('c').toDataURL('image/png').slice(22) }, from + i / fps);
    const ok = ff.stdin.write(Buffer.from(b64, 'base64'));
    if (!ok) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}/${N}  ${((Date.now() - t1) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
  if (vo) { console.log('wrote', out); return }
  await new Promise((res, rej) => {
    const m = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-i', tmp, '-ss', String(from), '-t', String(to - from), '-i', wav,
      '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
    m.on('close', c => c ? rej(c) : res());
  });
  fs.unlinkSync(tmp); console.log('wrote', out);
})();
