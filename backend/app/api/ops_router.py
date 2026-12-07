"""API router for live SRE Observability, OpenTelemetry Trace Explorer, Lakehouse Inspector, and Chaos Engineering."""

import datetime
import logging
import os
import time
from typing import Any, Dict, List, Optional

import duckdb
import httpx
from fastapi import APIRouter, Query, status
from opentelemetry.trace import StatusCode
from pydantic import BaseModel, Field

from app.db.duckdb_client import DuckDBManager
from app.services.ai_strategy_service import AIStrategyRequest, ai_strategy_service
from app.services.car_health import CarHealthService
from app.services.live_stream import live_stream_service
from app.telemetry import chaos_state, get_tracer, telemetry_registry

logger = logging.getLogger("pitwall.api.ops")
tracer = get_tracer("pitwall.api.ops")

router = APIRouter(prefix="/api/v1/ops", tags=["SRE & Observability"])


class ClientTelemetryEvent(BaseModel):
    event_type: str = Field(default="api_fetch", description="api_fetch | page_load | webgl_fps | js_error")
    route: str = Field(default="/", description="Frontend route or API endpoint")
    duration_ms: Optional[float] = Field(default=None, ge=0.0)
    status_code: Optional[int] = Field(default=None)
    status: str = Field(default="ok", description="ok | error")
    fps: Optional[float] = Field(default=None, ge=0.0, le=240.0)
    traceparent: Optional[str] = Field(default=None)
    detail: Optional[str] = Field(default=None)


class ChaosConfigRequest(BaseModel):
    duckdb_delay_ms: Optional[int] = Field(default=None, ge=0, le=5000)
    force_ai_fallback: Optional[bool] = Field(default=None)
    inject_error_rate_pct: Optional[int] = Field(default=None, ge=0, le=100)


class ProbeRequest(BaseModel):
    include_ai: bool = Field(default=True)
    circuit: str = Field(default="mexico")
    year: int = Field(default=2026)


def _scan_lakehouse_inventory() -> Dict[str, Any]:
    """Scans data/lakehouse and data/fastf1_cache for live storage saturation metrics."""
    lakehouse_dir = os.getenv("LAKEHOUSE_DIR", "data/lakehouse")
    cache_dir = os.getenv("FASTF1_CACHE_DIR", "data/fastf1_cache")

    partitions: List[Dict[str, Any]] = []
    lakehouse_bytes = 0

    if os.path.exists(lakehouse_dir):
        for root, _, files in os.walk(lakehouse_dir):
            for fname in sorted(files):
                if fname.endswith(".parquet"):
                    fpath = os.path.join(root, fname)
                    size = os.path.getsize(fpath)
                    lakehouse_bytes += size
                    rel = os.path.relpath(fpath, lakehouse_dir)
                    parts = rel.split(os.sep)
                    year = parts[0] if len(parts) >= 4 else "unknown"
                    circuit = parts[1] if len(parts) >= 4 else "unknown"
                    session = parts[2] if len(parts) >= 4 else "unknown"
                    driver = fname.replace(".parquet", "")
                    partitions.append(
                        {
                            "path": rel,
                            "year": year,
                            "circuit": circuit,
                            "session": session,
                            "driver": driver,
                            "size_kb": round(size / 1024.0, 1),
                            "modified_at": datetime.datetime.utcfromtimestamp(
                                os.path.getmtime(fpath)
                            ).isoformat()
                            + "Z",
                        }
                    )

    cache_bytes = 0
    cache_files = 0
    if os.path.exists(cache_dir):
        for root, _, files in os.walk(cache_dir):
            for fname in files:
                fpath = os.path.join(root, fname)
                cache_bytes += os.path.getsize(fpath)
                cache_files += 1

    return {
        "lakehouse_dir": lakehouse_dir,
        "parquet_count": len(partitions),
        "lakehouse_mb": round(lakehouse_bytes / (1024.0 * 1024.0), 2),
        "cache_dir": cache_dir,
        "cache_files": cache_files,
        "cache_mb": round(cache_bytes / (1024.0 * 1024.0), 2),
        "partitions": partitions,
    }


