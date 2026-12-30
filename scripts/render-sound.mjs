/**
 * Synthesises the site's sound and saves it as seamless loops in public/sound.
 * Playing a loop costs next to nothing; synthesising it live is more than a
 * laptop on battery can do in time. Only needed after changing the sound:
 *
 *   node scripts/render-sound.mjs     (needs Chrome and ffmpeg)
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = join(import.meta.dirname, "../public/sound");
const PORT = 9871;

/** Runs in the browser. Returns 16-bit stereo samples as base64. */
async function render(name) {
  const { exp, max, min, random, sin, cos, PI } = Math;
  const RATE = name === "sea" ? 48000 : 24000; // the others hold nothing above 5 kHz
  const PROGRESSION = [
    [73.42, 146.83, 174.61, 220, 329.63], // D minor 9
    [58.27, 116.54, 174.61, 220, 293.66], // B flat major 7
    [87.31, 130.81, 196, 220, 329.63], // F major 9
    [65.41, 130.81, 196, 293.66, 329.63], // C add 9
  ];
  const CHORD_SECONDS = 17;

  const fill = (context, seconds, sample) => {
    const buffer = context.createBuffer(2, RATE * seconds, RATE);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let last = 0;
      for (let i = 0; i < data.length; i++) data[i] = sample((last = sample.step(last, i / RATE)), i / RATE);
    }
    return buffer;
  };
  // Brown noise. Its colour must not depend on the sample rate.
  const leak = 0.02 * (48000 / RATE);
  const brown = Object.assign((x) => x * 3.2 * Math.sqrt(RATE / 48000), {
    step: (last) => (last + leak * (random() * 2 - 1)) / (1 + leak),
  });
  // The echo of a very large, soft space, losing its high notes as it ages.
  const echo = Object.assign((x, t) => x * exp(-t * 1.15) * min(1, t * 25), {
    step: (last, t) => {
      const dull = min(0.92, 0.35 + t * 0.2) ** (48000 / RATE);
      return last * dull + (random() * 2 - 1) * (1 - dull);
    },
  });
  const gain = (context, value, to) => {
    const node = context.createGain();
    node.gain.value = value;
    node.connect(to);
    return node;
  };

  function chords(context, to) {
    PROGRESSION.forEach((pitches, n) => {
      const at = n * CHORD_SECONDS;
      const end = at + CHORD_SECONDS;
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(500, at);
      filter.frequency.linearRampToValueAtTime(1900, at + CHORD_SECONDS * 0.55);
      filter.frequency.linearRampToValueAtTime(600, end + 6);
      const level = gain(context, 0, to);
      level.gain.setValueAtTime(0, at);
      level.gain.linearRampToValueAtTime(1, at + 6.5);
      level.gain.setValueAtTime(1, end - 2);
      level.gain.linearRampToValueAtTime(0, end + 6);
      filter.connect(level);
      pitches.forEach((pitch, i) => {
        for (const detune of i === 0 ? [0] : [-5, 6]) {
          const tone = context.createOscillator();
          tone.type = i === 0 ? "sine" : "sawtooth";
          tone.frequency.value = pitch;
          tone.detune.value = detune + (random() - 0.5) * 3;
          tone.connect(gain(context, i === 0 ? 0.1 : 0.021, filter));
          tone.start(at);
          tone.stop(end + 6.1);
        }
      });
    });
  }

  function swell(context, to, noise, type, frequency, level, period, q = 0.7) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const volume = gain(context, level, to);
    const wave = context.createOscillator();
    wave.frequency.value = 1 / period;
    wave.connect(gain(context, level * 0.6, volume.gain));
    source.connect(filter).connect(volume);
    source.start();
    wave.start();
  }

  function bell(context, to, pitch, at) {
    for (const [ratio, share, seconds] of [[1, 1, 4.5], [2, 0.3, 2.6], [3.01, 0.09, 1.2]]) {
      const tone = context.createOscillator();
      const level = gain(context, 0, to);
      tone.frequency.value = pitch * ratio;
      level.gain.setValueAtTime(0, at);
      level.gain.linearRampToValueAtTime(0.5 * share, at + 0.05);
      level.gain.exponentialRampToValueAtTime(0.0005, at + seconds);
      tone.connect(level);
      tone.start(at);
      tone.stop(at + seconds + 0.05);
    }
  }

  const reverb = (context) => {
    const node = context.createConvolver();
    node.buffer = fill(context, 5, echo);
    node.connect(context.destination);
    return node;
  };

  const run = async (seconds, build) => {
    const context = new OfflineAudioContext(2, RATE * seconds, RATE);
    build(context);
    const buffer = await context.startRendering();
    return [buffer.getChannelData(0), buffer.getChannelData(1)];
  };

  let channels;
  if (name === "bells") {
    channels = await run(40, (context) => {
      const wet = gain(context, 0.5, reverb(context));
      [293.66, 440, 659.25, 987.77].forEach((pitch, i) => {
        bell(context, wet, pitch, i * 10 + 0.1);
        bell(context, context.destination, pitch, i * 10 + 0.1);
      });
    });
  } else {
    const music = name === "music" || name === "echo";
    const loop = music ? PROGRESSION.length * CHORD_SECONDS : name === "sea" ? 37 : 47;
    const extra = music ? 12 : 3;
    const raw = await run(loop + extra, (context) => {
      if (name === "music") return chords(context, context.destination);
      if (name === "echo") return chords(context, reverb(context));
      const add = (...shape) => swell(context, context.destination, fill(context, loop + extra, brown), ...shape);
      if (name === "sea") {
        // Above: long swells, and the fine hiss of water breaking on itself.
        add("lowpass", 320, 0.55, 17);
        add("bandpass", 1100, 0.34, 11.3);
        add("highpass", 2600, 0.55, 7.7);
      } else {
        // Below: pressure, and something slow and hollow moving through it.
        add("lowpass", 95, 0.62, 23);
        add("bandpass", 210, 0.5, 13.7, 5);
        add("bandpass", 330, 0.2, 19.1, 9);
      }
    });
    // Join the end to the start: a tail rings on into the next round, and
    // noise fades across. Half a second more on each side hides the encoder.
    channels = raw.map((data) => {
      const length = loop * RATE;
      const over = extra * RATE;
      const round = data.slice(0, length);
      for (let i = 0; i < over; i++) {
        const t = (i / over) * (PI / 2);
        round[i] = music ? data[i] + data[i + length] : data[i] * sin(t) + data[i + length] * cos(t);
      }
      return Float32Array.from({ length: length + RATE }, (_, i) => round[(i - RATE / 2 + length) % length]);
    });
  }

  const pcm = new Int16Array(channels[0].length * 2);
  let peak = 0;
  channels.forEach((data, channel) => data.forEach((x, i) => {
    peak = max(peak, Math.abs(x));
    pcm[i * 2 + channel] = max(-1, min(1, x)) * 32767;
  }));
  const bytes = new Uint8Array(pcm.buffer);
  let text = "";
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return { rate: RATE, peak, data: btoa(text) };
}

