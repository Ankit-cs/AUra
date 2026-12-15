import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
SRC_DIR = BACKEND_DIR / "src"
for p in (
    BACKEND_DIR,
    SRC_DIR,
    SRC_DIR / "setup",
    SRC_DIR / "models",
    SRC_DIR / "utils",
    SRC_DIR / "controllers",
    SRC_DIR / "middlewares",
    SRC_DIR / "dao",
):
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

from src.setup import create_app  # noqa: E402
from src.middlewares import AuditTimingMiddleware  # noqa: E402
from src.controllers import router as core_router  # noqa: E402

app = create_app()
app.add_middleware(AuditTimingMiddleware)
app.include_router(core_router)
