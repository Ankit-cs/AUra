"""Structured conversation memory for live calls and Control Room human handoffs.

Maintains discussion_summary, open_problems, and current_goals across turns
(inspired by PRAGATI's KnowledgeBase state) so human supervisors receive an instant brief.
"""
from __future__ import annotations

from pydantic import BaseModel, Field


class StructuredCallMemory(BaseModel):
    verified_tier: int = Field(0, description="Caller verification tier (0, 1, or 2)")
    language: str = Field("en", description="Active conversation language")
    discussion_summary: str = Field("", description="Concise summary of the call so far")
    open_problems: str = Field("", description="Unresolved issues or pending verification steps")
    current_goals: str = Field("", description="Current objective of the caller")


def summarize_call(
    history: list[tuple[str, str]],
    *,
    tier: int = 0,
    lang: str = "en",
    awaiting: str | None = None,
    outcome: str | None = None,
) -> StructuredCallMemory:
    caller_turns = [msg.strip() for role, msg in history if role == "caller" and msg.strip()]
    agent_turns = [msg.strip() for role, msg in history if role != "caller" and msg.strip()]

    latest_goal = caller_turns[-1][:140] if caller_turns else "Inbound greeting"
    if caller_turns:
        summary = f"{len(caller_turns)} caller turn(s) in {lang}. Latest: \"{latest_goal}\""
    else:
        summary = f"Call initialized in {lang}; awaiting caller request."

    open_items: list[str] = []
    if awaiting:
        open_items.append(f"Awaiting caller {awaiting} verification")
    if outcome and ("transfer" in outcome or "fraud" in outcome):
        open_items.append(f"Escalated ({outcome})")
    elif not agent_turns and caller_turns:
        open_items.append("Pending agent response")

    return StructuredCallMemory(
        verified_tier=int(tier),
        language=lang,
        discussion_summary=summary,
        open_problems="; ".join(open_items) if open_items else "None",
        current_goals=latest_goal,
    )