const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "sound-"))}`, "about:blank",
], { stdio: "ignore" });

try {
  let page;
  for (let i = 0; i < 50 && !page; i++) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const tabs = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).catch(() => []);
    page = tabs.find(({ type }) => type === "page");
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result } = JSON.parse(data);
    waiting.get(id)?.(result);
  };
  const evaluate = (id, expression) => new Promise((resolve) => {
    waiting.set(id, resolve);
    socket.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
  });

  const names = { music: "96k", echo: "80k", sea: "112k", deep: "64k", bells: "80k" };
  await Promise.all(Object.entries(names).map(async ([name, bitrate], i) => {
    const { result, exceptionDetails } = await evaluate(i + 1, `(${render})("${name}")`);
    if (exceptionDetails) throw new Error(`${name}: ${exceptionDetails.exception?.description}`);
    const { rate, peak, data } = result.value;
    const { status, stderr } = spawnSync("ffmpeg", [
      "-y", "-loglevel", "error", "-f", "s16le", "-ar", String(rate), "-ac", "2", "-i", "-",
      "-c:a", "libmp3lame", "-b:a", bitrate, join(OUT, `${name}.mp3`),
    ], { input: Buffer.from(data, "base64") });
    if (status !== 0) throw new Error(String(stderr));
    console.log(`${name}.mp3, peak ${peak.toFixed(2)}`);
  }));
} finally {
  chrome.kill();
}
