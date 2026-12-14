"""Data Access Objects (DAO) for Mock Bank, KB, and Audit Ledger."""


class AuditLedgerDAO:
    def __init__(self):
        self._entries: list[dict] = []

    def append(self, entry: dict) -> None:
        self._entries.append(entry)

    def list_all(self) -> list[dict]:
        return list(self._entries)
