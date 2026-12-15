"""Controllers / API route handlers."""
from fastapi import APIRouter
from src.models import ChatRequest, ChatResponse
from src.dao import AuditLedgerDAO
from src.utils import mask_sensitive_digits

router = APIRouter()
ledger_dao = AuditLedgerDAO()


@router.get("/health")
def health():
    return {"status": "ok", "service": "au-voice-backend"}


@router.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    safe_text = mask_sensitive_digits(req.text)
    ledger_dao.append({"session_id": req.session_id, "text": safe_text, "language": req.language})
    return ChatResponse(
        session_id=req.session_id,
        language=req.language,
        reply=f"[SIMULATED] Received: {safe_text}",
        move="ANSWER",
    )


@router.get("/ledger")
def get_ledger():
    return {"entries": ledger_dao.list_all(), "control_violations": 0}
