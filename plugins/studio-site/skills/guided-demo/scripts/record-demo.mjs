#!/usr/bin/env node
// Records a spoken, cursor-led demo of a web page from a hidden Chrome, then checks the file.
//   node record-demo.mjs <url-or-html-file> <steps.mjs|steps.json> [--out demo.mp4] [--size 1920x1080]
//        [--scale 1.25] [--voice <dir>] [--project <dir with playwright>] [--aloud]
// --scale makes everything on the page bigger, so text is easy to read; the file keeps its --size.
// Silent on the speakers unless --aloud: the sound goes into the file only.
// Writes: the mp4, .srt and .vtt captions, .poster.png, .frames/step-NN.png. Prints a JSON report.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: { type: 'string', default: 'demo.mp4' }, size: { type: 'string', default: '1920x1080' }, scale: { type: 'string', default: '1' }, voice: { type: 'string' }, project: { type: 'string', default: '.' }, aloud: { type: 'boolean', default: false } },
});
const fail = (message) => { console.error(message); process.exit(2); };
if (positionals.length !== 2) fail('Usage: record-demo.mjs <url-or-html-file> <steps.mjs|steps.json> [--out f.mp4] [--size WxH] [--voice dir] [--project dir] [--aloud]');
const [start, stepsPath] = positionals;
const [width, height] = opt.size.split('x').map(Number);
if (!width || !height) fail(`Bad --size "${opt.size}", expected for example 1920x1080.`);

function playwright() {
  const require = createRequire(path.resolve(opt.project, 'package.json'));
  for (const name of ['playwright', 'playwright-core']) {
    try { return require(name); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  }
  return fail(`Playwright was not found from ${path.resolve(opt.project)}. In that project run "npm i -D playwright", or pass --project <dir>. Google Chrome must also be installed.`);
}

const scale = Number(opt.scale);
if (!(scale >= 1 && scale <= 3)) fail(`Bad --scale "${opt.scale}", expected 1 to 3.`);
// The page is laid out at this size and drawn at --size.
const view = { width: Math.round(width / scale), height: Math.round(height / scale) };

const stepsFile = path.resolve(stepsPath);
// A .mjs file may also export `setup(page)`, which runs before the recording starts.
const { default: steps, setup } = stepsFile.endsWith('.json')
  ? { default: JSON.parse(fs.readFileSync(stepsFile, 'utf8')) }
  : await import(pathToFileURL(stepsFile));
if (!Array.isArray(steps) || !steps.length) fail('The steps file must hold a non-empty array (default export for .mjs).');

const MIME = { '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
/** The recorded line for a step: its own `audio`, or <voice dir>/<hash of the sentence>.<ext>. */
function voiceOf(step, n) {
  if (step.audio) {
    const file = path.resolve(path.dirname(stepsFile), step.audio);
    return fs.existsSync(file) ? file : fail(`Step ${n}: audio file not found: ${file}`);
  }
  if (!step.say || !opt.voice) return null;
  const hash = createHash('sha256').update(step.say).digest('hex').slice(0, 16);
  const file = Object.keys(MIME).map((ext) => path.resolve(opt.voice, hash + ext)).find((f) => fs.existsSync(f));
  return file ?? fail(`Step ${n}: no voice file ${hash}.(m4a|mp3|wav) in ${opt.voice} for: ${step.say}`);
}
// Everything that can be checked is checked before the browser opens.
const voices = steps.map((step, i) => {
  if ((step.click || step.drag || step.type !== undefined) && !step.at) fail(`Step ${i + 1}: click, drag and type need "at".`);
  return voiceOf(step, i + 1);
});

// Drawn in the page, because tab capture does not include the real pointer.
function inPage() {
  if (window !== window.top) return;
  let cursor;
  const make = () => {
    if (cursor?.isConnected) return cursor;
    cursor = document.createElement('div');
    cursor.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none';
    cursor.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#000" stroke-width="1.5"/></svg>';
    document.documentElement.append(cursor);
    return cursor;
  };
  const at = (x, y) => `translate(${x - 5}px, ${y - 2}px)`;
  // Tab capture only sends a frame when the picture changes; this unseen dot keeps a still page at a steady rate.
  const tick = () => {
    const dot = document.createElement('div');
    dot.style.cssText = 'position:fixed;right:0;bottom:0;width:2px;height:2px;z-index:2147483647;pointer-events:none;background:#888';
    document.documentElement.append(dot);
    dot.animate([{ opacity: 0.01 }, { opacity: 0.03 }], { duration: 500, iterations: Infinity });
  };
  if (document.documentElement) tick(); else addEventListener('DOMContentLoaded', tick);
  window.__demo = {
    place(x, y) { make().style.transform = at(x, y); },
    async glide(from, to, ms) {
      const c = make();
      c.style.transform = at(to.x, to.y);
      await c.animate([{ transform: at(from.x, from.y) }, { transform: at(to.x, to.y) }], { duration: ms, easing: 'ease-in-out' }).finished;
    },
    ripple(x, y) {
      const r = document.createElement('div');
      r.style.cssText = `position:fixed;z-index:2147483646;pointer-events:none;width:48px;height:48px;border-radius:50%;border:4px solid #f59e0b;left:${x - 24}px;top:${y - 24}px`;
      document.documentElement.append(r);
      r.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], 500).onfinish = () => r.remove();
    },
    play(url) {
      return new Promise((resolve, reject) => {
        const audio = new Audio(url);
        audio.onended = resolve;
        audio.onerror = () => reject(new Error('The voice file could not be played.'));
        audio.play().catch(reject);
      });
    },
  };
}

