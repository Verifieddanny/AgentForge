"""Fault tolerance primitives: retries with exponential backoff and circuit breakers."""

from __future__ import annotations

import random
import time
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Callable


class NonRetryableError(Exception):
    """Raised for failures that retrying cannot fix (bad config, missing agent, open circuit)."""


class CircuitOpenError(NonRetryableError):
    def __init__(self, name: str, retry_in: float):
        self.name = name
        self.retry_in = retry_in
        super().__init__(f"Circuit '{name}' is open; retry in {retry_in:.1f}s")


@dataclass
class RetryPolicy:
    """Exponential backoff with full jitter: delay = random(0, min(max_delay, base * multiplier**n))."""

    max_attempts: int = 3
    base_delay: float = 1.0
    multiplier: float = 2.0
    max_delay: float = 30.0
    jitter: bool = True

    def backoff(self, attempt: int) -> float:
        """Delay before retry number `attempt` (1 = first retry)."""
        cap = min(self.max_delay, self.base_delay * self.multiplier ** (attempt - 1))
        return random.uniform(cap / 2, cap) if self.jitter else cap

    @staticmethod
    def is_retryable(exc: BaseException) -> bool:
        return not isinstance(exc, (NonRetryableError, ValueError, TypeError, KeyError))

    def to_dict(self) -> dict[str, Any]:
        return {
            "max_attempts": self.max_attempts,
            "base_delay": self.base_delay,
            "multiplier": self.multiplier,
            "max_delay": self.max_delay,
            "jitter": self.jitter,
        }


class CircuitState(str, Enum):
    CLOSED = "closed"        # healthy: calls pass through
    OPEN = "open"            # failing: calls rejected until the cooldown ends
    HALF_OPEN = "half_open"  # cooldown over: one trial call decides open vs closed


@dataclass
class CircuitBreaker:
    name: str
    failure_threshold: int = 3
    recovery_timeout: float = 30.0
    clock: Callable[[], float] = time.monotonic
    state: CircuitState = CircuitState.CLOSED
    consecutive_failures: int = 0
    total_failures: int = 0
    total_successes: int = 0
    opened_at: float | None = None
    last_error: str | None = None
    _trial_in_flight: bool = field(default=False, repr=False)

    def retry_in(self) -> float:
        if self.state != CircuitState.OPEN or self.opened_at is None:
            return 0.0
        return max(0.0, self.recovery_timeout - (self.clock() - self.opened_at))

    def allow(self) -> bool:
        """True if a call may proceed now. Moves OPEN -> HALF_OPEN once the cooldown passes."""
        if self.state == CircuitState.OPEN:
            if self.retry_in() > 0:
                return False
            self.state = CircuitState.HALF_OPEN
            self._trial_in_flight = False
        if self.state == CircuitState.HALF_OPEN:
            if self._trial_in_flight:
                return False
            self._trial_in_flight = True
        return True

    def check(self) -> None:
        if not self.allow():
            raise CircuitOpenError(self.name, self.retry_in())

    def record_success(self) -> CircuitState:
        self.total_successes += 1
        self.consecutive_failures = 0
        self._trial_in_flight = False
        self.state = CircuitState.CLOSED
        self.opened_at = None
        return self.state

    def record_failure(self, error: BaseException | str | None = None) -> CircuitState:
        self.total_failures += 1
        self.consecutive_failures += 1
        self.last_error = str(error) if error is not None else None
        self._trial_in_flight = False
        if self.state == CircuitState.HALF_OPEN or self.consecutive_failures >= self.failure_threshold:
            self.state = CircuitState.OPEN
            self.opened_at = self.clock()
        return self.state

    def to_dict(self) -> dict[str, Any]:
        return {
            "name": self.name,
            "state": self.state.value,
            "consecutive_failures": self.consecutive_failures,
            "total_failures": self.total_failures,
            "total_successes": self.total_successes,
            "failure_threshold": self.failure_threshold,
            "recovery_timeout": self.recovery_timeout,
            "retry_in": round(self.retry_in(), 2),
            "last_error": self.last_error,
        }


class BreakerRegistry:
    """One breaker per dependency (each tool, each model), created on first use."""

    def __init__(self, failure_threshold: int = 3, recovery_timeout: float = 30.0,
                 clock: Callable[[], float] = time.monotonic):
        self._failure_threshold = failure_threshold
        self._recovery_timeout = recovery_timeout
        self._clock = clock
        self._breakers: dict[str, CircuitBreaker] = {}

    def get(self, name: str) -> CircuitBreaker:
        if name not in self._breakers:
            self._breakers[name] = CircuitBreaker(
                name=name,
                failure_threshold=self._failure_threshold,
                recovery_timeout=self._recovery_timeout,
                clock=self._clock,
            )
        return self._breakers[name]

    def snapshot(self) -> list[dict[str, Any]]:
        return [b.to_dict() for b in self._breakers.values()]
