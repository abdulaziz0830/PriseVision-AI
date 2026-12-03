"""Fixed-window rate limiter. Uses Redis when reachable, otherwise falls back to process memory."""
import threading
import time

from fastapi import HTTPException, Request

from app.core.config import settings

_lock = threading.Lock()
_memory: dict[str, tuple[int, float]] = {}
_redis_client = None
_redis_down_until = 0.0


def _redis():
    global _redis_client, _redis_down_until
    if time.time() < _redis_down_until:
        return None
    if _redis_client is None:
        try:
            import redis

            _redis_client = redis.Redis.from_url(
                settings.redis_url, socket_connect_timeout=0.3, socket_timeout=0.3, decode_responses=True
            )
        except Exception:
            _redis_down_until = time.time() + 30
            return None
    return _redis_client


def _hit_memory(key: str, window: int) -> int:
    now = time.time()
    with _lock:
        count, reset_at = _memory.get(key, (0, now + window))
        if reset_at <= now:
            count, reset_at = 0, now + window
        count += 1
        _memory[key] = (count, reset_at)
        return count


def _hit(key: str, window: int) -> int:
    global _redis_down_until
    client = _redis()
    if client is not None:
        try:
            pipe = client.pipeline()
            pipe.incr(key)
            pipe.expire(key, window, nx=True)
            return int(pipe.execute()[0])
        except Exception:
            _redis_down_until = time.time() + 30
    return _hit_memory(key, window)


def reset_rate_limits() -> None:
    """Test helper."""
    with _lock:
        _memory.clear()


def client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def enforce_rate_limit(request: Request, scope: str, extra: str = "") -> None:
    if not settings.rate_limit_enabled:
        return
    key = f"rl:{scope}:{client_ip(request)}:{extra}"
    if _hit(key, settings.rate_limit_window_seconds) > settings.rate_limit_attempts:
        raise HTTPException(
            status_code=429,
            detail="Juda ko‘p urinish. Biroz kutib qayta urinib ko‘ring.",
            headers={"Retry-After": str(settings.rate_limit_window_seconds)},
        )
