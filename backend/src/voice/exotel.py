"""Exotel telephony & warm-transfer adapter (Architecture §1, §4, §6).

Handles inbound Exotel webhook calls and P0/P1/P2 warm-transfer bridges with UUI
context packets. Runs in SIMULATED_EXOTEL mode when EXOTEL_SID/EXOTEL_TOKEN are unset.
"""
from __future__ import annotations

import os
from dataclasses import dataclass

import httpx


@dataclass
class ExotelTransferResult:
    ok: bool
    mode: str
    call_sid: str
    target_queue: str
    detail: str


class ExotelClient:
    def __init__(self) -> None:
        self.sid = os.environ.get("EXOTEL_SID", "").strip()
        self.key = os.environ.get("EXOTEL_API_KEY", "").strip()
        self.token = os.environ.get("EXOTEL_TOKEN", "").strip()
        self.subdomain = os.environ.get("EXOTEL_SUBDOMAIN", "api.in.exotel.com").strip()
        self.caller_id = os.environ.get("EXOTEL_CALLER_ID", "").strip()

    @property
    def enabled(self) -> bool:
        return bool(self.sid and self.key and self.token)

    def connect_call(self, from_number: str, to_agent: str, call_id: str, department: str) -> ExotelTransferResult:
        if not self.enabled:
            return ExotelTransferResult(
                ok=True,
                mode="SIMULATED_EXOTEL",
                call_sid=f"exo_sim_{call_id[:10]}",
                target_queue=department,
                detail=f"Warm transfer simulated to {department} ({to_agent}) with UUI context.",
            )
        url = f"https://{self.key}:{self.token}@{self.subdomain}/v1/Accounts/{self.sid}/Calls/connect.json"
        r = httpx.post(
            url,
            data={
                "From": from_number,
                "To": to_agent,
                "CallerId": self.caller_id or from_number,
                "CustomField": f"call_id={call_id};dept={department}",
            },
            timeout=8.0,
        )
        ok = 200 <= r.status_code < 300
        return ExotelTransferResult(
            ok=ok,
            mode="EXOTEL_LIVE",
            call_sid=call_id,
            target_queue=department,
            detail=r.text[:200],
        )
