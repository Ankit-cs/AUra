"""Zero-key native Indian neural TTS fallback via Microsoft Edge TTS."""
from __future__ import annotations

import asyncio
import base64
import concurrent.futures
import time
from dataclasses import dataclass

try:
    import edge_tts  # type: ignore
except ImportError:  # pragma: no cover - optional runtime fallback
    edge_tts = None

EDGE_VOICES: dict[str, str] = {
    "en": "en-IN-NeerjaExpressiveNeural",
    "hinglish": "hi-IN-SwaraNeural",
    "hi": "hi-IN-SwaraNeural",
    "mr": "mr-IN-AarohiNeural",
    "gu": "gu-IN-DhwaniNeural",
    "ta": "ta-IN-PallaviNeural",
    "te": "te-IN-ShrutiNeural",
    "kn": "kn-IN-SapnaNeural",
    "ml": "ml-IN-SobhanaNeural",
    "bn": "bn-IN-TanishaaNeural",
    "pa": "hi-IN-SwaraNeural",
    "as": "bn-IN-TanishaaNeural",
    "or": "hi-IN-SwaraNeural",
}


@dataclass
class EdgeTtsResult:
    audio_b64: str
    codec: str
    ms: float
    voice: str


async def _synth_async(text: str, voice_name: str) -> bytes:
    assert edge_tts is not None
    communicate = edge_tts.Communicate(text, voice_name)
    chunks: list[bytes] = []
    async for chunk in communicate.stream():
        if chunk.get("type") == "audio" and chunk.get("data"):
            chunks.append(chunk["data"])
    return b"".join(chunks)


def _run_coro(text: str, voice_name: str) -> bytes:
    try:
        asyncio.get_running_loop()
        with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
            return pool.submit(lambda: asyncio.run(_synth_async(text, voice_name))).result(timeout=12)
    except RuntimeError:
        return asyncio.run(_synth_async(text, voice_name))


class EdgeTtsVoice:
    """Fluent native Indian neural TTS across AU Bank's 12 languages with zero API keys."""

    @property
    def enabled(self) -> bool:
        return edge_tts is not None

    def synthesize(self, text: str, lang: str = "en") -> EdgeTtsResult:
        if not self.enabled:
            raise RuntimeError("edge-tts is not installed")
        t0 = time.perf_counter()
        voice_name = EDGE_VOICES.get(lang.lower(), EDGE_VOICES["en"])
        audio_bytes = _run_coro(text[:1000], voice_name)
        if not audio_bytes:
            raise RuntimeError("edge-tts produced empty audio")
        return EdgeTtsResult(
            audio_b64=base64.b64encode(audio_bytes).decode(),
            codec="mp3",
            ms=round((time.perf_counter() - t0) * 1000, 1),
            voice=voice_name,
        )
