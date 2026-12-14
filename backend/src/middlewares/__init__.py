"""Request/response middlewares (audit timing, PII-safe logging)."""
import time
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request


class AuditTimingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start = time.perf_counter()
        response = await call_next(request)
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
        return response
