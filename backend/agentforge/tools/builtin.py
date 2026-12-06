"""Built-in tools available to agents."""

from __future__ import annotations

import json
from typing import Any

import httpx
import structlog

logger = structlog.get_logger()


async def web_search(query: str, max_results: int = 5) -> dict[str, Any]:
    """Search the web and return results."""
    return {
        "query": query,
        "results": [
            {"title": f"Result for: {query}", "snippet": "Search integration pending — connect your preferred search API."}
        ],
        "note": "Connect a search API (Tavily, Serper, etc.) for live results.",
    }


async def http_request(
    url: str,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    body: str | None = None,
) -> dict[str, Any]:
    """Make an HTTP request."""
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.request(
            method=method.upper(),
            url=url,
            headers=headers or {},
            content=body,
        )
        return {
            "status": response.status_code,
            "headers": dict(response.headers),
            "body": response.text[:5000],
        }


def json_parse(text: str) -> Any:
    """Parse a JSON string."""
    return json.loads(text)


def text_extract(text: str, start_marker: str = "", end_marker: str = "") -> str:
    """Extract text between markers."""
    if not start_marker and not end_marker:
        return text
    start_idx = text.find(start_marker) if start_marker else 0
    if start_idx == -1:
        return ""
    start_idx += len(start_marker) if start_marker else 0
    end_idx = text.find(end_marker, start_idx) if end_marker else len(text)
    if end_idx == -1:
        end_idx = len(text)
    return text[start_idx:end_idx].strip()


def summarize_data(data: Any, max_length: int = 500) -> str:
    """Create a summary of structured data."""
    text = json.dumps(data, indent=2, default=str) if not isinstance(data, str) else data
    if len(text) <= max_length:
        return text
    return text[:max_length] + "... [truncated]"


def classify_text(text: str, categories: list[str]) -> dict[str, Any]:
    """Simple keyword-based text classification (agent should use LLM for complex cases)."""
    text_lower = text.lower()
    scores = {}
    for cat in categories:
        score = text_lower.count(cat.lower())
        scores[cat] = score
    best = max(scores, key=scores.get) if scores else categories[0]
    return {"category": best, "scores": scores}


def register_builtin_tools(registry) -> None:
    """Register all built-in tools with the given ToolRegistry."""
    from ..engine.models import ToolDefinition

    tools = {
        "web_search": (web_search, ToolDefinition(
            name="web_search",
            description="Search the web for information",
            parameters={"query": {"type": "string"}, "max_results": {"type": "integer"}},
            required_params=["query"],
        )),
        "http_request": (http_request, ToolDefinition(
            name="http_request",
            description="Make an HTTP request to a URL",
            parameters={
                "url": {"type": "string"},
                "method": {"type": "string"},
                "headers": {"type": "object"},
                "body": {"type": "string"},
            },
            required_params=["url"],
        )),
        "json_parse": (json_parse, ToolDefinition(
            name="json_parse",
            description="Parse a JSON string into structured data",
            parameters={"text": {"type": "string"}},
            required_params=["text"],
        )),
        "text_extract": (text_extract, ToolDefinition(
            name="text_extract",
            description="Extract text between two markers",
            parameters={
                "text": {"type": "string"},
                "start_marker": {"type": "string"},
                "end_marker": {"type": "string"},
            },
            required_params=["text"],
        )),
        "summarize_data": (summarize_data, ToolDefinition(
            name="summarize_data",
            description="Summarize structured data or text",
            parameters={"data": {}, "max_length": {"type": "integer"}},
            required_params=["data"],
        )),
        "classify_text": (classify_text, ToolDefinition(
            name="classify_text",
            description="Classify text into one of the given categories",
            parameters={
                "text": {"type": "string"},
                "categories": {"type": "array", "items": {"type": "string"}},
            },
            required_params=["text", "categories"],
        )),
    }

    for name, (handler, _) in tools.items():
        registry.register(name, handler)

    return {name: defn for name, (_, defn) in tools.items()}
