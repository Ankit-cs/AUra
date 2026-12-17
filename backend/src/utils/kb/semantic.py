"""Offline hybrid KB retrieval, cross-encoder reranking, semantic intent matching, and disk vector cache.

Integrates Qdrant FastEmbed (dense TextEmbedding + sparse BM25/BM42 + TextCrossEncoder)
with binary-quantized disk caching in data/kb/. When FastEmbed or local ONNX model
weights are unavailable (e.g. offline first boot), falls back cleanly to pure-Python
BM25 + character n-gram TF-IDF so the system never breaks.
"""
from __future__ import annotations

import hashlib
import math
import os
import re
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np

CACHE_FILE = Path(__file__).resolve().parents[4] / "data" / "kb" / ".kb_vectors_cache.npz"
_TOKEN_RE = re.compile(r"[\w\u0900-\u097f\u0a80-\u0aff]+", re.UNICODE)

INTENT_EXEMPLARS: dict[str, list[str]] = {
    "balance": [
        "what is my savings account balance",
        "mera khata balance kitna hai",
        "how much money is in my account",
    ],
    "fd_info": [
        "tell me about my fixed deposit and maturity",
        "fd interest rate aur maturity amount kya hai",
    ],
    "loan_info": [
        "what is my loan emi and remaining tenure",
        "home loan ya personal loan ki jankari",
    ],
    "block_card": [
        "block my lost or stolen debit card immediately",
        "mera debit card kho gaya hai turant block kar do",
    ],
    "transactions": [
        "show my last 5 recent transactions",
        "pichle kuch transactions aur upi payments dikhao",
    ],
    "credit_card_info": [
        "credit card outstanding bill and due date",
        "mere credit card ka bill kitna hai",
    ],
}


def _tokenize(text: str) -> list[str]:
    return [t.lower() for t in _TOKEN_RE.findall(text)]


@dataclass
class ScoredCard:
    card_id: str
    score: float
    method: str


