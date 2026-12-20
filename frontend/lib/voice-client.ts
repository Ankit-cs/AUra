"use client";

export const LOCALE_BY_LANG: Record<string, string> = {
  en: "en-IN",
  hi: "hi-IN",
  hinglish: "hi-IN",
  gu: "gu-IN",
  mr: "mr-IN",
  ta: "ta-IN",
  te: "te-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  bn: "bn-IN",
  pa: "pa-IN",
  as: "as-IN",
  or: "or-IN",
};

let _ambientCtx: AudioContext | null = null;
let _ambientGain: GainNode | null = null;
let _ambientSrc: AudioBufferSourceNode | null = null;

export function setBrowserAmbient(preset: "none" | "office" | "call_center"): void {
  if (typeof window === "undefined") return;
  try {
    if (preset === "none") {
      if (_ambientSrc) {
        try {
          _ambientSrc.stop();
        } catch {
          /* ignore */
        }
        _ambientSrc = null;
      }
      if (_ambientCtx) {
        void _ambientCtx.close();
        _ambientCtx = null;
        _ambientGain = null;
      }
      return;
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!_ambientCtx) _ambientCtx = new Ctx();
    if (_ambientCtx.state === "suspended") void _ambientCtx.resume();
    if (_ambientSrc) {
      try {
        _ambientSrc.stop();
      } catch {
        /* ignore */
      }
      _ambientSrc = null;
    }
    const sr = _ambientCtx.sampleRate;
    const buf = _ambientCtx.createBuffer(1, sr * 2, sr);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 1.4;
    }
    const src = _ambientCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = _ambientCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = preset === "call_center" ? 520 : 280;
    filter.Q.value = 0.8;
    const gain = _ambientCtx.createGain();
    gain.gain.value = preset === "call_center" ? 0.045 : 0.025;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(_ambientCtx.destination);
    src.start();
    _ambientSrc = src;
    _ambientGain = gain;
  } catch {
    /* ignore audio context restrictions */
  }
}

export interface VoiceStatus {
  server_voice: boolean;
  streaming: boolean;
  gemini_live?: boolean;
  stt_model?: string;
  tts_model?: string;
  speaker?: string;
  fallback?: string;
}

const TARGET_RATE = 16000;
const END_SILENCE_MS = 750;
const MIN_SPEECH_MS = 250;
const BARGE_IN_MS = 220;
const ECHO_TAIL_MS = 450;

