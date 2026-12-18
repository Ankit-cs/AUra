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

_HAANJI_MAP = {
    "haanji": "src",
    "haanji.config": "src.setup.config",
    "haanji.runtime": "src.setup.runtime",
    "haanji.turn_trace": "src.setup.turn_trace",
    "haanji.state": "src.models.state",
    "haanji.crypto": "src.utils.crypto",
    "haanji.desk": "src.controllers.desk",
    "haanji.api": "src.controllers.api",
    "haanji.cli": "src.controllers.cli",
    "haanji.bench": "src.controllers.bench",
    "haanji.bench_audio": "src.controllers.bench_audio",
    "haanji.bench_calls": "src.controllers.bench_calls",
    "haanji.bench_calls_live": "src.controllers.bench_calls_live",
    "haanji.dialogue": "src.dialogue",
    "haanji.gate": "src.middlewares.gate",
    "haanji.kb": "src.utils.kb",
    "haanji.lang": "src.utils.lang",
    "haanji.ledger": "src.dao.ledger",
    "haanji.bank_sim": "src.dao.bank_sim",
    "haanji.voice": "src.voice",
}


class _HaanjiAliasFinder(importlib.abc.MetaPathFinder):
    def find_spec(self, fullname: str, path=None, target=None):
        if fullname != "haanji" and not fullname.startswith("haanji."):
            return None
        for prefix, mapped in sorted(_HAANJI_MAP.items(), key=lambda x: -len(x[0])):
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


if not any(isinstance(f, _HaanjiAliasFinder) for f in sys.meta_path):
    sys.meta_path.insert(0, _HaanjiAliasFinder())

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
