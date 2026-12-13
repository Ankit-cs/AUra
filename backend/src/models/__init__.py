"""Pydantic request/response and domain models."""
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    session_id: str = Field(..., min_length=1)
    text: str = Field(..., min_length=1)
    language: str = Field(default="hinglish")


class ChatResponse(BaseModel):
    session_id: str
    language: str
    reply: str
    move: str = "ANSWER"
    simulated: bool = True
