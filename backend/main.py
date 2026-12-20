import importlib
import importlib.abc
import importlib.util
import sys
from pathlib import Path

from fastapi.middleware.cors import CORSMiddleware

BACKEND_DIR = Path(__file__).resolve().parent
SRC_DIR = BACKEND_DIR / "src"
FASTEMBED_DIR = BACKEND_DIR.parent.parent / "fastembed"
for p in (
    BACKEND_DIR,
    SRC_DIR,
    SRC_DIR / "setup",
    SRC_DIR / "models",
    SRC_DIR / "utils",
    SRC_DIR / "controllers",
    SRC_DIR / "middlewares",
    SRC_DIR / "dao",
    FASTEMBED_DIR,
):
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

_AURA_MAP = {
    "aura": "src",
    "aura.config": "src.setup.config",
    "aura.runtime": "src.setup.runtime",
    "aura.turn_trace": "src.setup.turn_trace",
    "aura.state": "src.models.state",
    "aura.crypto": "src.utils.crypto",
    "aura.desk": "src.controllers.desk",
    "aura.api": "src.controllers.api",
    "aura.cli": "src.controllers.cli",
    "aura.bench": "src.controllers.bench",
    "aura.bench_audio": "src.controllers.bench_audio",
    "aura.bench_calls": "src.controllers.bench_calls",
    "aura.bench_calls_live": "src.controllers.bench_calls_live",
    "aura.dialogue": "src.dialogue",
    "aura.gate": "src.middlewares.gate",
    "aura.kb": "src.utils.kb",
    "aura.lang": "src.utils.lang",
    "aura.ledger": "src.dao.ledger",
    "aura.bank_sim": "src.dao.bank_sim",
    "aura.voice": "src.voice",
}


class _AUraAliasFinder(importlib.abc.MetaPathFinder):
    def find_spec(self, fullname: str, path=None, target=None):
        if fullname != "aura" and not fullname.startswith("aura."):
            return None
        for prefix, mapped in sorted(_AURA_MAP.items(), key=lambda x: -len(x[0])):
            if fullname == prefix or fullname.startswith(prefix + "."):
                real_name = mapped + fullname[len(prefix):]
                real_spec = importlib.util.find_spec(real_name)
                if real_spec is None:
                    return None
                return importlib.util.spec_from_loader(fullname, _AliasLoader(real_name), is_package=real_spec.submodule_search_locations is not None)
        return None


class _AliasLoader(importlib.abc.Loader):
    def __init__(self, real_name: str):
        self.real_name = real_name

    def create_module(self, spec):
        mod = importlib.import_module(self.real_name)
        sys.modules[spec.name] = mod
        return mod

    def exec_module(self, module):
        pass


if not any(isinstance(f, _AUraAliasFinder) for f in sys.meta_path):
    sys.meta_path.insert(0, _AUraAliasFinder())

from src.controllers import router as core_router  # noqa: E402
from src.controllers.api import app as api_app  # noqa: E402
from src.middlewares import AuditTimingMiddleware  # noqa: E402

app = api_app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(AuditTimingMiddleware)
app.include_router(core_router)
