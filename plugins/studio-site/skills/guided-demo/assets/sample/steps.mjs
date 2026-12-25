// Sample steps for record-demo.mjs. Short generated tones stand in for a recorded voice, so nothing is paid for.
import { writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function tone(name, seconds, hz) {
  const rate = 24000;
  const samples = Math.round(seconds * rate);
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + samples * 2, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) wav.writeInt16LE(Math.round(Math.sin((2 * Math.PI * hz * i) / rate) * 8000), 44 + i * 2);
  const file = path.join(os.tmpdir(), name);
  writeFileSync(file, wav);
  return file;
}

export default [
  { title: 'Look around', say: 'This is the plant diary. It keeps the names of your plants.', audio: tone('demo-1.wav', 3, 330) },
  { title: 'Name it', say: 'Type a name in the Plant name box.', audio: tone('demo-2.wav', 2.5, 440), at: '#name', type: 'Window fern' },
  { title: 'Add it', say: 'Now press Add plant.', audio: tone('demo-3.wav', 2, 550), at: 'text=Add plant', click: true, waitFor: 'li', cut: true },
  { title: 'Done', say: 'Your plant is in the list.', audio: tone('demo-4.wav', 2.5, 392), at: 'li', hold: 2500 },
];