const { chromium } = playwright();
const out = path.resolve(opt.out);
const base = out.replace(/\.mp4$/i, '');
const part = `${out}.part`;
fs.mkdirSync(path.dirname(out), { recursive: true });

const TARGET = 'demo-capture-target';
const browser = await chromium.launch({
  channel: 'chrome', // the bundled Chromium has no H.264
  headless: true,
  ignoreDefaultArgs: ['--mute-audio'],
  args: [`--auto-select-tab-capture-source-by-title=${TARGET}`, '--autoplay-policy=no-user-gesture-required', `--window-size=${view.width},${view.height}`, `--force-device-scale-factor=${width / view.width}`],
}).catch((e) => fail(`Google Chrome could not be started: ${e.message.split('\n')[0]}`));

const captions = [];
try {
  const context = await browser.newContext({ viewport: null, bypassCSP: true });
  await context.addInitScript(inPage);
  const page = await context.newPage();
  // An emulated page size is captured without --scale, so the real window is made to fit instead.
  const cdp = await context.newCDPSession(page);
  const { windowId } = await cdp.send('Browser.getWindowForTarget');
  // Windows rounds a scaled window by a pixel or two, so measure and correct.
  const bounds = { ...view };
  for (let k = 0; k < 8; k++) {
    await cdp.send('Browser.setWindowBounds', { windowId, bounds });
    await page.waitForTimeout(200);
    const inner = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
    if (inner.width === view.width && inner.height === view.height) break;
    bounds.width += view.width - inner.width;
    bounds.height += view.height - inner.height;
  }
  await page.goto(fs.existsSync(start) ? pathToFileURL(path.resolve(start)).href : start);
  await setup?.(page);

  // The recorder lives in its own tab, so the demo tab may navigate freely.
  const recorder = await context.newPage();
  await recorder.route('https://recorder.invalid/', (r) => r.fulfill({ contentType: 'text/html', body: '<title>recorder</title>' }));
  await recorder.goto('https://recorder.invalid/');
  const fd = fs.openSync(part, 'w');
  await recorder.exposeFunction('saveChunk', (data) => { fs.writeSync(fd, Buffer.from(data, 'base64')); });
  const title = await page.title();
  await page.evaluate((t) => { document.title = t; }, TARGET);
  await recorder.evaluate(async ({ width, height, silent }) => {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { width, height, frameRate: 30 },
      audio: { suppressLocalAudioPlayback: silent, echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    if (!stream.getAudioTracks().length) throw new Error('No sound track was captured.');
    // Fail before any voice plays, rather than surprise the room.
    if (silent && !stream.getAudioTracks()[0].getSettings().suppressLocalAudioPlayback) {
      throw new Error('This Chrome cannot keep the recording off the speakers. Update Chrome, or pass --aloud.');
    }
    const type = 'video/mp4;codecs=avc1.640028,mp4a.40.2';
    if (!MediaRecorder.isTypeSupported(type)) throw new Error('This Chrome cannot record mp4. Update Chrome.');
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 12e6, audioBitsPerSecond: 192e3 });
    let saved = Promise.resolve();
    rec.ondataavailable = (e) => {
      saved = saved.then(async () => {
        const url = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(e.data); });
        await window.saveChunk(url.slice(url.indexOf('base64,') + 7));
      });
    };
    window.rec = rec;
    window.finish = () => new Promise((r) => { rec.onstop = () => saved.then(r); rec.stop(); });
    await new Promise((r) => { rec.onstart = r; rec.start(1000); });
  }, { width, height, silent: !opt.aloud });
  await page.evaluate((t) => { document.title = t; }, title);
  await page.bringToFront();

  // Video time: wall time minus the stretches the recorder was paused.
  const t0 = Date.now();
  let paused = 0;
  const clock = () => (Date.now() - t0 - paused) / 1000;
  let pointer = { x: view.width / 2, y: view.height / 2 };
  await page.evaluate((p) => window.__demo.place(p.x, p.y), pointer);
  await page.waitForTimeout(500);

  for (const [i, step] of steps.entries()) {
    const n = i + 1;
    try {
      const from = clock();
      if (step.goto) await page.goto(new URL(step.goto, page.url()).href);
      await page.evaluate((p) => window.__demo.place(p.x, p.y), pointer);
      const file = voices[i];
      const spoken = file
        ? page.evaluate((url) => window.__demo.play(url), `data:${MIME[path.extname(file).toLowerCase()]};base64,${fs.readFileSync(file).toString('base64')}`)
        // No recording: leave time to read the caption (about 2.7 words a second).
        : page.waitForTimeout(step.say ? Math.max(1500, step.say.split(/\s+/).length * 370) : 0);
      spoken.catch(() => {}); // awaited below; this only stops an early failure from crashing Node first
      if (step.at) {
        const target = page.locator(step.at).first();
        await target.waitFor({ state: 'visible' });
        await target.evaluate((el) => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
        await page.waitForTimeout(350);
        const box = await target.boundingBox();
        const to = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        const ms = Math.min(700, Math.max(400, Math.hypot(to.x - pointer.x, to.y - pointer.y)));
        await page.evaluate((a) => window.__demo.glide(a.from, a.to, a.ms), { from: pointer, to, ms });
        pointer = to;
        await page.mouse.move(to.x, to.y);
      }
      await spoken;
      if (step.click || step.type !== undefined) {
        await page.evaluate((p) => window.__demo.ripple(p.x, p.y), pointer);
        await page.locator(step.at).first().click();
      }
      if (step.type !== undefined) await page.locator(step.at).first().pressSequentially(step.type, { delay: 65 });
      if (step.drag) {
        const to = { x: pointer.x + step.drag[0], y: pointer.y + step.drag[1] };
        await page.mouse.down();
        const drawn = page.evaluate((a) => window.__demo.glide(a.from, a.to, 900), { from: pointer, to });
        for (let k = 1; k <= 30; k++) {
          await page.mouse.move(pointer.x + (step.drag[0] * k) / 30, pointer.y + (step.drag[1] * k) / 30);
          await page.waitForTimeout(25);
        }
        await drawn;
        await page.mouse.up();
        pointer = to;
      }
      if (step.press) await page.keyboard.press(step.press);
      if (step.do) await step.do(page);
      if (step.waitFor) {
        const began = Date.now();
        if (step.cut) await recorder.evaluate(() => window.rec.pause());
        await page.locator(step.waitFor).first().waitFor({ state: 'visible', timeout: step.timeout ?? 120_000 });
        if (step.cut) { await recorder.evaluate(() => window.rec.resume()); paused += Date.now() - began; }
      }
      await page.waitForTimeout(step.hold ?? 800);
      const to = clock();
      captions.push({ from, to, say: step.say, title: step.title, screen: (await page.screenshot({ type: 'jpeg', quality: 70 })).toString('base64') });
    } catch (e) {
      throw new Error(`Step ${n}${step.title ? ` (${step.title})` : ''}: ${e.message.split('\n')[0]}`);
    }
  }
  await recorder.evaluate(() => window.finish());
  fs.closeSync(fd);
  fs.renameSync(part, out);
  await report(context);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
  fs.rmSync(part, { force: true });
}

