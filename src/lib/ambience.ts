import { Soundscape, loadStems } from "./soundscape";

const VOLUME = 0.5;
const COMPOSE_AHEAD = 8;
/** Where the choice is kept, for this visit only: each new one starts with sound. */
const CHOICE = "sound";
/** Seconds between updates while the camera moves. The settings glide. */
const UPDATE_EVERY = 0.08;

/**
 * Plays the soundscape. On unless the visitor has switched it off, and silent
 * in a hidden tab. The 3D camera reports its depth here on every frame.
 */
class Ambience {
  private context?: AudioContext;
  private sound?: Soundscape;
  private loading?: AbortController;
  private stems?: ReturnType<typeof loadStems>;
  private suspendTimer = 0;
  private composer = 0;
  private playing = false;
  private depth = -1.5;
  private heard = -1.5;
  private updated = 0;

  /** Whether to play without being asked. Not for those who are saving data. */
  get wanted() {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    try {
      const choice = sessionStorage.getItem(CHOICE);
      return choice ? choice === "on" : !connection?.saveData;
    } catch {
      return true;
    }
  }

  remember(on: boolean) {
    try {
      sessionStorage.setItem(CHOICE, on ? "on" : "off");
    } catch {
      // Storage can be blocked. The choice then lasts for this visit.
    }
  }

  /** Fetches the sound ahead of time, so that it answers the first touch at once. */
  prepare() {
    this.stems ??= loadStems();
    // If it fails, start() tries again and reports it.
    this.stems.catch(() => (this.stems = undefined));
  }

  /** Whether the browser lets this page play before it has been touched. */
  async allowed() {
    const context = (this.context ??= new AudioContext({ latencyHint: 0.2 }));
    if (context.state !== "running") await new Promise((resolve) => setTimeout(resolve, 400));
    return this.context === context && context.state === "running";
  }

  /** Needs a click, a tap or a key press first, unless allowed() says otherwise. */
  async start() {
    window.clearTimeout(this.suspendTimer);
    this.playing = true;
    // A long buffer: this is not an instrument, and it must never stutter,
    // however busy the 3D scene keeps the computer.
    this.context ??= new AudioContext({ latencyHint: 0.2 });
    const { context } = this;
    await context.resume();
    if (!this.sound && !this.loading) {
      const loading = (this.loading = new AbortController());
      try {
        const stems = await (this.stems ?? loadStems(loading.signal));
        if (!loading.signal.aborted) this.sound = new Soundscape(context, stems);
        this.stems = undefined;
      } catch (error) {
        if (!loading.signal.aborted) console.warn("Sound is unavailable.", error);
      }
      if (this.loading === loading) this.loading = undefined;
    }
    // The visitor may have changed their mind, or left, in the meantime.
    const { sound } = this;
    if (!this.playing || this.context !== context || !sound) return;
    this.heard = this.depth;
    sound.setDepth(this.depth, context.currentTime);
    const compose = () => sound.compose(context.currentTime + 0.1, context.currentTime + COMPOSE_AHEAD);
    compose();
    window.clearInterval(this.composer);
    this.composer = window.setInterval(compose, 2000);
    this.fade(VOLUME, 2.5);
  }

  stop() {
    if (!this.playing) return;
    this.playing = false;
    window.clearInterval(this.composer);
    this.fade(0, 1.2);
    this.suspendTimer = window.setTimeout(() => void this.context?.suspend(), 1800);
  }

  /** Releases the audio device and everything that was scheduled. */
  dispose() {
    this.stop();
    window.clearTimeout(this.suspendTimer);
    this.loading?.abort();
    void this.context?.close();
    this.loading = undefined;
    this.context = undefined;
    this.sound = undefined;
  }

  /** Metres of water above the camera; negative above the surface. */
  setDepth(depth: number) {
    this.depth = depth;
    if (!this.playing || !this.context || !this.sound) return;
    const now = this.context.currentTime;
    const crossed = this.heard * depth < 0;
    if (!crossed && now - this.updated < UPDATE_EVERY) return;
    // A menu link can move the camera a long way at once; sound takes its time.
    const jump = Math.abs(depth - this.heard) > 5;
    this.updated = now;
    this.heard = depth;
    this.sound.setDepth(depth, now, jump ? 0.6 : 0.15);
    if (crossed && !jump) this.sound.pass(now, depth > 0);
  }

  /** A quiet note for arriving somewhere. Silent unless sound is on. */
  chime(step = 0) {
    if (!this.playing || !this.context) return;
    const pitch = 293.66 * [1, 1.189, 1.498, 1.782, 2][step % 5];
    this.sound?.playNote(pitch, this.context.currentTime + 0.02, 0.05);
  }

  private fade(level: number, seconds: number) {
    if (!this.context || !this.sound) return;
    const { gain } = this.sound.output;
    const now = this.context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(level, now, seconds / 3);
  }
}

export const ambience = new Ambience();
