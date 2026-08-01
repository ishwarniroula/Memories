/**
 * Ambient sound engine — everything is synthesised with WebAudio so the site
 * ships with no audio assets. A gentle wind bed + sparse piano notes + chimes.
 * It only starts after the visitor's first interaction (browser autoplay rules).
 *
 * If the visitor uploads "Every Breath You Take" as an mp3, it plays as the
 * love song (looped) on top of the ambience. The engine discovers the file
 * dynamically from the platform's upload manifest, and falls back to common
 * filenames — so any upload name works. If no song is present, the synth
 * ambience carries the scene on its own.
 */

type Note = { freq: number; at: number; dur: number; gain: number };

const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

/** Where the upload manifest might be served from. */
const MANIFEST_PATHS = ["/vly-assets.json", "/.vly-assets.json"];

/** Fallback names tried when the manifest can't be read. */
const SONG_CANDIDATES = [
  "/audio/every-breath-you-take.mp3",
  "/assets/every-breath-you-take.mp3",
  "/assets/Every Breath You Take.mp3",
  "/audio/song.mp3",
  "/assets/song.mp3",
  "/audio/music.mp3",
  "/assets/music.mp3",
  "/assets/every-breath.mp3",
  "/assets/every-breath-you-take.mp3",
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private windGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = false;
  private started = false;
  private songEl: HTMLAudioElement | null = null;
  private songStarted = false;
  private songUrl: string | null = null;
  private candidateIdx = 0;

  /** Must be called from a user gesture. Safe to call repeatedly. */
  init() {
    if (this.started) {
      // A later gesture arrived — resume the context and retry the song.
      if (this.ctx?.state === "suspended") void this.ctx.resume();
      this.kickSong();
      return;
    }
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);

      // Shared noise buffer for wind + rustles
      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      this.startWind();
      this.started = true;
      void this.startSong();
    } catch {
      this.started = false;
    }
  }

  toggle() {
    this.muted = !this.muted;
    if (this.ctx && this.master) {
      this.master.gain.linearRampToValueAtTime(this.muted ? 0 : 0.5, this.ctx.currentTime + 0.4);
    }
    if (this.songEl) {
      if (this.muted) this.songEl.pause();
      else if (this.songStarted) void this.songEl.play().catch(() => undefined);
    }
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }

  /** Resolves where the uploaded song lives, if anywhere. */
  private async resolveSongUrl(): Promise<string | null> {
    for (const path of MANIFEST_PATHS) {
      try {
        const res = await fetch(path, { cache: "no-store" });
        if (!res.ok) continue;
        const data = (await res.json()) as {
          assets?: Array<{ fileName?: string; filePath?: string }>;
        };
        const mp3 = (data.assets ?? []).find((a) =>
          /\.(mp3|m4a|ogg|wav|aac|flac)$/i.test(`${a.fileName ?? ""} ${a.filePath ?? ""}`),
        );
        if (mp3?.fileName) return `/assets/${encodeURIComponent(mp3.fileName)}`;
        if (mp3?.filePath) {
          const name = mp3.filePath.split("/").pop();
          if (name) return `/assets/${encodeURIComponent(name)}`;
        }
      } catch {
        /* try the next manifest path */
      }
    }
    return null;
  }

  /** Kick off song loading: manifest discovery first, then name fallbacks. */
  private async startSong() {
    if (this.songStarted || this.songEl || this.songUrl) return;
    const discovered = await this.resolveSongUrl();
    if (discovered) {
      this.songUrl = discovered;
      this.loadSong(discovered);
      return;
    }
    this.loadSong(SONG_CANDIDATES[this.candidateIdx] ?? "");
  }

  /** Attach a looped <audio> for the given url; walk fallbacks on failure. */
  private loadSong(url: string) {
    if (!url || this.songEl || this.songStarted || this.songUrl) return;
    try {
      const el = new Audio(url);
      el.loop = true;
      el.volume = 0.55;
      el.preload = "auto";

      const onError = () => {
        el.removeEventListener("error", onError);
        el.removeEventListener("loadeddata", onLoaded);
        this.songEl = null;
        this.candidateIdx += 1;
        if (this.candidateIdx < SONG_CANDIDATES.length) {
          this.loadSong(SONG_CANDIDATES[this.candidateIdx]);
        }
      };
      const onLoaded = () => {
        el.removeEventListener("error", onError);
        el.removeEventListener("loadeddata", onLoaded);
        this.songEl = el;
        this.songStarted = true;
        if (!this.muted) {
          void el.play().catch(() => undefined);
        }
      };

      el.addEventListener("error", onError);
      el.addEventListener("loadeddata", onLoaded);
    } catch {
      this.candidateIdx += 1;
      if (this.candidateIdx < SONG_CANDIDATES.length) {
        this.loadSong(SONG_CANDIDATES[this.candidateIdx]);
      }
    }
  }

  /** Retry playback now that a user gesture has unlocked audio. */
  private kickSong() {
    const el = this.songEl;
    if (el && el.paused && !this.muted) {
      void el.play().catch(() => undefined);
    }
  }

  private startWind() {
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.05;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain);
    lfoGain.connect(this.windGain.gain);
    src.connect(lp);
    lp.connect(this.windGain);
    this.windGain.connect(this.master);
    src.start();
    lfo.start();
  }

  /** A single soft piano-ish note (sine + harmonic, exponential decay). */
  private note({ freq, at, dur, gain }: Note) {
    if (!this.ctx || !this.master || this.muted) return;
    const t = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const osc2 = this.ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = freq * 2.001;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2600;
    osc.connect(lp);
    osc2.connect(lp);
    lp.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + dur + 0.1);
    osc2.stop(t + dur + 0.1);
  }

  /** Gentle random arpeggio — used for section changes & ambience. */
  arpeggio(count = 4, spread = 0.16, base = 0) {
    const notes: number[] = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(Math.random() * PENTATONIC.length);
      notes.push(PENTATONIC[idx] * (1 + base));
    }
    notes.forEach((f, i) =>
      this.note({ freq: f, at: i * spread, dur: 2.4 + Math.random(), gain: 0.05 }),
    );
  }

  /** A single warm chime (hover, sparks). */
  chime() {
    if (!this.ctx || this.muted) return;
    const base = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
    this.note({ freq: base * 2, at: 0, dur: 1.6, gain: 0.035 });
    this.note({ freq: base * 3, at: 0.06, dur: 1.4, gain: 0.02 });
  }

  /** Deep heartbeat for the intro. */
  heartbeat() {
    if (!this.ctx || this.muted) return;
    this.note({ freq: 58, at: 0, dur: 0.9, gain: 0.16 });
    this.note({ freq: 52, at: 0.22, dur: 0.8, gain: 0.13 });
  }

  /** Paper rustle — filtered noise burst. */
  rustle(strength = 0.4) {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1800 + Math.random() * 800;
    const g = this.ctx.createGain();
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(strength * 0.25, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.6);
  }

  /** Tiny sparkle — used by cursor trail & fireworks. */
  spark() {
    this.chime();
  }
}

export const sound = new SoundEngine();