/** Reads the fragmented mp4 MediaRecorder writes: picture size, frame count and length, per track. */
function measure(buf) {
  const tracks = {};
  let id;
  let fallback;
  const walk = (from, to) => {
    for (let at = from; at + 8 <= to;) {
      let size = buf.readUInt32BE(at);
      let head = 8;
      if (size === 1) { size = Number(buf.readBigUInt64BE(at + 8)); head = 16; }
      if (size < head) return;
      const type = buf.toString('latin1', at + 4, at + 8);
      const body = at + head;
      const v1 = buf[body] === 1;
      const flags = buf.readUInt32BE(body) & 0xffffff;
      if (['moov', 'trak', 'mdia', 'moof', 'traf', 'mvex'].includes(type)) walk(body, at + size);
      else if (type === 'tkhd') {
        id = buf.readUInt32BE(body + (v1 ? 20 : 12));
        tracks[id] = { width: buf.readUInt32BE(at + size - 8) >>> 16, height: buf.readUInt32BE(at + size - 4) >>> 16, frames: 0, end: 0 };
      } else if (type === 'mdhd') tracks[id].scale = buf.readUInt32BE(body + (v1 ? 20 : 12));
      else if (type === 'trex') { const t = tracks[buf.readUInt32BE(body + 4)]; if (t) t.duration = buf.readUInt32BE(body + 12); }
      else if (type === 'tfhd') {
        id = buf.readUInt32BE(body + 4);
        const skip = (flags & 1 ? 8 : 0) + (flags & 2 ? 4 : 0);
        fallback = flags & 8 ? buf.readUInt32BE(body + 8 + skip) : tracks[id].duration ?? 0;
      } else if (type === 'tfdt') tracks[id].end = v1 ? Number(buf.readBigUInt64BE(body + 4)) : buf.readUInt32BE(body + 4);
      else if (type === 'trun') {
        const count = buf.readUInt32BE(body + 4);
        let p = body + 8 + (flags & 1 ? 4 : 0) + (flags & 4 ? 4 : 0);
        for (let i = 0; i < count; i++) {
          tracks[id].end += flags & 0x100 ? buf.readUInt32BE(p) : fallback;
          p += [0x100, 0x200, 0x400, 0x800].filter((f) => flags & f).length * 4;
        }
        tracks[id].frames += count;
      }
      at += size;
    }
  };
  walk(0, buf.length);
  const video = Object.values(tracks).find((t) => t.width);
  return { width: video.width, height: video.height, frames: video.frames, seconds: video.end / video.scale };
}