async def _check_otel_collector_health() -> Dict[str, Any]:
    """Checks reachability of local OTel Collector Prometheus exporter and OTLP HTTP."""
    otlp_endpoint = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://otel-collector:4318")
    host = otlp_endpoint.replace("http://", "").replace("https://", "").split(":")[0]
    prom_url = f"http://{host}:8889/metrics"
    reachable = False
    exported_series = 0
    try:
        async with httpx.AsyncClient(timeout=1.2) as client:
            resp = await client.get(prom_url)
            if resp.status_code == 200:
                reachable = True
                exported_series = sum(
                    1
                    for line in resp.text.splitlines()
                    if line and not line.startswith("#")
                )
    except Exception:
        reachable = False

    return {
        "otlp_endpoint": otlp_endpoint,
        "prometheus_endpoint": prom_url,
        "collector_reachable": reachable,
        "exported_metric_series": exported_series,
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "new_relic_configured": bool(os.getenv("NEW_RELIC_LICENSE_KEY", "").strip()),
    }


@router.get(
    "/overview",
    status_code=status.HTTP_200_OK,
    summary="Live Golden Signals, SLO Error Budgets, AI/DuckDB Health, and Pipeline Telemetry",
)
async def get_ops_overview() -> Dict[str, Any]:
    """Returns real-time aggregated SRE observability signals across the full PitWall OS stack."""
    signals = telemetry_registry.get_golden_signals()
    storage = _scan_lakehouse_inventory()
    pipeline = await _check_otel_collector_health()
    rum = telemetry_registry.get_client_events(limit=20)

    try:
        live_rows = live_stream_service.conn.execute(
            "SELECT COUNT(*) FROM live_race_telemetry"
        ).fetchone()[0]
    except Exception:
        live_rows = 0

    return {
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
        "golden_signals": signals,
        "storage": {
            "parquet_count": storage["parquet_count"],
            "lakehouse_mb": storage["lakehouse_mb"],
            "cache_files": storage["cache_files"],
            "cache_mb": storage["cache_mb"],
        },
        "live_stream": {
            "active_sse_subscribers": len(live_stream_service.subscribers),
            "track_status": live_stream_service.track_status,
            "current_lap": live_stream_service.current_lap,
            "duckdb_live_rows": int(live_rows),
        },
        "pipeline": pipeline,
        "browser_rum": {
            "total_events": rum["total_events"],
            "client_api_p95_ms": rum["client_api_p95_ms"],
            "avg_webgl_fps": rum["avg_webgl_fps"],
            "client_errors": rum["client_errors"],
        },
        "chaos": chaos_state.snapshot(),
    }


@router.get(
    "/traces",
    status_code=status.HTTP_200_OK,
    summary="Live distributed OpenTelemetry spans from the in-process ring buffer",
)
async def get_ops_traces(
    limit: int = Query(default=50, ge=1, le=200),
    status_filter: str = Query(default="ALL", description="ALL | OK | ERROR"),
    service: str = Query(default="ALL"),
    min_duration_ms: float = Query(default=0.0, ge=0.0),
) -> Dict[str, Any]:
    spans = telemetry_registry.get_recent_traces(
        limit=limit,
        status_filter=status_filter,
        service_filter=service,
        min_duration_ms=min_duration_ms,
    )
    return {
        "count": len(spans),
        "traces": spans,
    }


@router.get(
    "/metrics",
    status_code=status.HTTP_200_OK,
    summary="Endpoint latency histograms (p50/p95/p99), AI breakdown, and Browser RUM metrics",
)
async def get_ops_metrics() -> Dict[str, Any]:
    return {
        "endpoints": telemetry_registry.get_endpoint_breakdown(),
        "golden_signals": telemetry_registry.get_golden_signals(),
        "browser_rum": telemetry_registry.get_client_events(limit=50),
    }


@router.get(
    "/lakehouse",
    status_code=status.HTTP_200_OK,
    summary="Live DuckDB Parquet lakehouse partition & FastF1 cache inventory",
)
async def get_ops_lakehouse() -> Dict[str, Any]:
    return _scan_lakehouse_inventory()


