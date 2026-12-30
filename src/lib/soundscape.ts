import { asset } from "./asset";

/**
 * The sound of the place, mixed from a few seamless loops.
 *
 *   music, echo, sea ──► water (low-pass, bass shelf) ─► level ─┐
 *   deep (pressure, slow resonance) and far bubbles ────────────┴─► output
 *
 * The loops are made by scripts/render-sound.mjs and loaded once. Every node
 * here is created once too; depth only moves their settings.
 */
export type Stem = "music" | "echo" | "sea" | "deep" | "bells";
const LOOPS = { music: 68, echo: 68, sea: 37, deep: 47 };
/** Notes recorded in bells.mp3, ten seconds apart. */
const BELLS = [293.66, 440, 659.25, 987.77];
const BELL_LEVEL = 0.5;
const MELODY = [293.66, 349.23, 440, 523.25, 587.33, 659.25, 880];

const { abs, exp, max, min, random } = Math;
const smooth = (x: number, from: number, to: number) => {
  const t = min(1, max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Settings for a depth in metres; negative is above the surface. */
export function mix(depth: number) {
  // Partly under is partly muffled: the change spans the crossing itself.
  const under = smooth(depth, -0.45, 0.9);
  const deep = smooth(depth, 1, 45);
  return {
    // Hearing pitch is logarithmic, so the filter closes that way too.
    cutoff: 15000 * (900 / 15000) ** under * (430 / 900) ** deep,
    bass: 5 * under,
    music: 1 - 0.18 * under,
    echo: 0.32 + 0.3 * under + 0.12 * deep,
    // Waves overhead fade out with distance.
    sea: (1 - 0.35 * under) * exp(-max(depth, 0) / 9),
    deep: under * (0.55 + 0.45 * deep),
  };
}

/** Fetches and decodes everything. Needs no running audio, so nothing waits. */
export async function loadStems(signal?: AbortSignal) {
  const load = async (name: Stem) => {
    const response = await fetch(asset(`/sound/${name}.mp3`), { signal });
    if (!response.ok) throw new Error(`Could not load ${name}`);
    // Decoding at the rate it was made at halves the memory of the dark ones.
    const decoder = new OfflineAudioContext(2, 1, name === "sea" ? 48000 : 24000);
    return [name, await decoder.decodeAudioData(await response.arrayBuffer())] as const;
  };
  const names: Stem[] = ["music", "echo", "sea", "deep", "bells"];
  return Object.fromEntries(await Promise.all(names.map(load))) as Record<Stem, AudioBuffer>;
}

export class Soundscape {
  readonly output: GainNode;
  private readonly music: GainNode;
  private readonly deep: GainNode;
  private readonly bells: AudioBuffer;
  private readonly noise: AudioBuffer;
  private readonly controls: Record<keyof ReturnType<typeof mix>, AudioParam>;
  private readonly settings: Partial<ReturnType<typeof mix>> = {};
  private nextNote = 6;
  private nextBubble = 4;

  constructor(private readonly context: BaseAudioContext, stems: Record<Stem, AudioBuffer>) {
    const gain = (value: number, to: AudioNode) => {
      const node = context.createGain();
      node.gain.value = value;
      node.connect(to);
      return node;
    };
    const filter = (type: BiquadFilterType, to: AudioNode) => {
      const node = context.createBiquadFilter();
      node.type = type;
      // Once per block is plenty, and far cheaper than for every sample.
      for (const param of [node.frequency, node.gain, node.Q, node.detune]) param.automationRate = "k-rate";
      node.connect(to);
      return node;
    };
    // Nothing here should ever be loud, whatever happens to overlap.
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 6;
    limiter.connect(context.destination);

    this.output = gain(0, limiter);
    const level = gain(1, this.output);
    const shelf = filter("lowshelf", level);
    shelf.frequency.value = 170;
    const water = filter("lowpass", shelf);
    water.Q.value = 0.4;

    this.music = gain(1, water);
    this.deep = gain(0, this.output);
    const echo = gain(0.32, water);
    const sea = gain(1, water);
    for (const [name, to] of [["music", this.music], ["echo", echo], ["sea", sea], ["deep", this.deep]] as const) {
      const source = context.createBufferSource();
      source.buffer = stems[name];
      source.loop = true;
      // The files repeat a little at both ends, so the join is mid-stream.
      source.loopStart = 0.5;
      source.loopEnd = 0.5 + LOOPS[name];
      source.connect(to);
      source.start(0, 0.5);
    }
    this.bells = stems.bells;
    this.noise = this.createNoise();
    this.controls = {
      cutoff: water.frequency, bass: shelf.gain, music: level.gain,
      echo: echo.gain, sea: sea.gain, deep: this.deep.gain,
    };
  }

  /** Follows the camera. Eases over `ease` seconds, so nothing ever clicks. */
  setDepth(depth: number, at: number, ease = 0.15) {
    const target = mix(depth);
    for (const key of Object.keys(target) as (keyof typeof target)[]) {
      const before = this.settings[key];
      // Nobody hears a change this small.
      if (before !== undefined && abs(target[key] - before) <= 0.004 * max(abs(before), 0.2)) continue;
      this.settings[key] = target[key];
      this.controls[key].setTargetAtTime(target[key], at, ease);
    }
  }

  /** Composes ahead to the given time. Slow, sparse and never quite repeating. */
  compose(from: number, until: number) {
    this.nextNote = max(this.nextNote, from);
    this.nextBubble = max(this.nextBubble, from);
    while (this.nextNote < until) {
      const pitch = MELODY[(random() * MELODY.length) | 0];
      this.playNote(pitch, this.nextNote, 0.05 + random() * 0.03);
      if (random() < 0.35) this.playNote(pitch * 1.5, this.nextNote + 0.7 + random() * 0.5, 0.02);
      this.nextNote += 4.5 + random() * 7;
    }
    while (this.nextBubble < until) {
      const count = 2 + ((random() * 4) | 0);
      let at = this.nextBubble;
      for (let i = 0; i < count; i++) this.playBubble((at += 0.06 + random() * 0.22));
      this.nextBubble += 6 + random() * 12;
    }
  }

  /** A soft, distant bell: the nearest recorded one, tuned to pitch. */
  playNote(pitch: number, at: number, level: number) {
    const distance = (bell: number) => abs(Math.log(bell / pitch));
    const nearest = BELLS.reduce((best, bell, i) => (distance(bell) < distance(BELLS[best]) ? i : best), 0);
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = this.bells;
    source.playbackRate.value = pitch / BELLS[nearest];
    gain.gain.value = level / BELL_LEVEL;
    source.connect(gain).connect(this.music);
    source.start(at, nearest * 10 + 0.05, 9.8);
  }

  /** Water closing over, or falling away: a breath of low noise. */
  pass(at: number, down: boolean) {
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    source.buffer = this.noise;
    filter.type = "lowpass";
    filter.frequency.automationRate = "k-rate";
    filter.frequency.setValueAtTime(down ? 1500 : 260, at);
    filter.frequency.exponentialRampToValueAtTime(down ? 180 : 1700, at + 1.3);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.42, at + 0.3);
    gain.gain.setTargetAtTime(0, at + 0.4, 0.55);
    source.connect(filter).connect(gain).connect(this.output);
    source.start(at);
    source.stop(at + 4);
  }

  /** One small bubble, far away: a round tone that rises slightly. */
  private playBubble(at: number) {
    const tone = this.context.createOscillator();
    const gain = this.context.createGain();
    const pitch = 230 + random() * 260;
    const seconds = 0.07 + random() * 0.08;
    tone.frequency.setValueAtTime(pitch, at);
    tone.frequency.exponentialRampToValueAtTime(pitch * 1.35, at + seconds);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.012 + random() * 0.014, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    tone.connect(gain).connect(this.deep);
    tone.start(at);
    tone.stop(at + seconds + 0.02);
  }

  /** Four seconds of brown noise: deep and soft, unlike the hiss of white. */
  private createNoise() {
    const rate = 24000;
    const buffer = this.context.createBuffer(1, rate * 4, rate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.04 * (random() * 2 - 1)) / 1.04;
      data[i] = last * 2.26;
    }
    return buffer;
  }
}
