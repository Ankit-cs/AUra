"""Zero-key offline neural TTS fallback using Piper (C:\\Au\\gen_ai_hackathon\\piper).

Synthesizes 22050 Hz 16-bit mono WAV audio locally with no network calls or API keys.
"""
from __future__ import annotations

import base64
import io
import os
import subprocess
import time
import wave
from dataclasses import dataclass
from pathlib import Path

DEFAULT_PIPER_DIR = Path(__file__).resolve().parents[4] / "gen_ai_hackathon" / "piper"

MODEL_BY_LANG = {
    "en": "en_GB-northern_english_male-medium.onnx",
    "en-in": "en_GB-northern_english_male-medium.onnx",
    "hi": "hi_IN-pratham-medium.onnx",
    "hi-in": "hi_IN-pratham-medium.onnx",
    "hinglish": "hi_IN-pratham-medium.onnx",
    "mr": "hi_IN-pratham-medium.onnx",
    "gu": "hi_IN-pratham-medium.onnx",
    "te": "te_IN-maya-medium.onnx",
    "te-in": "te_IN-maya-medium.onnx",
    "ml": "ml_IN-arjun-medium.onnx",
    "ml-in": "ml_IN-arjun-medium.onnx",
}


@dataclass
class PiperResult:
    audio_b64: str
    codec: str
    ms: float
    model: str


class PiperVoice:
    def __init__(self, piper_dir: Path | str | None = None):
        env_dir = os.environ.get("PIPER_DIR", "").strip()
        self.dir = Path(piper_dir or env_dir or DEFAULT_PIPER_DIR)
        self.exe = self.dir / ("piper.exe" if os.name == "nt" else "piper")

    @property
    def enabled(self) -> bool:
        return self.exe.exists() and (self.dir / MODEL_BY_LANG["en"]).exists()

    def model_for(self, lang: str) -> Path:
        key = (lang or "en").lower()
        name = MODEL_BY_LANG.get(key, MODEL_BY_LANG["en"])
        p = self.dir / name
        return p if p.exists() else self.dir / MODEL_BY_LANG["en"]

    def synthesize(self, text: str, lang: str = "en") -> PiperResult:
        if not self.enabled:
            raise RuntimeError(f"Piper executable or models not found in {self.dir}")
        model_path = self.model_for(lang)
        t0 = time.perf_counter()
        proc = subprocess.run(
            [str(self.exe), "-m", str(model_path), "--output-raw"],
            input=(text.strip() + "\n").encode("utf-8"),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            cwd=str(self.dir),
            timeout=30,
            check=False,
        )
        if proc.returncode != 0 or not proc.stdout:
            err = proc.stderr.decode("utf-8", errors="ignore").strip()
            raise RuntimeError(f"Piper synthesis failed ({proc.returncode}): {err[:200]}")

        buf = io.BytesIO()
        with wave.open(buf, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(22050)
            wf.writeframes(proc.stdout)

        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        ms = round((time.perf_counter() - t0) * 1000, 1)
        return PiperResult(audio_b64=b64, codec="wav", ms=ms, model=model_path.name)
