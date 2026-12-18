"""DSP-based Ambient Scenes Mixer for outbound TTS audio (office / call_center / none)."""
from __future__ import annotations

import base64
import io
import os
import wave
from pathlib import Path

import numpy as np

AUDIO_DIR = Path(__file__).resolve().parents[3] / "data" / "audio"
PRESETS = {
    "none": None,
    "office": "office.wav",
    "call_center": "callcenter.wav",
}


class AmbientMixer:
    """Mixes subtle contact-center or office ambience into outbound WAV audio."""

    def __init__(self, preset: str = "none", gain: float = 0.16):
        self.preset = preset if preset in PRESETS else "none"
        self.gain = max(0.0, min(0.5, gain))
        self._cache: dict[str, tuple[np.ndarray, int]] = {}

    def _load(self, preset: str) -> tuple[np.ndarray, int] | None:
        fname = PRESETS.get(preset)
        if not fname:
            return None
        if preset in self._cache:
            return self._cache[preset]
        path = AUDIO_DIR / fname
        if not path.exists():
            return None
        with wave.open(str(path), "rb") as wf:
            ch = wf.getnchannels()
            sw = wf.getsampwidth()
            sr = wf.getframerate()
            raw = wf.readframes(wf.getnframes())
        if sw == 2:
            arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
        elif sw == 1:
            arr = (np.frombuffer(raw, dtype=np.uint8).astype(np.float32) - 128.0) / 128.0
        else:
            return None
        if ch == 2:
            arr = arr.reshape(-1, 2).mean(axis=1)
        self._cache[preset] = (arr, sr)
        return self._cache[preset]

    def mix_wav_b64(self, audio_b64: str, preset: str | None = None) -> str:
        """Mix ambient scene into a base64-encoded WAV; returns original on non-WAV or 'none'."""
        p = (preset or self.preset or os.environ.get("AMBIENT_PRESET", "none")).lower()
        if p == "none" or p not in PRESETS:
            return audio_b64
        loaded = self._load(p)
        if loaded is None:
            return audio_b64
        amb_arr, amb_sr = loaded

        try:
            raw_bytes = base64.b64decode(audio_b64)
            with wave.open(io.BytesIO(raw_bytes), "rb") as wf:
                ch = wf.getnchannels()
                sw = wf.getsampwidth()
                sr = wf.getframerate()
                frames = wf.readframes(wf.getnframes())
            if sw != 2:
                return audio_b64

            tts = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
            if ch == 2:
                tts = tts.reshape(-1, 2).mean(axis=1)

            if amb_sr != sr:
                new_len = max(1, int(len(amb_arr) * (sr / amb_sr)))
                amb = np.interp(
                    np.linspace(0, len(amb_arr) - 1, new_len),
                    np.arange(len(amb_arr)),
                    amb_arr,
                )
            else:
                amb = amb_arr

            if len(amb) < len(tts):
                reps = int(np.ceil(len(tts) / max(1, len(amb))))
                amb = np.tile(amb, reps)
            mixed = np.clip(tts + amb[: len(tts)] * self.gain, -1.0, 1.0)
            pcm16 = (mixed * 32767.0).astype(np.int16).tobytes()

            out = io.BytesIO()
            with wave.open(out, "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(sr)
                wf.writeframes(pcm16)
            return base64.b64encode(out.getvalue()).decode("ascii")
        except Exception:
            return audio_b64