@router.post(
    "/client-events",
    status_code=status.HTTP_202_ACCEPTED,
    summary="Ingest Frontend Browser RUM & WebGL telemetry beacons",
)
async def ingest_client_event(event: ClientTelemetryEvent) -> Dict[str, Any]:
    with tracer.start_as_current_span(f"browser.{event.event_type}") as span:
        span.set_attribute("browser.route", event.route)
        span.set_attribute("browser.status", event.status)
        if event.duration_ms is not None:
            span.set_attribute("browser.duration_ms", event.duration_ms)
        if event.fps is not None:
            span.set_attribute("browser.webgl_fps", event.fps)
        if event.traceparent:
            span.set_attribute("browser.traceparent", event.traceparent)
        if event.status == "error":
            span.set_status(StatusCode.ERROR, event.detail or "Browser telemetry error")

    telemetry_registry.record_client_event(event.model_dump())
    return {"accepted": True}


@router.get(
    "/chaos",
    status_code=status.HTTP_200_OK,
    summary="Inspect active SRE chaos fault-injection flags",
)
async def get_chaos_state() -> Dict[str, Any]:
    return chaos_state.snapshot()


@router.post(
    "/chaos",
    status_code=status.HTTP_200_OK,
    summary="Configure controlled SRE chaos fault injection",
)
async def configure_chaos_state(req: ChaosConfigRequest) -> Dict[str, Any]:
    with tracer.start_as_current_span("sre.chaos_configure") as span:
        snapshot = chaos_state.update(
            duckdb_delay_ms=req.duckdb_delay_ms,
            force_ai_fallback=req.force_ai_fallback,
            inject_error_rate_pct=req.inject_error_rate_pct,
        )
        span.set_attribute("chaos.active", snapshot["active"])
        span.set_attribute("chaos.duckdb_delay_ms", snapshot["duckdb_delay_ms"])
        span.set_attribute("chaos.force_ai_fallback", snapshot["force_ai_fallback"])
        span.set_attribute("chaos.inject_error_rate_pct", snapshot["inject_error_rate_pct"])
        return snapshot


@router.post(
    "/probe",
    status_code=status.HTTP_200_OK,
    summary="Run an on-demand synthetic distributed trace probe across DuckDB, CarHealth, and AI Strategy",
)
async def run_synthetic_probe(req: ProbeRequest) -> Dict[str, Any]:
    """Triggers a real correlated trace waterfall across backend engines for live SRE validation."""
    t0 = time.perf_counter()
    with tracer.start_as_current_span("sre.synthetic_probe") as root_span:
        ctx = root_span.get_span_context()
        trace_id = format(ctx.trace_id, "032x") if ctx and ctx.trace_id else ""
        root_span.set_attribute("probe.circuit", req.circuit)
        root_span.set_attribute("probe.year", req.year)

        duck = DuckDBManager()
        points = duck.compare_driver_corners(
            year=req.year,
            circuit=req.circuit,
            session="R",
            driver_a="HAM",
            driver_b="VER",
        )

        health_svc = CarHealthService()
        health = health_svc.get_vehicle_health(driver="VER", stint_lap=18, compound="MEDIUM")

        ai_model = None
        ai_fallback = None
        if req.include_ai:
            ai_res = await ai_strategy_service.generate_strategy_counsel(
                AIStrategyRequest(
                    circuit_slug="monza" if req.circuit not in ("monza", "silverstone", "spa") else req.circuit,
                    driver_code="VER",
                    driver_name="Max Verstappen",
                    team_name="Oracle Red Bull Racing",
                    current_lap=18,
                    total_laps=53,
                    current_compound="MEDIUM",
                    tire_age=18,
                    gap_ahead=1.8,
                    gap_behind=4.2,
                    target_driver="NOR",
                    safety_car_status="GREEN",
                )
            )
            ai_model = ai_res.ai_model_used
            ai_fallback = not ai_res.is_live_ai_generated

        total_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        return {
            "status": "completed",
            "trace_id": trace_id,
            "duration_ms": total_ms,
            "duckdb_points": len(points),
            "vehicle_status": health.get("overall_vehicle_status"),
            "ai_model_used": ai_model,
            "ai_used_fallback": ai_fallback,
        }
