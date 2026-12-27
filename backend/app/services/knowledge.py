"""Simple keyword-based retrieval from Markdown files (first knowledge MVP).

This is intentionally dependency-free. It is not embedding-based RAG yet; it
selects the most relevant Markdown documents using keyword overlap.
"""

from __future__ import annotations

import re
import unicodedata
from pathlib import Path

KNOWLEDGE_DIR = Path(__file__).resolve().parents[1] / "knowledge"
MAX_DOCUMENTS = 4
MAX_CONTEXT_CHARS = 12_000

STOP_WORDS = {
    "a", "al", "algo", "algun", "alguna", "algunas", "alguno", "algunos",
    "como", "con", "cual", "cuales", "cuando", "de", "del", "desde", "donde",
    "el", "ella", "ellas", "ellos", "en", "entre", "era", "es", "esa", "esas",
    "ese", "eso", "esos", "esta", "estan", "este", "esto", "estos", "fue",
    "ha", "hay", "la", "las", "le", "les", "lo", "los", "mas", "me", "mi",
    "mis", "muy", "no", "o", "para", "pero", "por", "que", "quien", "se",
    "ser", "si", "sin", "sobre", "son", "su", "sus", "te", "tiene", "tu",
    "tus", "un", "una", "unas", "uno", "unos", "y", "ya",
}


def _normalize(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower())
    return "".join(char for char in text if unicodedata.category(char) != "Mn")


def _tokens(text: str) -> set[str]:
    words = re.findall(r"[a-z0-9]{2,}", _normalize(text))
    return {word for word in words if word not in STOP_WORDS}


def _read_markdown(path: Path) -> str:
    try:
        content = path.read_text(encoding="utf-8")
    except (OSError, UnicodeError):
        return ""

    # HTML comments are useful for TODO notes in template files; don't send them
    # to the model as if they were verified company information.
    content = re.sub(r"<!--.*?-->", "", content, flags=re.DOTALL)
    return content.strip()


def build_knowledge_context(query: str, previous_queries: str = "") -> str:
    """Return the most relevant verified Markdown documents for a user query."""
    query_terms = _tokens(query)
    historical_terms = _tokens(previous_queries) - query_terms
    if not (query_terms or historical_terms) or not KNOWLEDGE_DIR.exists():
        return ""

    ranked_documents: list[tuple[int, int, str, str]] = []
    for path in sorted(KNOWLEDGE_DIR.glob("*.md")):
        content = _read_markdown(path)
        if not content:
            continue

        filename_terms = _tokens(path.stem.replace("-", " ").replace("_", " "))
        document_terms = _tokens(content)
        filename_matches = query_terms & filename_terms
        content_matches = query_terms & document_terms
        score = (3 * len(filename_matches)) + len(content_matches)
        historical_score = len(historical_terms & document_terms)
        if score or historical_score:
            ranked_documents.append((score, historical_score, path.name, content))

    ranked_documents.sort(key=lambda item: (-item[0], -item[1], item[2]))

    sections: list[str] = []
    total_chars = 0
    for _score, _historical_score, filename, content in ranked_documents[:MAX_DOCUMENTS]:
        section = f"[Documento: {filename}]\n{content}"
        separator_chars = 2 if sections else 0
        remaining = MAX_CONTEXT_CHARS - total_chars - separator_chars
        if remaining <= 0:
            break
        if len(section) > remaining:
            section = section[:remaining]
        sections.append(section)
        total_chars += len(section) + separator_chars

    return "\n\n".join(sections)