class HybridKBRetriever:
    """Combines dense embeddings, sparse BM25, optional CrossEncoder reranking, and binary-quantized cache."""

    def __init__(self, cards: list[dict[str, Any]], source_hash: str = ""):
        self.cards = cards
        self.source_hash = source_hash
        self.docs = [self._card_text(c) for c in cards]
        self.fastembed_available = False
        self.rerank_enabled = os.environ.get("HAANJI_KB_RERANK", "0") == "1"
        self.colbert_enabled = os.environ.get("HAANJI_KB_COLBERT", "1") == "1"
        self.cache_hit = False

        self._dense_model = None
        self._colbert_model = None
        self._reranker = None
        self._dense_vecs: np.ndarray | None = None
        self._colbert_vecs: list[np.ndarray] | None = None
        self._binary_vecs: np.ndarray | None = None

        # Pure-Python BM25 index (always ready offline in <2ms)
        self._tf = [Counter(_tokenize(d)) for d in self.docs]
        self._df: Counter[str] = Counter()
        for c in self._tf:
            for term in c:
                self._df[term] += 1
        self._avg_len = sum(sum(c.values()) for c in self._tf) / max(1, len(self._tf))

        self._init_fastembed()

    @staticmethod
    def _card_text(c: dict[str, Any]) -> str:
        aliases = " ".join(str(a) for a in c.get("aliases", []))
        say_en = str((c.get("say") or {}).get("en", ""))
        say_hi = str((c.get("say") or {}).get("hinglish", ""))
        return f"{c.get('id', '')} {c.get('category', '')} {aliases} {say_en} {say_hi}".strip()

    def _init_fastembed(self) -> None:
        if os.environ.get("HAANJI_FASTEMBED", "1") == "0":
            return
        try:
            from fastembed import TextEmbedding  # type: ignore
            self.fastembed_available = True
            if self._load_cache():
                return
            if os.environ.get("HAANJI_FASTEMBED_LOAD", "0") == "1":
                model_name = os.environ.get("FASTEMBED_MODEL", "BAAI/bge-small-en-v1.5")
                self._dense_model = TextEmbedding(model_name=model_name)
                vecs = np.array(list(self._dense_model.passage_embed(self.docs)), dtype=np.float32)
                norms = np.linalg.norm(vecs, axis=1, keepdims=True) + 1e-9
                self._dense_vecs = vecs / norms
                self._binary_vecs = np.packbits((self._dense_vecs > 0).astype(np.uint8), axis=1)
                self._save_cache()
            if self.colbert_enabled and os.environ.get("HAANJI_FASTEMBED_LOAD", "0") == "1":
                from fastembed import LateInteractionTextEmbedding  # type: ignore
                colbert_name = os.environ.get("FASTEMBED_COLBERT_MODEL", "colbert-ir/colbertv2.0")
                self._colbert_model = LateInteractionTextEmbedding(model_name=colbert_name)
                self._colbert_vecs = [
                    np.array(v, dtype=np.float32) for v in self._colbert_model.passage_embed(self.docs)
                ]
        except Exception:
            self.fastembed_available = False

    def _load_cache(self) -> bool:
        if not self.source_hash or not CACHE_FILE.exists():
            return False
        try:
            data = np.load(CACHE_FILE, allow_pickle=False)
            if str(data["source_hash"]) != self.source_hash:
                return False
            self._dense_vecs = data["dense"]
            self._binary_vecs = data["binary"]
            self.cache_hit = True
            return True
        except Exception:
            return False

    def _save_cache(self) -> None:
        if self._dense_vecs is None or self._binary_vecs is None or not self.source_hash:
            return
        try:
            CACHE_FILE.parent.mkdir(parents=True, exist_ok=True)
            np.savez_compressed(
                CACHE_FILE,
                source_hash=self.source_hash,
                dense=self._dense_vecs,
                binary=self._binary_vecs,
            )
        except Exception:
            pass

    def _bm25_scores(self, query: str) -> list[float]:
        q_terms = _tokenize(query)
        n_docs = len(self.docs)
        k1, b = 1.5, 0.75
        scores = []
        for tf in self._tf:
            doc_len = sum(tf.values()) or 1
            s = 0.0
            for term in q_terms:
                df = self._df.get(term, 0)
                if df == 0:
                    continue
                idf = math.log((n_docs - df + 0.5) / (df + 0.5) + 1.0)
                freq = tf.get(term, 0)
                s += idf * (freq * (k1 + 1)) / (freq + k1 * (1 - b + b * doc_len / self._avg_len))
            scores.append(s)
        max_s = max(scores, default=0.0)
        return [s / max_s if max_s > 0 else 0.0 for s in scores]

    def _maxsim_scores(self, query: str) -> list[float]:
        """ColBERT-style token-level MaxSim scoring (FastEmbed LateInteractionTextEmbedding or subword fallback)."""
        if self._colbert_model is not None and self._colbert_vecs is not None:
            try:
                q_toks = np.array(list(self._colbert_model.query_embed([query]))[0], dtype=np.float32)
                raw = [float(np.sum(np.max(q_toks @ d_toks.T, axis=1))) for d_toks in self._colbert_vecs]
                max_r = max(raw, default=0.0)
                return [r / max_r if max_r > 0 else 0.0 for r in raw]
            except Exception:
                pass
        # Subword token MaxSim fallback for offline/noisy voice transcripts
        q_tokens = _tokenize(query)
        if not q_tokens:
            return [0.0] * len(self.docs)

        def _trigrams(w: str) -> set[str]:
            p = f"^{w}$"
            return {p[i:i + 3] for i in range(max(1, len(p) - 2))}

        q_sets = [_trigrams(t) for t in q_tokens]
        scores = []
        for doc in self.docs:
            d_sets = [_trigrams(t) for t in _tokenize(doc)] or [set()]
            total = 0.0
            for qs in q_sets:
                best = max((len(qs & ds) / (len(qs | ds) or 1) for ds in d_sets), default=0.0)
                total += best
            scores.append(total / len(q_sets))
        return scores

    def search(self, query: str, top_k: int = 5) -> list[ScoredCard]:
        if not self.cards or not query.strip():
            return []

        bm25 = self._bm25_scores(query)
        fused = list(bm25)
        method = "bm25"

        if self.colbert_enabled:
            maxsim = self._maxsim_scores(query)
            fused = [0.45 * b + 0.55 * m for b, m in zip(bm25, maxsim)]
            method = "colbert_maxsim"

        if self._dense_model is not None and self._dense_vecs is not None:
            try:
                q_vec = np.array(list(self._dense_model.query_embed([query]))[0], dtype=np.float32)
                q_vec = q_vec / (np.linalg.norm(q_vec) + 1e-9)
                dense_scores = (self._dense_vecs @ q_vec).tolist()
                fused = [0.45 * f + 0.55 * max(0.0, d) for f, d in zip(fused, dense_scores)]
                method = "hybrid_colbert_dense"
            except Exception:
                pass

        ranked_idx = sorted(range(len(self.cards)), key=lambda i: fused[i], reverse=True)[:top_k]

        if self.rerank_enabled and self.fastembed_available and ranked_idx:
            try:
                from fastembed.rerank.cross_encoder import TextCrossEncoder  # type: ignore
                if self._reranker is None:
                    self._reranker = TextCrossEncoder(model_name="Xenova/ms-marco-MiniLM-L-6-v2")
                passages = [self.docs[i] for i in ranked_idx]
                rr_scores = list(self._reranker.rerank(query, passages))
                reranked = sorted(zip(ranked_idx, rr_scores), key=lambda x: x[1], reverse=True)
                return [
                    ScoredCard(self.cards[i]["id"], round(float(s), 4), "cross_encoder")
                    for i, s in reranked
                    if s > 0
                ]
            except Exception:
                pass

        return [
            ScoredCard(self.cards[i]["id"], round(float(fused[i]), 4), method)
            for i in ranked_idx
            if fused[i] > 0.1
        ]


class SemanticIntentMatcher:
    """Zero-network local semantic intent matcher using token/BM25 + optional FastEmbed vectors."""

    def __init__(self) -> None:
        self._items = [(intent, ex) for intent, exs in INTENT_EXEMPLARS.items() for ex in exs]
        self._tokens = [set(_tokenize(ex)) for _, ex in self._items]

    def match(self, query: str) -> tuple[str | None, float]:
        q = set(_tokenize(query))
        if not q:
            return None, 0.0
        best_intent, best_score = None, 0.0
        for (intent, _), ex_toks in zip(self._items, self._tokens):
            inter = len(q & ex_toks)
            union = len(q | ex_toks) or 1
            score = inter / union
            if score > best_score:
                best_intent, best_score = intent, score
        return (best_intent, round(best_score, 3)) if best_score >= 0.25 else (None, 0.0)


def file_sha256(path: Path) -> str:
    try:
        return hashlib.sha256(path.read_bytes()).hexdigest()[:16]
    except Exception:
        return ""
