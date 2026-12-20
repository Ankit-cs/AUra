"""Keep tests hermetic: never read the developer's .env or call real speech/LLM services."""
import os

os.environ["AURA_NO_DOTENV"] = "1"
for _k in ("SARVAM_API_KEY", "LLM_API_KEY", "LLM_MODEL", "LLM_BASE_URL", "LLM_REASONING_EFFORT", "AURA_NLU",
           "SARVAM_TTS_SPEAKER", "AURA_KB", "AURA_BANK_DATA", "AURA_PHRASING", "AURA_KB_SELECT", "PHRASING_TIMEOUT_S",
           "SARVAM_PHRASING_MODEL", "LLM_TIMEOUT_S"):
    os.environ.pop(_k, None)

import main as _backend_main  # noqa: E402, F401 — registers aura.* -> src.* module alias