export function encodeWav(chunks: Float32Array[], sampleRate: number): Blob {
  const len = chunks.reduce((n, c) => n + c.length, 0);
  const merged = new Float32Array(len);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }
  const ratio = sampleRate / TARGET_RATE;
  const out = new Int16Array(Math.floor(merged.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const s = Math.max(-1, Math.min(1, merged[Math.floor(i * ratio)]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const buf = new ArrayBuffer(44 + out.length * 2);
  const v = new DataView(buf);
  const writeStr = (pos: number, str: string) => {
    for (let i = 0; i < str.length; i++) v.setUint8(pos + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  v.setUint32(4, 36 + out.length * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, TARGET_RATE, true);
  v.setUint32(28, TARGET_RATE * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  writeStr(36, "data");
  v.setUint32(40, out.length * 2, true);
  new Int16Array(buf, 44).set(out);
  return new Blob([buf], { type: "audio/wav" });
}

export async function fetchVoiceStatus(): Promise<VoiceStatus> {
  try {
    const res = await fetch("/api/backend/api/voice/status", { cache: "no-store" });
    if (res.ok) return (await res.json()) as VoiceStatus;
  } catch {
    /* backend offline */
  }
  return { server_voice: false, streaming: false, fallback: "browser Web Speech API" };
}

let _sharedAudio: HTMLAudioElement | null = null;
let _unlockCtx: AudioContext | null = null;
let _speechPrimed = false;
const SILENT_WAV_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!_sharedAudio) {
    _sharedAudio = new Audio();
    _sharedAudio.setAttribute("playsinline", "true");
    _sharedAudio.preload = "auto";
  }
  return _sharedAudio;
}

/** Call synchronously inside a click/tap handler before any await so iOS Safari and Android Chrome allow async TTS playback. */
export function unlockMobileAudio(): void {
  if (typeof window === "undefined") return;
  try {
    const audio = getSharedAudio();
    if (audio && audio.paused && !audio.src) {
      audio.src = SILENT_WAV_URI;
      void audio.play().then(() => {
        audio.pause();
        audio.currentTime = 0;
      }).catch(() => {
        /* ignore if still locked */
      });
    }
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      if (!_unlockCtx) _unlockCtx = new Ctx();
      if (_unlockCtx.state === "suspended") void _unlockCtx.resume();
    }
    if ("speechSynthesis" in window && !_speechPrimed) {
      _speechPrimed = true;
      window.speechSynthesis.getVoices();
      const u = new SpeechSynthesisUtterance("");
      u.volume = 0;
      window.speechSynthesis.speak(u);
    }
  } catch {
    /* ignore */
  }
}

export async function playBase64Audio(
  b64: string,
  codec = "wav",
  onDone?: () => void
): Promise<HTMLAudioElement | null> {
  const fmt = codec === "mp3" ? "mpeg" : codec || "wav";
  const src = `data:audio/${fmt};base64,${b64}`;
  const audio = getSharedAudio();
  if (!audio) return null;
  audio.pause();
  audio.src = src;
  audio.onended = () => onDone?.();
  try {
    await audio.play();
    return audio;
  } catch {
    // Fallback via unlocked Web Audio API buffer if HTMLAudioElement playback is still restricted
    if (_unlockCtx) {
      try {
        if (_unlockCtx.state === "suspended") await _unlockCtx.resume();
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const decoded = await _unlockCtx.decodeAudioData(bytes.buffer.slice(0));
        const node = _unlockCtx.createBufferSource();
        node.buffer = decoded;
        node.connect(_unlockCtx.destination);
        node.onended = () => onDone?.();
        node.start(0);
        return audio;
      } catch {
        /* ignore */
      }
    }
    throw new Error("mobile audio playback blocked");
  }
}

export async function playServerTts(
  text: string,
  lang = "hinglish",
  onDone?: () => void,
  ambient = "none"
): Promise<HTMLAudioElement | null> {
  try {
    const res = await fetch(
      `/api/backend/api/tts?lang=${encodeURIComponent(lang)}&ambient=${encodeURIComponent(ambient)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      }
    );
    if (!res.ok) throw new Error("tts unavailable");
    const data = (await res.json()) as { audio_b64?: string; audio_codec?: string };
    if (!data.audio_b64) throw new Error("empty audio");
    return await playBase64Audio(data.audio_b64, data.audio_codec || "wav", onDone);
  } catch {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const u = new SpeechSynthesisUtterance(text);
      const targetLang = LOCALE_BY_LANG[lang] || "en-IN";
      u.lang = targetLang;
      const voices = window.speechSynthesis.getVoices();
      const prefix = targetLang.split("-")[0].toLowerCase();
      const match =
        voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith("en"));
      if (match) u.voice = match;
      u.onend = () => onDone?.();
      window.speechSynthesis.speak(u);
    } else {
      onDone?.();
    }
    return null;
  }
}

export class ServerVoiceClient {
  private ctx: AudioContext | null = null;
  private src: MediaStreamAudioSourceNode | null = null;
  private proc: AudioWorkletNode | null = null;
  private mute: GainNode | null = null;
  private stream: MediaStream | null = null;
  private floor = 0.01;
  private active = false;
  private frames: Float32Array[] = [];
  private speaking = false;
  private speechMs = 0;
  private silenceMs = 0;
  private busy = false;
  private onsetAt = 0;
  private overlap = false;
  private quietUntil = 0;
  private playTap: AnalyserNode | null = null;
  private playLevel = 0;
  private tapBuf = new Float32Array(1024);
  private player: HTMLAudioElement | null = null;
  private generation = 0;

  async start(handlers: {
    onSpeechStart?: () => void;
    onTurn: (wav: Blob, meta?: { overlap: boolean }) => Promise<void>;
    onBargeIn?: (stopMs: number) => void;
  }): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
    this.ctx = new AudioContext();
    if (this.ctx.state === "suspended") await this.ctx.resume();
    await this.ctx.audioWorklet.addModule("/pcm-worklet.js");
    this.src = this.ctx.createMediaStreamSource(this.stream);
    this.proc = new AudioWorkletNode(this.ctx, "pcm-capture", { processorOptions: { mode: "float" } });
    this.mute = this.ctx.createGain();
    this.mute.gain.value = 0;
    this.src.connect(this.proc);
    this.proc.connect(this.mute);
    this.mute.connect(this.ctx.destination);
    this.active = true;

    this.proc.port.onmessage = (ev: MessageEvent<ArrayBuffer>) => {
      if (!this.active || !this.ctx) return;
      const buf = new Float32Array(ev.data);
      const ms = (buf.length / this.ctx.sampleRate) * 1000;
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      const now = performance.now();
      if (!this.player && now < this.quietUntil) {
        this.frames = [];
        this.speechMs = 0;
        this.silenceMs = 0;
        this.speaking = false;
        return;
      }
      if (!this.speaking && !this.player) this.floor = this.floor * 0.95 + rms * 0.05;
      if (this.player && this.playTap) {
        this.playTap.getFloatTimeDomainData(this.tapBuf);
        let p = 0;
        for (let i = 0; i < this.tapBuf.length; i++) p += this.tapBuf[i] * this.tapBuf[i];
        this.playLevel = Math.max(Math.sqrt(p / this.tapBuf.length), this.playLevel * 0.97);
      }
      const voiced = this.player
        ? rms > Math.max(0.08, this.floor * 10, this.playLevel * 0.6)
        : rms > Math.max(0.015, this.floor * 3);

      if (voiced) {
        if (this.speechMs === 0) this.onsetAt = performance.now();
        this.speechMs += ms;
        this.silenceMs = 0;
        if (this.player && this.speechMs >= BARGE_IN_MS) {
          this.stopPlayback();
          handlers.onBargeIn?.(Math.round(performance.now() - this.onsetAt));
        }
        if (!this.speaking && this.speechMs >= 60) {
          this.speaking = true;
          this.overlap = Boolean(this.player);
          handlers.onSpeechStart?.();
        }
      } else if (this.speaking) {
        this.silenceMs += ms;
      } else {
        this.speechMs = 0;
        this.frames = this.frames.slice(-4);
      }

      if (this.speaking || this.frames.length < 4) this.frames.push(new Float32Array(buf));

      if (this.speaking && this.silenceMs >= END_SILENCE_MS) {
        const turn = this.frames;
        const overlapped = this.overlap;
        this.frames = [];
        this.speaking = false;
        this.overlap = false;
        this.silenceMs = 0;
        const total = this.speechMs;
        this.speechMs = 0;
        if (total >= MIN_SPEECH_MS && !this.busy) {
          this.busy = true;
          const wav = encodeWav(turn, this.ctx.sampleRate);
          void handlers.onTurn(wav, { overlap: overlapped }).finally(() => {
            this.busy = false;
          });
        }
      }
    };
  }

  play(b64: string, codec = "wav", onEnd?: () => void): void {
    this.stopPlayback();
    const gen = this.generation;
    const fmt = codec === "mp3" ? "mpeg" : codec;
    this.player = new Audio(`data:audio/${fmt};base64,${b64}`);
    this.playTap = null;
    if (this.ctx && this.ctx.state === "running") {
      try {
        const node = this.ctx.createMediaElementSource(this.player);
        const tap = this.ctx.createAnalyser();
        tap.fftSize = 1024;
        node.connect(tap);
        tap.connect(this.ctx.destination);
        this.playTap = tap;
      } catch {
        /* ignore */
      }
    }
    const finish = () => {
      this.player = null;
      this.playTap = null;
      this.playLevel = 0;
      this.quietUntil = performance.now() + ECHO_TAIL_MS;
      if (gen === this.generation) onEnd?.();
    };
    this.player.onended = finish;
    this.player.play().catch(finish);
  }

  stopPlayback(): void {
    this.generation++;
    if (this.player) {
      this.player.pause();
      this.player = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  stop(): void {
    this.active = false;
    this.stopPlayback();
    try {
      if (this.proc) {
        this.proc.port.onmessage = null;
        this.proc.disconnect();
      }
      this.mute?.disconnect();
      this.src?.disconnect();
      void this.ctx?.close();
    } catch {
      /* ignore */
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.proc = null;
    this.mute = null;
    this.src = null;
    this.ctx = null;
    this.stream = null;
  }
}

export class StreamVoiceClient {
  private ws: WebSocket | null = null;
  private ctx: AudioContext | null = null;
  private src: MediaStreamAudioSourceNode | null = null;
  private proc: AudioWorkletNode | null = null;
  private mute: GainNode | null = null;
  private stream: MediaStream | null = null;
  private queue: { gen: number; mark?: number; src: string }[] = [];
  private player: HTMLAudioElement | null = null;
  private generation = 0;

  async start(
    callId: string,
    stateHeader: string,
    handlers: {
      onEvent?: (ev: Record<string, unknown>) => void;
      onBargeIn?: () => void;
      onIdle?: () => void;
      onClose?: (code: number) => void;
    }
  ): Promise<void> {
    const wsBase =
      process.env.NEXT_PUBLIC_WS_BACKEND_URL ||
      (typeof window !== "undefined" && window.location.protocol === "https:"
        ? "wss://127.0.0.1:8000"
        : "ws://127.0.0.1:8000");

    this.ws = new WebSocket(`${wsBase}/api/calls/${callId}/stream`);
    this.ws.binaryType = "arraybuffer";

    await new Promise<void>((resolve, reject) => {
      if (!this.ws) return reject(new Error("no ws"));
      this.ws.onopen = () => resolve();
      this.ws.onerror = () => reject(new Error("WebSocket stream unavailable"));
    });

    this.ws.send(JSON.stringify({ type: "auth", state: stateHeader }));
    this.ws.onclose = (ev) => handlers.onClose?.(ev.code);
    this.ws.onmessage = (m) => {
      try {
        const ev = JSON.parse(String(m.data)) as Record<string, unknown>;
        if (ev.type === "audio") {
          if (!ev.audio_b64) {
            handlers.onEvent?.({ type: "text_only", text: ev.text });
            return;
          }
          const fmt = ev.codec === "mp3" ? "mpeg" : String(ev.codec || "wav");
          this.queue.push({
            gen: this.generation,
            mark: typeof ev.mark === "number" ? ev.mark : undefined,
            src: `data:audio/${fmt};base64,${String(ev.audio_b64)}`,
          });
          if (!this.player) this.next(handlers);
        } else if (ev.type === "stop") {
          this.cut();
          handlers.onBargeIn?.();
        } else {
          handlers.onEvent?.(ev);
        }
      } catch {
        /* ignore malformed frame */
      }
    };

    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
    this.ctx = new AudioContext();
    if (this.ctx.state === "suspended") await this.ctx.resume();
    await this.ctx.audioWorklet.addModule("/pcm-worklet.js");
    this.src = this.ctx.createMediaStreamSource(this.stream);
    this.proc = new AudioWorkletNode(this.ctx, "pcm-capture", {
      processorOptions: { mode: "pcm16", targetRate: TARGET_RATE },
    });
    this.mute = this.ctx.createGain();
    this.mute.gain.value = 0;
    this.src.connect(this.proc);
    this.proc.connect(this.mute);
    this.mute.connect(this.ctx.destination);
    this.proc.port.onmessage = (ev: MessageEvent<ArrayBuffer>) => {
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(ev.data);
    };
  }

  private next(handlers: { onIdle?: () => void }): void {
    const item = this.queue.shift();
    if (!item) {
      this.player = null;
      this.ack("all");
      handlers.onIdle?.();
      return;
    }
    if (item.gen !== this.generation) return this.next(handlers);
    this.player = new Audio(item.src);
    const done = () => {
      this.ack(item.mark);
      this.next(handlers);
    };
    this.player.onended = done;
    this.player.play().catch(done);
  }

  private ack(seq?: number | string): void {
    if (seq != null && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: "played", seq }));
    }
  }

  cut(): void {
    this.generation++;
    this.queue = [];
    if (this.player) {
      this.player.pause();
      this.player = null;
    }
  }

  sendKeypad(digits: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: "keypad", digits }));
    }
  }

  stop(): void {
    this.cut();
    try {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "hangup" }));
      }
      this.ws?.close();
    } catch {
      /* ignore */
    }
    try {
      if (this.proc) {
        this.proc.port.onmessage = null;
        this.proc.disconnect();
      }
      this.mute?.disconnect();
      this.src?.disconnect();
      void this.ctx?.close();
    } catch {
      /* ignore */
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ws = null;
    this.proc = null;
    this.mute = null;
    this.src = null;
    this.ctx = null;
    this.stream = null;
  }
}

export class StreetNoiseSimulator {
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;

  start(): void {
    if (this.ctx || typeof window === "undefined") return;
    const ctx = new AudioContext();
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.5;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 950;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0.08;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    this.ctx = ctx;
    this.source = source;
    this.gain = gain;
  }

  stop(): void {
    try {
      this.source?.stop();
      this.source?.disconnect();
      this.gain?.disconnect();
      void this.ctx?.close();
    } catch {
      /* ignore */
    }
    this.ctx = null;
    this.source = null;
    this.gain = null;
  }
}

export class GeminiLiveClient {
  private ws: WebSocket | null = null;
  private ctx: AudioContext | null = null;
  private playCtx: AudioContext | null = null;
  private src: MediaStreamAudioSourceNode | null = null;
  private proc: AudioWorkletNode | null = null;
  private mute: GainNode | null = null;
  private stream: MediaStream | null = null;
  private nextPlayTime = 0;

  async start(handlers: {
    onReady?: () => void;
    onTranscript?: (text: string) => void;
    onError?: (err: string) => void;
    onClose?: () => void;
  }): Promise<void> {
    const wsBase =
      process.env.NEXT_PUBLIC_WS_BACKEND_URL ||
      (typeof window !== "undefined" && window.location.protocol === "https:"
        ? "wss://127.0.0.1:8000"
        : "ws://127.0.0.1:8000");

    this.ws = new WebSocket(`${wsBase}/api/voice/gemini-live`);
    this.ws.binaryType = "arraybuffer";

    await new Promise<void>((resolve, reject) => {
      if (!this.ws) return reject(new Error("no ws"));
      this.ws.onopen = () => resolve();
      this.ws.onerror = () => reject(new Error("Gemini Live WebSocket unavailable"));
    });

    this.playCtx = new AudioContext({ sampleRate: 24000 });
    this.nextPlayTime = this.playCtx.currentTime;

    this.ws.onclose = () => handlers.onClose?.();
    this.ws.onmessage = (m) => {
      try {
        const ev = JSON.parse(String(m.data)) as Record<string, unknown>;
        if (ev.type === "ready") handlers.onReady?.();
        else if (ev.type === "error") handlers.onError?.(String(ev.error || "Gemini Live error"));
        else if (ev.type === "transcript" && ev.text) handlers.onTranscript?.(String(ev.text));
        else if (ev.type === "stop" && this.playCtx) {
          this.nextPlayTime = this.playCtx.currentTime;
        } else if (ev.type === "audio" && ev.audio_b64 && this.playCtx) {
          const bin = atob(String(ev.audio_b64));
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const int16 = new Int16Array(bytes.buffer);
          const float32 = new Float32Array(int16.length);
          for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 0x8000;
          const buf = this.playCtx.createBuffer(1, float32.length, 24000);
          buf.copyToChannel(float32, 0);
          const srcNode = this.playCtx.createBufferSource();
          srcNode.buffer = buf;
          srcNode.connect(this.playCtx.destination);
          const when = Math.max(this.playCtx.currentTime, this.nextPlayTime);
          srcNode.start(when);
          this.nextPlayTime = when + buf.duration;
        }
      } catch {
        /* ignore */
      }
    };

    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
    this.ctx = new AudioContext();
    if (this.ctx.state === "suspended") await this.ctx.resume();
    await this.ctx.audioWorklet.addModule("/pcm-worklet.js");
    this.src = this.ctx.createMediaStreamSource(this.stream);
    this.proc = new AudioWorkletNode(this.ctx, "pcm-capture", {
      processorOptions: { mode: "pcm16", targetRate: TARGET_RATE },
    });
    this.mute = this.ctx.createGain();
    this.mute.gain.value = 0;
    this.src.connect(this.proc);
    this.proc.connect(this.mute);
    this.mute.connect(this.ctx.destination);
    this.proc.port.onmessage = (ev: MessageEvent<ArrayBuffer>) => {
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(ev.data);
    };
  }

  stop(): void {
    try {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "hangup" }));
      }
      this.ws?.close();
    } catch {
      /* ignore */
    }
    try {
      if (this.proc) {
        this.proc.port.onmessage = null;
        this.proc.disconnect();
      }
      this.mute?.disconnect();
      this.src?.disconnect();
      void this.ctx?.close();
      void this.playCtx?.close();
    } catch {
      /* ignore */
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ws = null;
    this.proc = null;
    this.mute = null;
    this.src = null;
    this.ctx = null;
    this.playCtx = null;
    this.stream = null;
  }
}
