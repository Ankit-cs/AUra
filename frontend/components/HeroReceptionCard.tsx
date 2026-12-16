import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, Play, Square, Mic, MicOff, AlertCircle, X, Radio } from 'lucide-react';
import corporateBg from '../assets/images/au_retail_banking.jpg';
import hospitalBg from '../assets/images/au_card_fraud.jpg';
import hotelBg from '../assets/images/au_wealth_fd.jpg';
import officeBg from '../assets/images/au_card_fraud.jpg';

type LanguageKey = 'English' | 'Hindi' | 'Telugu';
type OrbStatus = 'idle' | 'listening' | 'speaking' | 'processing';
export type EnvironmentKey = 'Corporate' | 'Hospital' | 'Hotel' | 'RealEstate';

export const HERO_ENVIRONMENTS: Record<
  EnvironmentKey,
  { label: string; src: string; alt: string }
> = {
  Corporate: {
    label: 'Retail Banking',
    src: corporateBg.src,
    alt: 'Modern AU Bank retail branch reception desk environment',
  },
  Hospital: {
    label: 'Card & Fraud',
    src: hospitalBg.src,
    alt: 'AU Bank card security and fraud support desk',
  },
  Hotel: {
    label: 'Wealth & FD',
    src: hotelBg.src,
    alt: 'AU Bank wealth management and fixed deposit desk',
  },
  RealEstate: {
    label: 'Loans & EMI',
    src: officeBg.src,
    alt: 'AU Bank loans and EMI support desk',
  },
};

interface HeroReceptionCardProps {
  selectedEnv: EnvironmentKey;
  onSelectEnv: (env: EnvironmentKey) => void;
  tilt: { rotateX: number; rotateY: number; shiftX: number; shiftY: number };
}

const LANGUAGE_DEMOS: Record<
  LanguageKey,
  {
    label: string;
    sub: string;
    transcript: string;
    speechText: string;
    langCode: string;
  }
> = {
  English: {
    label: 'English',
    sub: 'English • Speech-to-Speech AI',
    transcript:
      '"Namaste! Welcome to AU Bank Utha Lo. Ask me about FD rates, savings balances, debit card blocking, or speak in Hindi, Hinglish, or English."',
    speechText:
      'Namaste! Welcome to AU Small Finance Bank. I am Utha Lo, your multilingual voice assistant. I can answer product questions, check your verified account details, block lost cards after OTP verification, or transfer you to a specialist.',
    langCode: 'en-IN',
  },
  Hindi: {
    label: 'हिन्दी',
    sub: 'हिन्दी • लाइव वॉइस चैट AI',
    transcript:
      '"नमस्ते! AU Bank में आपका स्वागत है। मैं FD रेट्स, बैलेंस, कार्ड ब्लॉक और लोन की जानकारी हिंदी, हिंग्लिश या अंग्रेज़ी में दे सकता हूँ।"',
    speechText:
      'Namaste! AU Bank mein aapka swagat hai. Main aapke FD rates, savings balance, ya debit card block karne mein madad kar sakta hoon, aur zaroorat padne par aapko human agent se connect kar sakta hoon.',
    langCode: 'hi-IN',
  },
  Telugu: {
    label: 'తెలుగు',
    sub: 'తెలుగు • లైవ్ వాయిస్ AI',
    transcript:
      '"నమస్కారం! AU Bank కు స్వాగతం. FD రేట్లు, ఖాతా బ్యాలెన్స్ మరియు కార్డ్ బ్లాకింగ్‌లో నేను మీకు సహాయం చేయగలను."',
    speechText:
      'Namaskaram! AU Bank ku swagatham. FD rates, savings balance, mariyu card blocking lo nenu meeku sahayam cheyagalanu.',
    langCode: 'te-IN',
  },
};

const STATUS_CONFIG: Record<OrbStatus, { text: string; dot: boolean }> = {
  idle: { text: 'Utha Lo Banking Agent: Active', dot: true },
  listening: { text: 'Listening to you...', dot: true },
  speaking: { text: 'Speaking...', dot: true },
  processing: { text: 'Connecting Voice AI...', dot: false },
};

const STATUS_CYCLE: OrbStatus[] = ['idle', 'listening', 'processing', 'speaking'];

