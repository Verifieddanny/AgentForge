"""Agent runtime — executes a single agent with tool calling via the Claude API."""

from __future__ import annotations

import json
import time
from typing import Any, Callable

import anthropic
import structlog

from .models import AgentDefinition, ToolDefinition

logger = structlog.get_logger()


class ToolRegistry:
    def __init__(self):
        self._handlers: dict[str, Callable] = {}

    def register(self, name: str, handler: Callable) -> None:
        self._handlers[name] = handler

    def get(self, name: str) -> Callable | None:
        return self._handlers.get(name)

    def has(self, name: str) -> bool:
        return name in self._handlers

    @property
    def names(self) -> list[str]:
        return list(self._handlers.keys())


class AgentRuntime:
    def __init__(
        self,
        api_key: str | None = None,
        tool_registry: ToolRegistry | None = None,
    ):
        self._client = anthropic.AsyncAnthropic(api_key=api_key) if api_key else None
        self._tool_registry = tool_registry or ToolRegistry()
        self._execution_traces: list[dict[str, Any]] = []

    @property
    def tool_registry(self) -> ToolRegistry:
        return self._tool_registry

    @property
    def traces(self) -> list[dict[str, Any]]:
        return list(self._execution_traces)

    def _build_tools(self, tools: list[ToolDefinition]) -> list[dict[str, Any]]:
        result = []
        for tool in tools:
            if self._tool_registry.has(tool.name):
                result.append({
                    "name": tool.name,
                    "description": tool.description,
                    "input_schema": {
                        "type": "object",
                        "properties": tool.parameters,
                        "required": tool.required_params,
                    },
                })
        return result

    async def execute(
        self,
        agent: AgentDefinition,
        context: dict[str, Any],
        run_id: str | None = None,
    ) -> dict[str, Any]:
        if not self._client:
            return {"output": f"[Dry run] Agent '{agent.name}' would execute with context keys: {list(context.keys())}"}

        messages = [
            {
                "role": "user",
                "content": self._build_user_prompt(agent, context),
            }
        ]
        tools = self._build_tools(agent.tools)
        total_tokens = 0
        tool_calls_log: list[dict[str, Any]] = []
        start = time.monotonic()

        for iteration in range(agent.max_iterations):
            kwargs: dict[str, Any] = {
                "model": agent.model,
                "max_tokens": 4096,
                "system": agent.system_prompt,
                "messages": messages,
                "temperature": agent.temperature,
            }
            if tools:
                kwargs["tools"] = tools

            response = await self._client.messages.create(**kwargs)
            total_tokens += response.usage.input_tokens + response.usage.output_tokens

            if response.stop_reason == "end_turn" or response.stop_reason != "tool_use":
                text_parts = [
                    block.text for block in response.content if hasattr(block, "text")
                ]
                result = {
                    "output": "\n".join(text_parts),
                    "tokens_used": total_tokens,
                    "iterations": iteration + 1,
                    "tool_calls": tool_calls_log,
                    "duration_ms": (time.monotonic() - start) * 1000,
                }
                self._execution_traces.append({
                    "agent": agent.name,
                    "run_id": run_id,
                    "result": result,
                })
                return result

            messages.append({"role": "assistant", "content": response.content})

            tool_results = []
            for block in response.content:
                if block.type == "tool_use":
                    tool_call = {
                        "tool": block.name,
                        "input": block.input,
                        "iteration": iteration + 1,
                    }

                    handler = self._tool_registry.get(block.name)
                    if handler:
                        try:
                            import asyncio
                            if asyncio.iscoroutinefunction(handler):
                                output = await handler(**block.input)
                            else:
                                output = handler(**block.input)
                            tool_call["output"] = output
                            tool_call["success"] = True
                        except Exception as exc:
                            output = f"Error: {exc}"
                            tool_call["output"] = output
                            tool_call["success"] = False
                    else:
                        output = f"Tool '{block.name}' not found in registry"
                        tool_call["success"] = False

                    tool_calls_log.append(tool_call)
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": json.dumps(output) if not isinstance(output, str) else output,
                    })

            messages.append({"role": "user", "content": tool_results})

        return {
            "output": "[Max iterations reached]",
            "tokens_used": total_tokens,
            "iterations": agent.max_iterations,
            "tool_calls": tool_calls_log,
            "duration_ms": (time.monotonic() - start) * 1000,
        }

    @staticmethod
    def _build_user_prompt(agent: AgentDefinition, context: dict[str, Any]) -> str:
        parts = [f"You are the '{agent.name}' agent with role: {agent.role}"]

        if context.get("input"):
            parts.append(f"\n## Input Data\n```json\n{json.dumps(context['input'], indent=2)}\n```")

        if context.get("results"):
            parts.append("\n## Results from Previous Agents")
            for node_id, result in context["results"].items():
                if isinstance(result, dict) and "output" in result:
                    parts.append(f"\n### {node_id}\n{result['output']}")
                else:
                    parts.append(f"\n### {node_id}\n{json.dumps(result, indent=2, default=str)}")

        parts.append("\nExecute your task and provide your output.")
        return "\n".join(parts)
