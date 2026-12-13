"""Shared utilities (PII masking, Indian number formatting)."""
import re


def mask_sensitive_digits(text: str) -> str:
    """Mask 12-16 digit account or card numbers before logging."""
    return re.sub(r"\b\d{12,16}\b", lambda m: "*" * (len(m.group(0)) - 4) + m.group(0)[-4:], text)
