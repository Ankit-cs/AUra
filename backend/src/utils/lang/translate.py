"""Replies in the caller's own language through Sarvam translation.

For languages Bulbul can speak but that have no reviewed reply pack (Punjabi, Bengali, Odia, Tamil, Telugu,
Kannada, Malayalam), AUra's approved reply is translated just before it is spoken. The reply itself is still
made by the dialogue engine and the Policy Gate; only its wording changes. A translation is used only when every
number in the reply (amounts, dates, card endings, reference IDs) comes back unchanged; otherwise the original
reply is spoken.

  SARVAM_API_KEY       enables it
  AURA_TRANSLATE=0   turns it off
"""
from __future__ import annotations

import os
import re
from collections import OrderedDict

import httpx

from aura.lang.registry import sarvam_code

BASE = "https://api.sarvam.ai"
_NUMBERS = re.compile(r"\d+(?:[.,]\d+)*")
_SOURCE = {"en": "en-IN", "hinglish": "hi-IN", "hi": "hi-IN", "mr": "mr-IN", "gu": "gu-IN"}


def numbers(text: str) -> list[str]:
    return sorted(n.replace(",", "") for n in _NUMBERS.findall(text))


class Translator:
    def __init__(self, api_key: str | None = None, client: httpx.Client | None = None, cache_size: int = 512):
        self.key = api_key if api_key is not None else os.environ.get("SARVAM_API_KEY", "")
        self._client = client or httpx.Client(base_url=BASE, timeout=httpx.Timeout(6.0, connect=3.0))
        self._cache: OrderedDict[tuple[str, str, str], str | None] = OrderedDict()
        self._size = cache_size

    def __getstate__(self):
        return {"key": self.key, "cache_size": self._size}

    def __setstate__(self, st):
        self.key = st.get("key", "")
        self._size = st.get("cache_size", 512)
        self._cache = OrderedDict()
        self._client = httpx.Client(base_url=BASE, timeout=httpx.Timeout(6.0, connect=3.0))

    @property
    def enabled(self) -> bool:
        if os.environ.get("AURA_TRANSLATE", "1") == "0":
            return False
        if self.key:
            return True
        return os.environ.get("AURA_NO_DOTENV") != "1"

    def translate(self, text: str, src: str, dst: str) -> str | None:
        """`text` from pack language `src` into caller language `dst`, or None if it can't be trusted."""
        if not text.strip() or not self.enabled:
            return None
        k = (text, src, dst)
        if k in self._cache:
            self._cache.move_to_end(k)
            return self._cache[k]
        out = self._call(text, src, dst) if self.key else self._call_fallback(text, src, dst)
        if out is not None and numbers(out) != numbers(text):
            out = None                                   # a number changed or went missing: speak the original
        self._cache[k] = out
        if len(self._cache) > self._size:
            self._cache.popitem(last=False)
        return out

    def _call_fallback(self, text: str, src: str, dst: str) -> str | None:
        tl = dst if dst != "hinglish" else "hi"
        sl = "hi" if src in ("hinglish", "hi") else src
        try:
            r = httpx.get(
                "https://translate.googleapis.com/translate_a/single",
                params={"client": "gtx", "sl": sl, "tl": tl, "dt": "t", "q": text[:1000]},
                timeout=4.5,
            )
            if r.status_code != 200:
                return None
            parts = r.json()[0]
            translated = "".join(seg[0] for seg in parts if seg and seg[0]).strip()
            return translated or None
        except Exception:
            return None

    def _call(self, text: str, src: str, dst: str) -> str | None:
        body = {"input": text[:1000], "source_language_code": _SOURCE.get(src, "en-IN"),
                "target_language_code": sarvam_code(dst), "model": "mayura:v1", "mode": "modern-colloquial",
                "speaker_gender": "Female", "numerals_format": "international"}
        try:
            r = self._client.post("/translate", headers={"api-subscription-key": self.key}, json=body)
            if r.status_code != 200:
                return None
            return (r.json().get("translated_text") or "").strip() or None
        except (httpx.HTTPError, ValueError):
            return None


_SHARED: Translator | None = None


def shared() -> Translator:
    """One translator per process, so its cache is shared across calls."""
    global _SHARED
    if _SHARED is None:
        _SHARED = Translator()
    return _SHARED