function downsampleTo16k(input: Float32Array, inputSampleRate: number): Float32Array {
  if (inputSampleRate === 16000 || inputSampleRate <= 0) {
    return input;
  }
  const ratio = inputSampleRate / 16000;
  const outputLength = Math.max(1, Math.floor(input.length / ratio));
  const output = new Float32Array(outputLength);
  for (let i = 0; i < outputLength; i++) {
    const srcIndex = i * ratio;
    const low = Math.floor(srcIndex);
    const high = Math.min(low + 1, input.length - 1);
    const frac = srcIndex - low;
    output[i] = input[low] * (1 - frac) + input[high] * frac;
  }
  return output;
}

function float32ToPcm16Base64(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToInt16(base64: string): Int16Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Int16Array(bytes.buffer);
}

function base64ToUint8(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export default function HeroReceptionCard({
  selectedEnv,
  onSelectEnv,
  tilt,
}: HeroReceptionCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedLang, setSelectedLang] = useState<LanguageKey>('English');
  const [status, setStatus] = useState<OrbStatus>('idle');
  const [audioLevel, setAudioLevel] = useState(0);
  const [isPlayingIntro, setIsPlayingIntro] = useState(false);
  const [liveSessionActive, setLiveSessionActive] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [userUtterance, setUserUtterance] = useState('');
  const [aiUtterance, setAiUtterance] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const stateRef = useRef<{ status: OrbStatus; audioLevel: number }>({ status, audioLevel });
  const userInteractedRef = useRef(false);
  const autoPlayedRef = useRef(false);
  const prefetchedIntroRef = useRef<{ lang: LanguageKey; audioBase64: string; text: string } | null>(
    null
  );

  // Intro audio playback refs
  const introCtxRef = useRef<AudioContext | null>(null);
  const introSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const introRafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  // Live Gemini WebSocket speech-to-speech refs
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const inputProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const inputSinkGainRef = useRef<GainNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const activeOutputSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const liveLevelRafRef = useRef<number | null>(null);
  const aiSpeakingUntilRef = useRef<number>(0);
  const currentMicLevelRef = useRef<number>(0);
  const suppressAiAudioRef = useRef<boolean>(false);
  const resetNextUserTranscriptRef = useRef<boolean>(false);
  const resetNextAiTranscriptRef = useRef<boolean>(false);
  const lastSpeechDetectedAtRef = useRef<number>(0);

  useEffect(() => {
    stateRef.current = { status, audioLevel };
  }, [status, audioLevel]);

  // Call duration timer: starts at 00:00 and only counts during an active live voice session
  useEffect(() => {
    setElapsedSeconds(0);
    if (!liveSessionActive) return;
    const t = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [liveSessionActive]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const stopIntroAudio = useCallback(() => {
    clearTimers();
    if (introRafRef.current !== null) {
      cancelAnimationFrame(introRafRef.current);
      introRafRef.current = null;
    }
    if (introSourceRef.current) {
      try {
        introSourceRef.current.stop();
      } catch {
        // Ignore already-stopped source
      }
      introSourceRef.current = null;
    }
    if (introCtxRef.current) {
      introCtxRef.current.close().catch(() => {});
      introCtxRef.current = null;
    }
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    synth?.cancel();
    setIsPlayingIntro(false);
    setAutoplayBlocked(false);
  }, [clearTimers]);

  const stopLiveAiAudioBuffers = useCallback(() => {
    activeOutputSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore
      }
    });
    activeOutputSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextPlayTimeRef.current = outputCtxRef.current.currentTime;
      aiSpeakingUntilRef.current = outputCtxRef.current.currentTime;
    } else {
      nextPlayTimeRef.current = 0;
      aiSpeakingUntilRef.current = 0;
    }
  }, []);

  // Explicitly stop AI from talking (both intro and live voice output)
  const handleStopAi = useCallback(() => {
    userInteractedRef.current = true;
    suppressAiAudioRef.current = true;
    stopIntroAudio();
    stopLiveAiAudioBuffers();
    setAudioLevel(0);
    setStatus(liveSessionActive ? 'listening' : 'idle');
  }, [liveSessionActive, stopIntroAudio, stopLiveAiAudioBuffers]);

  const stopLiveVoiceSession = useCallback(() => {
    if (liveLevelRafRef.current !== null) {
      cancelAnimationFrame(liveLevelRafRef.current);
      liveLevelRafRef.current = null;
    }
    stopLiveAiAudioBuffers();

    if (inputProcessorRef.current) {
      try {
        inputProcessorRef.current.disconnect();
      } catch {
        // Ignore
      }
      inputProcessorRef.current = null;
    }
    if (inputSinkGainRef.current) {
      try {
        inputSinkGainRef.current.disconnect();
      } catch {
        // Ignore
      }
      inputSinkGainRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    outputAnalyserRef.current = null;

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }

    nextPlayTimeRef.current = 0;
    aiSpeakingUntilRef.current = 0;
    currentMicLevelRef.current = 0;
    suppressAiAudioRef.current = false;
    resetNextUserTranscriptRef.current = false;
    resetNextAiTranscriptRef.current = false;
    setLiveSessionActive(false);
    setUserUtterance('');
    setAiUtterance('');
    setAudioLevel(0);
    setStatus('idle');
  }, [stopLiveAiAudioBuffers]);

  useEffect(() => {
    return () => {
      stopIntroAudio();
      stopLiveVoiceSession();
    };
  }, [stopIntroAudio, stopLiveVoiceSession]);

  const formattedTime = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(
    elapsedSeconds % 60
  ).padStart(2, '0')}`;

  // Play WAV audio buffer via Web Audio API with live frequency analysis for the orb
  const playIntroWavBase64 = useCallback(
    async (base64Wav: string, fallbackText: string, langCode: string) => {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

      if (!AudioCtx) {
        return false;
      }

      try {
        const ctx = new AudioCtx();
        introCtxRef.current = ctx;

        if (ctx.state === 'suspended') {
          try {
            await ctx.resume();
          } catch {
            // Will check ctx.state below
          }
        }

        const bytes = base64ToUint8(base64Wav);
        const arrayBuf = bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength
        ) as ArrayBuffer;
        const audioBuffer = await ctx.decodeAudioData(arrayBuf);

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;

        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.knee.value = 18;
        compressor.ratio.value = 3.5;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.18;

        source.connect(analyser);
        analyser.connect(compressor);
        compressor.connect(ctx.destination);
        introSourceRef.current = source;

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        const pumpLevels = () => {
          if (!introCtxRef.current) return;
          analyser.getByteFrequencyData(freqData);
          let sum = 0;
          for (let i = 0; i < freqData.length; i++) sum += freqData[i];
          const avg = sum / freqData.length / 128;
          setAudioLevel(Math.min(1, Math.max(0.25, avg * 2.1)));
          introRafRef.current = requestAnimationFrame(pumpLevels);
        };

        source.onended = () => {
          stopIntroAudio();
          setAudioLevel(0);
          setStatus('idle');
        };

        if (ctx.state === 'suspended') {
          setAutoplayBlocked(true);
          setStatus('speaking');
          // Wait for first user gesture anywhere on the page to immediately speak
          const unlockAndPlay = async () => {
            window.removeEventListener('pointerdown', unlockAndPlay);
            window.removeEventListener('keydown', unlockAndPlay);
            window.removeEventListener('touchstart', unlockAndPlay);
            setAutoplayBlocked(false);
            try {
              await ctx.resume();
              source.start(0);
              pumpLevels();
            } catch {
              const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
              if (synth) {
                const utter = new SpeechSynthesisUtterance(fallbackText);
                utter.lang = langCode;
                utter.onend = () => {
                  stopIntroAudio();
                  setAudioLevel(0);
                  setStatus('idle');
                };
                synth.speak(utter);
              }
            }
          };
          window.addEventListener('pointerdown', unlockAndPlay, { once: true });
          window.addEventListener('keydown', unlockAndPlay, { once: true });
          window.addEventListener('touchstart', unlockAndPlay, { once: true });
          return true;
        }

        setAutoplayBlocked(false);
        setStatus('speaking');
        source.start(0);
        pumpLevels();
        return true;
      } catch {
        return false;
      }
    },
    [stopIntroAudio]
  );

  // Trigger Gemini 3.8 TTS greeting (used by both the 5-second auto-start and Replay button)
  const triggerAiIntro = useCallback(
    async (lang: LanguageKey, isAutoTrigger: boolean) => {
      if (liveSessionActive) return;

      stopIntroAudio();
      setVoiceError(null);
      setUserUtterance('');
      setAiUtterance(LANGUAGE_DEMOS[lang].transcript.replace(/^"|"$/g, ''));
      setIsPlayingIntro(true);
      setStatus('processing');

      try {
        let audioBase64: string | null = null;
        let spokenText = LANGUAGE_DEMOS[lang].speechText;

        const cached = prefetchedIntroRef.current;
        if (cached && cached.lang === lang) {
          audioBase64 = cached.audioBase64;
          spokenText = cached.text;
        } else {
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const res = await fetch('/api/voice/intro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ language: lang }),
              });
              if (res.ok) {
                const data = (await res.json()) as { audioBase64?: string; text?: string };
                if (data.audioBase64) {
                  audioBase64 = data.audioBase64;
                  if (data.text) spokenText = data.text;
                  prefetchedIntroRef.current = { lang, audioBase64, text: spokenText };
                  break;
                }
              }
            } catch {
              // Retry once after brief pause on transient startup error
            }
            if (attempt === 0) {
              await new Promise((r) => window.setTimeout(r, 500));
            }
          }
        }

        if (audioBase64) {
          const played = await playIntroWavBase64(
            audioBase64,
            spokenText,
            LANGUAGE_DEMOS[lang].langCode
          );
          if (played) return;
        }
      } catch {
        // Fall back to SpeechSynthesis if TTS fetch fails
      }

      // Fallback to browser SpeechSynthesis
      setStatus('speaking');
      const pulseTimer = window.setInterval(() => {
        setAudioLevel(0.35 + Math.random() * 0.65);
      }, 110);
      timersRef.current.push(pulseTimer as unknown as number);

      const finishFallback = () => {
        window.clearInterval(pulseTimer);
        stopIntroAudio();
        setAudioLevel(0);
        setStatus('idle');
      };

      const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
      if (synth) {
        try {
          synth.cancel();
          const utter = new SpeechSynthesisUtterance(LANGUAGE_DEMOS[lang].speechText);
          utter.lang = LANGUAGE_DEMOS[lang].langCode;
          utter.rate = 1.02;
          utter.onend = finishFallback;
          utter.onerror = () => {
            if (isAutoTrigger) {
              setAutoplayBlocked(true);
              const unlockSynth = () => {
                window.removeEventListener('pointerdown', unlockSynth);
                window.removeEventListener('keydown', unlockSynth);
                setAutoplayBlocked(false);
                synth.speak(utter);
              };
              window.addEventListener('pointerdown', unlockSynth, { once: true });
              window.addEventListener('keydown', unlockSynth, { once: true });
            } else {
              finishFallback();
            }
          };
          synth.speak(utter);
          const safety = window.setTimeout(finishFallback, 18000);
          timersRef.current.push(safety);
        } catch {
          const fallbackTimer = window.setTimeout(finishFallback, 8000);
          timersRef.current.push(fallbackTimer);
        }
      } else {
        const fallbackTimer = window.setTimeout(finishFallback, 8000);
        timersRef.current.push(fallbackTimer);
      }
    },
    [liveSessionActive, playIntroWavBase64, stopIntroAudio]
  );

  // Prefetch Gemini TTS intro & auto-trigger AI speech 5 seconds after opening website
  useEffect(() => {
    const prefetchTimer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/voice/intro', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language: 'English' }),
        });
        if (res.ok) {
          const data = (await res.json()) as { audioBase64?: string; text?: string };
          if (data.audioBase64 && data.text) {
            prefetchedIntroRef.current = {
              lang: 'English',
              audioBase64: data.audioBase64,
              text: data.text,
            };
          }
        }
      } catch {
        // Ignore background prefetch errors
      }
    }, 400);

    const fiveSecTimer = window.setTimeout(() => {
      if (!userInteractedRef.current && !autoPlayedRef.current) {
        autoPlayedRef.current = true;
        void triggerAiIntro('English', true);
      }
    }, 5000);

    return () => {
      window.clearTimeout(prefetchTimer);
      window.clearTimeout(fiveSecTimer);
    };
  }, [triggerAiIntro]);

  // Manual Replay / Stop Intro Button
  const handlePlayIntroClick = () => {
    userInteractedRef.current = true;
    if (liveSessionActive) {
      stopLiveVoiceSession();
    }
    if (isPlayingIntro) {
      stopIntroAudio();
      setAudioLevel(0);
      setStatus('idle');
      return;
    }
    void triggerAiIntro(selectedLang, false);
  };

  // Real Bidirectional Gemini Live Speech-to-Speech Conversation
  const handleToggleLiveVoiceChat = async () => {
    userInteractedRef.current = true;
    setVoiceError(null);
    stopIntroAudio();

    if (liveSessionActive) {
      stopLiveVoiceSession();
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setVoiceError('Microphone capture is not supported in this browser.');
      return;
    }

    // Always start with a completely clean, cleared chat state
    suppressAiAudioRef.current = false;
    resetNextUserTranscriptRef.current = false;
    resetNextAiTranscriptRef.current = false;
    lastSpeechDetectedAtRef.current = 0;
    setStatus('processing');
    setUserUtterance('');
    setAiUtterance('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        stopLiveVoiceSession();
        setVoiceError('Web Audio API is unavailable in this browser.');
        return;
      }

      const inputCtx = new AudioCtx();
      const outputCtx = new AudioCtx({ sampleRate: 24000 });
      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();

      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;

      const outAnalyser = outputCtx.createAnalyser();
      outAnalyser.fftSize = 128;

      const smoothFilter = outputCtx.createBiquadFilter();
      smoothFilter.type = 'lowpass';
      smoothFilter.frequency.value = 11500;
      smoothFilter.Q.value = 0.7;

      const outCompressor = outputCtx.createDynamicsCompressor();
      outCompressor.threshold.value = -18;
      outCompressor.knee.value = 18;
      outCompressor.ratio.value = 3.5;
      outCompressor.attack.value = 0.004;
      outCompressor.release.value = 0.18;

      outAnalyser.connect(smoothFilter);
      smoothFilter.connect(outCompressor);
      outCompressor.connect(outputCtx.destination);
      outputAnalyserRef.current = outAnalyser;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(
        `${protocol}//${window.location.host}/live?lang=${encodeURIComponent(selectedLang)}`
      );
      wsRef.current = ws;

      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(2048, 1, 1);
      const silentGain = inputCtx.createGain();
      silentGain.gain.value = 0;

      inputProcessorRef.current = processor;
      inputSinkGainRef.current = silentGain;

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(inputCtx.destination);

      processor.onaudioprocess = (event) => {
        const channel = event.inputBuffer.getChannelData(0);
        let sumSq = 0;
        let sumAbs = 0;
        for (let i = 0; i < channel.length; i++) {
          const v = channel[i];
          sumSq += v * v;
          sumAbs += Math.abs(v);
        }
        const rms = Math.sqrt(sumSq / channel.length);
        const isAiSpeakingNow = outputCtxRef.current
          ? outputCtxRef.current.currentTime < aiSpeakingUntilRef.current + 0.45
          : false;

        // Visual mic level only reflects caller speech when AI isn't speaking
        currentMicLevelRef.current = isAiSpeakingNow
          ? 0
          : Math.min(1, (sumAbs / channel.length) * 6);

        // Echo & Noise Gate: block speaker-to-mic loop while AI talks, and gate quiet room noise
        if (isAiSpeakingNow) return;

        const nowMs = performance.now();
        if (rms > 0.014) {
          lastSpeechDetectedAtRef.current = nowMs;
          suppressAiAudioRef.current = false;
        }
        const withinSpeechTail = nowMs - lastSpeechDetectedAtRef.current < 1600;
        if (!withinSpeechTail) return;

        if (ws.readyState === WebSocket.OPEN) {
          const resampled = downsampleTo16k(channel, inputCtx.sampleRate);
          const base64 = float32ToPcm16Base64(resampled);
          ws.send(JSON.stringify({ type: 'audio', audio: base64 }));
        }
      };

      const outFreqData = new Uint8Array(outAnalyser.frequencyBinCount);
      const syncLiveLevels = () => {
        if (!outputCtxRef.current) return;
        const now = outputCtxRef.current.currentTime;
        if (
          !suppressAiAudioRef.current &&
          now < aiSpeakingUntilRef.current &&
          outputAnalyserRef.current
        ) {
          outputAnalyserRef.current.getByteFrequencyData(outFreqData);
          let sum = 0;
          for (let i = 0; i < outFreqData.length; i++) sum += outFreqData[i];
          const avg = sum / outFreqData.length / 128;
          setStatus('speaking');
          setAudioLevel(Math.min(1, Math.max(0.28, avg * 2.1)));
        } else {
          setStatus('listening');
          setAudioLevel(currentMicLevelRef.current);
        }
        liveLevelRafRef.current = requestAnimationFrame(syncLiveLevels);
      };

      ws.onopen = () => {
        setLiveSessionActive(true);
        setStatus('listening');
        syncLiveLevels();
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            audio?: string;
            text?: string;
            message?: string;
          };

          if (msg.type === 'ready') {
            // Stay silent in Listening state until the user speaks their request
          } else if (msg.type === 'inputTranscript' && msg.text) {
            suppressAiAudioRef.current = false;
            const shouldReset = resetNextUserTranscriptRef.current;
            resetNextUserTranscriptRef.current = false;
            setUserUtterance((prev) =>
              shouldReset ? msg.text!.trimStart() : `${prev}${msg.text}`.trimStart()
            );
          } else if (msg.type === 'outputTranscript' && msg.text) {
            if (suppressAiAudioRef.current) return;
            const shouldReset = resetNextAiTranscriptRef.current;
            resetNextAiTranscriptRef.current = false;
            setAiUtterance((prev) =>
              shouldReset ? msg.text!.trimStart() : `${prev}${msg.text}`.trimStart()
            );
          } else if (msg.type === 'turnComplete') {
            resetNextUserTranscriptRef.current = true;
            resetNextAiTranscriptRef.current = true;
          } else if (msg.type === 'interrupted') {
            stopLiveAiAudioBuffers();
          } else if (
            msg.type === 'audio' &&
            msg.audio &&
            !suppressAiAudioRef.current &&
            outputCtxRef.current &&
            outputAnalyserRef.current
          ) {
            const ctx = outputCtxRef.current;
            const int16 = base64ToInt16(msg.audio);
            const float32 = new Float32Array(int16.length);
            for (let i = 0; i < int16.length; i++) {
              float32[i] = int16[i] / 32768;
            }

            const isFreshSegment = nextPlayTimeRef.current <= ctx.currentTime;
            if (isFreshSegment) {
              const fadeSamples = Math.min(72, float32.length);
              for (let i = 0; i < fadeSamples; i++) {
                float32[i] *= i / fadeSamples;
              }
            }

            const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
            audioBuffer.getChannelData(0).set(float32);

            const bufSrc = ctx.createBufferSource();
            bufSrc.buffer = audioBuffer;
            bufSrc.connect(outputAnalyserRef.current);

            const startAt = isFreshSegment ? ctx.currentTime + 0.12 : nextPlayTimeRef.current;
            bufSrc.start(startAt);
            nextPlayTimeRef.current = startAt + audioBuffer.duration;
            aiSpeakingUntilRef.current = nextPlayTimeRef.current;

            activeOutputSourcesRef.current.add(bufSrc);
            bufSrc.onended = () => {
              activeOutputSourcesRef.current.delete(bufSrc);
            };
          } else if (msg.type === 'error') {
            setVoiceError(msg.message || 'Live voice session encountered an error.');
            stopLiveVoiceSession();
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        setVoiceError('Could not establish live speech-to-speech connection.');
        stopLiveVoiceSession();
      };

      ws.onclose = () => {
        stopLiveVoiceSession();
      };
    } catch (err) {
      stopLiveVoiceSession();
      const errName = err instanceof DOMException ? err.name : '';
      if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setVoiceError('No microphone detected on this device.');
      } else {
        setVoiceError('Microphone permission is required for speech-to-speech conversation.');
      }
    }
  };

  // 60fps Glass Orb Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationId = 0;
    let time = 0;

    const size = 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const radius = 104;

    const render = () => {
      const { status: currentStatus, audioLevel: level } = stateRef.current;
      const intensity =
        currentStatus === 'speaking'
          ? 0.45 + level * 0.85
          : currentStatus === 'listening'
          ? 0.35 + level * 0.75
          : currentStatus === 'processing'
          ? 0.28
          : 0.14;

      if (!prefersReduced) {
        time += currentStatus === 'speaking' ? 0.06 : currentStatus === 'listening' ? 0.045 : 0.022;
      }

      ctx.clearRect(0, 0, size, size);

      if (currentStatus === 'speaking' || currentStatus === 'listening') {
        for (let l = 0; l < 3; l++) {
          ctx.beginPath();
          const baseR = radius + 8 + l * 7;
          for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.05) {
            const wave =
              Math.sin(a * 6 + time * 2 + l) * (8 * intensity) +
              Math.cos(a * 4 - time * 1.5) * (5 * intensity);
            const r = baseR + wave;
            const x = cx + Math.cos(a) * r;
            const y = cy + Math.sin(a) * r;
            if (a === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.strokeStyle =
            currentStatus === 'listening'
              ? `rgba(52, 211, 153, ${0.38 - l * 0.09})`
              : `rgba(186, 230, 253, ${0.35 - l * 0.09})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      const bgGrad = ctx.createRadialGradient(cx - 28, cy - 32, 12, cx, cy, radius);
      bgGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      bgGrad.addColorStop(0.55, 'rgba(30, 41, 59, 0.4)');
      bgGrad.addColorStop(1, 'rgba(15, 23, 42, 0.68)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, size, size);

      ctx.globalCompositeOperation = 'screen';
      const ribbons = [
        { c1: '#38bdf8', c2: '#60a5fa', freq: 2.2, speed: 1.0, phase: 0 },
        { c1: '#fbbf24', c2: '#f59e0b', freq: 2.7, speed: -0.85, phase: 2.0 },
        { c1: '#c084fc', c2: '#22d3ee', freq: 1.8, speed: 1.15, phase: 4.1 },
      ];

      ribbons.forEach((r, idx) => {
        ctx.beginPath();
        const grad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
        grad.addColorStop(0, r.c1);
        grad.addColorStop(1, r.c2);

        for (let x = cx - radius; x <= cx + radius; x += 3) {
          const normX = (x - cx) / radius;
          const envelope = Math.cos(normX * (Math.PI / 2));
          const yOffset =
            Math.sin(normX * r.freq * Math.PI + time * r.speed + r.phase) *
              (42 * intensity * envelope) +
            Math.cos(normX * 3 - time + idx) * (12 * intensity * envelope);
          const y = cy + yOffset;
          if (x === cx - radius) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = currentStatus === 'speaking' || currentStatus === 'listening' ? 4 : 2.6;
        ctx.shadowColor = r.c1;
        ctx.shadowBlur = 14;
        ctx.stroke();
      });

      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      const rim = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
      rim.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      rim.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
      rim.addColorStop(1, 'rgba(253, 224, 71, 0.42)');
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx - 34, cy - 42, 26, 13, -Math.PI / 5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fill();

      if (!prefersReduced) {
        animationId = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, []);

  const currentLang = LANGUAGE_DEMOS[selectedLang];
  const badge = STATUS_CONFIG[status] || STATUS_CONFIG.idle;

  const handleCycleStatus = () => {
    if (isPlayingIntro || liveSessionActive) return;
    const idx = STATUS_CYCLE.indexOf(status);
    setStatus(STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]);
  };

  const isAiTalking = status === 'speaking' || isPlayingIntro;
  const displayedTranscript = liveSessionActive
    ? aiUtterance
      ? `"${aiUtterance}"`
      : userUtterance
      ? 'Listening for your full request...'
      : 'New voice chat ready — speak your question to Utha Lo AI...'
    : aiUtterance
    ? `"${aiUtterance}"`
    : currentLang.transcript;

  return (
    <div style={{ perspective: '1100px' }} className="w-full max-w-[560px] mx-auto">
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: 'transform 0.22s ease-out',
        }}
        className="relative flex flex-col items-center justify-between gap-4 py-2"
      >
        <div
          style={{ transform: 'translateZ(50px)' }}
          className="w-full flex flex-col items-center gap-2.5"
        >
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <div className="bg-white/92 backdrop-blur-md px-3.5 py-2 rounded-full text-[13px] font-semibold text-slate-900 shadow-[0_6px_20px_rgba(9,30,66,0.16)] flex items-center gap-2 whitespace-nowrap">
              <span>Customer Care</span>
              <span aria-hidden="true" className="text-slate-400">•</span>
              <span className="text-[#1668E3] font-mono tabular-nums">{formattedTime}</span>
            </div>

            <div
              role="group"
              aria-label="Select voice language"
              className="bg-white/92 backdrop-blur-md p-1 rounded-full flex items-center gap-1 shadow-[0_6px_20px_rgba(9,30,66,0.16)]"
            >
              {(Object.keys(LANGUAGE_DEMOS) as LanguageKey[]).map((langKey) => {
                const active = selectedLang === langKey;
                return (
                  <button
                    key={langKey}
                    type="button"
                    onClick={() => {
                      userInteractedRef.current = true;
                      setSelectedLang(langKey);
                      setAiUtterance('');
                      setUserUtterance('');
                    }}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-transparent text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {LANGUAGE_DEMOS[langKey].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="group"
            aria-label="Switch full hero background environment"
            className="inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-full bg-[#091E42]/65 backdrop-blur-md border border-white/20 shadow-[0_6px_18px_rgba(9,30,66,0.22)]"
          >
            {(Object.keys(HERO_ENVIRONMENTS) as EnvironmentKey[]).map((envKey) => {
              const active = selectedEnv === envKey;
              return (
                <button
                  key={envKey}
                  type="button"
                  onClick={() => onSelectEnv(envKey)}
                  aria-pressed={active}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active ? 'bg-white text-[#091E42] shadow-sm' : 'text-white/85 hover:text-white'
                  }`}
                >
                  {HERO_ENVIRONMENTS[envKey].label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{ transform: 'translateZ(35px)' }}
          onClick={handleCycleStatus}
          title={isPlayingIntro || liveSessionActive ? undefined : 'Click orb to preview states'}
          className={`relative flex flex-col items-center -my-3 ${
            !isPlayingIntro && !liveSessionActive ? 'cursor-pointer' : ''
          }`}
        >
          <canvas
            ref={canvasRef}
            className="w-[260px] h-[260px] sm:w-[290px] sm:h-[290px] block drop-shadow-[0_22px_40px_rgba(9,30,66,0.35)]"
            aria-label={`AI receptionist orb: ${badge.text}`}
          />

          <div className="-mt-10 px-5 py-2 rounded-xl bg-[#091E42]/80 backdrop-blur-md border border-white/25 text-slate-50 text-[13px] font-medium flex items-center gap-2 shadow-[0_10px_25px_rgba(0,0,0,0.28)] whitespace-nowrap">
            <span>{badge.text}</span>
            {badge.dot && (
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[#22c55e] shadow-[0_0_8px_#22c55e]"
              />
            )}
          </div>
        </div>

        <div
          style={{ transform: 'translateZ(60px)' }}
          className="w-full bg-white/94 backdrop-blur-xl rounded-[22px] px-4 sm:px-5 py-3.5 sm:py-4 shadow-[0_18px_40px_rgba(9,30,66,0.22)] border border-white/70"
        >
          {liveSessionActive && userUtterance && (
            <div className="mb-2 text-[11px] sm:text-xs font-medium text-slate-500 flex items-center gap-1.5 truncate">
              <Radio className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">You: &ldquo;{userUtterance}&rdquo;</span>
            </div>
          )}

          <div className="flex items-start gap-2.5 pb-3 border-b border-slate-200 text-slate-900 text-xs sm:text-[14px] font-medium leading-snug">
            <Volume2 className="w-4 h-4 text-[#1668E3] shrink-0 mt-0.5" />
            <span>{displayedTranscript}</span>
          </div>

          {autoplayBlocked && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-[#1668E3]/10 border border-[#1668E3]/25 px-3 py-1.5 text-[11px] sm:text-xs text-[#091E42] font-medium">
              <span>AI voice ready — tap anywhere on page to unmute audio</span>
            </div>
          )}

          {voiceError && (
            <div
              role="alert"
              className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-[11px] sm:text-xs text-amber-900"
            >
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-[#E0631E] shrink-0" />
                <span>{voiceError}</span>
              </span>
              <button
                type="button"
                onClick={() => setVoiceError(null)}
                aria-label="Dismiss voice notice"
                className="text-amber-700 hover:text-amber-950 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5 mt-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleLiveVoiceChat}
                aria-pressed={liveSessionActive}
                className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-[0_4px_12px_rgba(29,99,237,0.28)] ${
                  liveSessionActive
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-[#1668E3] hover:bg-[#0F52BA] text-white'
                }`}
              >
                {liveSessionActive ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" />
                    <span>End Voice Chat</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    <span>Talk to Utha Lo AI</span>
                  </>
                )}
              </button>

              {isAiTalking && (
                <button
                  type="button"
                  onClick={handleStopAi}
                  className="px-3.5 py-2 rounded-full text-xs sm:text-[13px] font-semibold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Square className="w-3 h-3 fill-current text-[#E0631E]" />
                  <span>Stop AI</span>
                </button>
              )}

              {!isPlayingIntro && (
                <button
                  type="button"
                  onClick={handlePlayIntroClick}
                  className="px-3.5 py-2 rounded-full text-xs sm:text-[13px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3 h-3 fill-current text-[#E0631E]" />
                  <span>Replay Intro</span>
                </button>
              )}
            </div>

            <span className="text-[11px] sm:text-[12.5px] text-slate-500 font-medium truncate">
              {currentLang.sub}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
