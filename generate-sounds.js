const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'assets', 'sounds');
fs.mkdirSync(dir, { recursive: true });

function createWav(filename, durationSec, freqFn) {
  const sampleRate = 44100;
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const freq = freqFn(t, durationSec);
    // Fade-in & fade-out halus agar suara tidak pecah
    const env = Math.min(1, t * 40) * Math.min(1, (durationSec - t) * 20);
    const sample = Math.sin(2 * Math.PI * freq * t) * 0.4 * env;
    buffer.writeInt16LE(Math.max(-32767, Math.min(32767, sample * 32767)), 44 + i * 2);
  }

  fs.writeFileSync(path.join(dir, filename), buffer);
  console.log('Berhasil dibuat:', filename);
}

// 1. Suara klik tombol cyber
createWav('click.wav', 0.07, () => 850);

// 2. Suara jawaban benar (nada naik)
createWav('correct.wav', 0.35, (t) => (t < 0.12 ? 523 : t < 0.24 ? 659 : 784));

// 3. Suara jawaban salah / waktu habis (alarm rendah)
createWav('wrong.wav', 0.4, (t) => (t < 0.2 ? 220 : 150));

// 4. Suara radar Scan Pengirim
createWav('scan.wav', 0.45, (t, d) => 400 + (t / d) * 800);