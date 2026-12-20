"""Application source package."""
import importlib

_SUBMODULES = {
    "api": "src.controllers.api",
    "desk": "src.controllers.desk",
    "cli": "src.controllers.cli",
    "bench": "src.controllers.bench",
    "bench_au": "src.controllers.bench_au",
    "bench_audio": "src.controllers.bench_audio",
    "bench_calls": "src.controllers.bench_calls",
    "bench_calls_live": "src.controllers.bench_calls_live",
    "config": "src.setup.config",
    "runtime": "src.setup.runtime",
    "turn_trace": "src.setup.turn_trace",
    "state": "src.models.state",
    "crypto": "src.utils.crypto",
    "dialogue": "src.dialogue",
    "gate": "src.middlewares.gate",
    "kb": "src.utils.kb",
    "lang": "src.utils.lang",
    "ledger": "src.dao.ledger",
    "bank_sim": "src.dao.bank_sim",
    "voice": "src.voice",
}


def __getattr__(name: str):
    if name in _SUBMODULES:
        return importlib.import_module(_SUBMODULES[name])
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
