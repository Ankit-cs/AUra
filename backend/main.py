from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="AU Bank Multilingual Voice Agent API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    session_id: str
    text: str
    language: str = "en"


@app.get("/health")
def health():
    return {"status": "ok", "service": "au-voice-backend"}


@app.post("/chat")
def chat(req: ChatRequest):
    return {
        "session_id": req.session_id,
        "language": req.language,
        "reply": f"[SIMULATED] Received: {req.text}",
        "move": "ANSWER",
    }


@app.post("/voice")
def voice():
    return {"status": "ready", "mode": "simulated"}


@app.get("/ledger")
def ledger():
    return {"entries": [], "control_violations": 0}


@app.get("/dashboard")
def dashboard():
    return {"total_calls": 0, "languages": ["en", "hi", "hinglish", "mr", "gu"]}