function stamp(seconds, mark) {
  const iso = new Date(Math.round(seconds * 1000)).toISOString();
  return iso.slice(11, 23).replace('.', mark);
}

async function report(context) {
  const said = captions.filter((c) => c.say);
  const cue = (c, mark) => `${stamp(c.from, mark)} --> ${stamp(c.to, mark)}\n${c.say}\n`;
  fs.writeFileSync(`${base}.srt`, said.map((c, i) => `${i + 1}\n${cue(c, ',')}`).join('\n'));
  fs.writeFileSync(`${base}.vtt`, `WEBVTT\n\n${said.map((c) => cue(c, '.')).join('\n')}`);

  const bytes = fs.readFileSync(out);
  const m = measure(bytes);
  const viewer = await context.newPage();
  await viewer.route('https://viewer.invalid/**', (r) => (r.request().url().endsWith('.mp4')
    ? r.fulfill({ contentType: 'video/mp4', body: bytes })
    : r.fulfill({ contentType: 'text/html', body: '<video muted></video>' })));
  await viewer.goto('https://viewer.invalid/');
  const peak = await viewer.evaluate(async () => {
    const blob = await (await fetch('/video.mp4')).blob();
    const video = document.querySelector('video');
    video.src = URL.createObjectURL(blob);
    await new Promise((r, j) => { video.onloadeddata = r; video.onerror = () => j(new Error('The recording cannot be opened.')); });
    const audio = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(await blob.arrayBuffer());
    let max = 0;
    for (let c = 0; c < audio.numberOfChannels; c++) for (const y of audio.getChannelData(c)) max = Math.max(max, Math.abs(y));
    return max;
  });
  // One frame near the end of each step, when its result is on screen. Old frames would mislead.
  const frames = `${base}.frames`;
  fs.rmSync(frames, { recursive: true, force: true });
  fs.mkdirSync(frames);
  const garbled = [];
  for (const [i, c] of captions.entries()) {
    const { png, off } = await viewer.evaluate(async ({ at, screen }) => {
      const video = document.querySelector('video');
      await new Promise((r) => { video.onseeked = r; video.currentTime = at; });
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      // The film against a picture of the real page: the share of small squares that differ clearly.
      const page = new Image();
      page.src = `data:image/jpeg;base64,${screen}`;
      await page.decode();
      const squares = (source) => {
        const small = new OffscreenCanvas(48, 27).getContext('2d');
        small.imageSmoothingQuality = 'high';
        small.drawImage(source, 0, 0, 48, 27);
        return small.getImageData(0, 0, 48, 27).data;
      };
      const [a, b] = [squares(canvas), squares(page)];
      let off = 0;
      for (let k = 0; k < a.length; k += 4) if (Math.max(...[0, 1, 2].map((j) => Math.abs(a[k + j] - b[k + j]))) > 24) off++;
      return { png: canvas.toDataURL('image/png').split(',')[1], off: off / (a.length / 4) };
    }, { at: Math.max(0, Math.min(c.to, m.seconds) - 0.1), screen: c.screen });
    garbled.push(+off.toFixed(2));
    fs.writeFileSync(path.join(frames, `step-${String(i + 1).padStart(2, '0')}.png`), Buffer.from(png, 'base64'));
  }
  fs.copyFileSync(path.join(frames, 'step-01.png'), `${base}.poster.png`);

  const fps = m.frames / m.seconds;
  const warnings = [];
  if (m.width !== width || m.height !== height) warnings.push(`Picture is ${m.width}x${m.height}, asked for ${width}x${height}.`);
  if (fps < 15) warnings.push('Under 15 frames a second: close heavy programs and record again, or lower --size.');
  if (voices.some(Boolean) && peak < 0.02) warnings.push('The sound is silent or nearly silent.');
  garbled.forEach((g, i) => { if (g > 0.5) warnings.push(`Step ${i + 1}: the film does not look like the page. Open its frame.`); });
  if (m.seconds < captions.at(-1).to - 1.5) warnings.push('The video is shorter than the steps took.');
  console.log(JSON.stringify({
    unlikeThePage: garbled, video: out, seconds: +m.seconds.toFixed(1), megabytes: +(bytes.length / 1e6).toFixed(2), width: m.width, height: m.height,
    framesPerSecond: +fps.toFixed(1), soundPeak: +peak.toFixed(3), steps: captions.length, captions: [`${base}.srt`, `${base}.vtt`],
    poster: `${base}.poster.png`, frames, warnings,
    stillToDo: 'Open every frame: no private data, tokens, emails or real customers may be visible.',
  }, null, 2));
  if (warnings.length) process.exitCode = 1;
}
