"""OpenTelemetry instrumentation, live trace ring buffer, Golden Signals registry, and SRE Chaos Engine."""

import collections
import datetime
import logging
import math
import os
import threading
import time
from typing import Any, Deque, Dict, Iterable, List, Optional, Tuple

from opentelemetry import metrics, trace
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.metrics import CallbackOptions, Observation
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import ReadableSpan, SpanProcessor, TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

logger = logging.getLogger("pitwall.telemetry")

# In-memory store for observable metric callbacks
# Key: (driver, tire_corner, compound) -> Value: float
_tire_pressures_store: Dict[Tuple[str, str, str], float] = {}
_tire_wear_store: Dict[Tuple[str, str, str], float] = {}

_telemetry_initialized = False
_start_timestamp = time.time()


def _percentile(values: List[float], pct: float) -> float:
    """Computes nearest-rank percentile on a list of numbers."""
    if not values:
        return 0.0
    sorted_vals = sorted(values)
    idx = min(len(sorted_vals) - 1, max(0, math.ceil((pct / 100.0) * len(sorted_vals)) - 1))
    return round(float(sorted_vals[idx]), 2)


class ChaosState:
    """Controlled SRE Chaos Engineering / Fault-Injection state."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self.duckdb_delay_ms: int = 0
        self.force_ai_fallback: bool = False
        self.inject_error_rate_pct: int = 0
        self.updated_at: Optional[str] = None

    def update(
        self,
        duckdb_delay_ms: Optional[int] = None,
        force_ai_fallback: Optional[bool] = None,
        inject_error_rate_pct: Optional[int] = None,
    ) -> Dict[str, Any]:
        with self._lock:
            if duckdb_delay_ms is not None:
                self.duckdb_delay_ms = max(0, min(5000, int(duckdb_delay_ms)))
            if force_ai_fallback is not None:
                self.force_ai_fallback = bool(force_ai_fallback)
            if inject_error_rate_pct is not None:
                self.inject_error_rate_pct = max(0, min(100, int(inject_error_rate_pct)))
            self.updated_at = datetime.datetime.utcnow().isoformat() + "Z"
            return self.snapshot()

    def snapshot(self) -> Dict[str, Any]:
        is_active = (
            self.duckdb_delay_ms > 0
            or self.force_ai_fallback
            or self.inject_error_rate_pct > 0
        )
        return {
            "active": is_active,
            "duckdb_delay_ms": self.duckdb_delay_ms,
            "force_ai_fallback": self.force_ai_fallback,
            "inject_error_rate_pct": self.inject_error_rate_pct,
            "updated_at": self.updated_at,
        }


class ObservabilityTelemetryRegistry:
    """Thread-safe in-process observability store backing /api/v1/ops/* and /metrics."""

    def __init__(self, max_spans: int = 500, max_client_events: int = 200) -> None:
        self._lock = threading.Lock()
        self.spans: Deque[Dict[str, Any]] = collections.deque(maxlen=max_spans)
        self.client_events: Deque[Dict[str, Any]] = collections.deque(maxlen=max_client_events)

        # Rolling endpoint and subsystem metrics
        self.route_stats: Dict[str, Dict[str, Any]] = {}
        self.duckdb_durations: Deque[float] = collections.deque(maxlen=500)
        self.duckdb_errors: int = 0
        self.duckdb_queries_total: int = 0

        self.ai_calls_total: int = 0
        self.ai_live_success: int = 0
        self.ai_fallback_count: int = 0
        self.ai_error_count: int = 0
        self.ai_input_tokens: int = 0
        self.ai_output_tokens: int = 0
        self.ai_latencies: Deque[float] = collections.deque(maxlen=200)
        self.ai_models_used: Dict[str, int] = collections.Counter()

        self.http_requests_total: int = 0
        self.http_errors_total: int = 0
        self.http_latencies: Deque[float] = collections.deque(maxlen=500)

        # Optional OTel metric instruments bound during setup_telemetry
        self._lap_hist = None
        self._duckdb_hist = None
        self._ai_hist = None
        self._ai_counter = None
        self._http_counter = None

    def bind_instruments(self, meter) -> None:
        self._lap_hist = meter.create_histogram(
            name="f1.lap.time_seconds",
            description="Recorded Formula 1 lap duration in seconds",
            unit="s",
        )
        self._duckdb_hist = meter.create_histogram(
            name="duckdb.query.duration_ms",
            description="In-process DuckDB Parquet scan latency",
            unit="ms",
        )
        self._ai_hist = meter.create_histogram(
            name="gen_ai.client.operation.duration",
            description="Chief Race Strategist LLM latency",
            unit="ms",
        )
        self._ai_counter = meter.create_counter(
            name="gen_ai.strategy.requests_total",
            description="Total AI strategy consultations grouped by model and fallback status",
            unit="1",
        )
        self._http_counter = meter.create_counter(
            name="pitwall.http.requests_total",
            description="Tracked HTTP API requests by route and status",
            unit="1",
        )

    def record_span(self, span_dict: Dict[str, Any]) -> None:
        name = span_dict["name"]
        duration_ms = span_dict["duration_ms"]
        is_error = span_dict["status"] == "ERROR"
        attrs = span_dict.get("attributes", {})

        # Skip noisy internal /api/v1/ops polling traces so SRE doesn't only watch itself
        http_path = str(attrs.get("http.target") or attrs.get("http.route") or "")
        code_fn = str(attrs.get("code.function.name") or "")
        is_ops_poll = (
            (http_path.startswith("/api/v1/ops") and not http_path.startswith("/api/v1/ops/probe"))
            or (code_fn.startswith("app.api.ops_router.") and code_fn != "app.api.ops_router.run_synthetic_probe")
        )

        with self._lock:
            if not is_ops_poll:
                self.spans.appendleft(span_dict)

            # Classify HTTP server spans
            http_route = attrs.get("http.route") or attrs.get("http.target")
            if span_dict.get("kind") == "SERVER" and http_route and not is_ops_poll:
                route_key = str(http_route).split("?")[0]
                status_code = int(attrs.get("http.status_code", 200) or 200)
                is_http_err = is_error or status_code >= 500
                self.http_requests_total += 1
                if is_http_err:
                    self.http_errors_total += 1
                self.http_latencies.append(duration_ms)

                entry = self.route_stats.setdefault(
                    route_key,
                    {"count": 0, "errors": 0, "latencies": collections.deque(maxlen=200), "last_status": 200},
                )
                entry["count"] += 1
                if is_http_err:
                    entry["errors"] += 1
                entry["latencies"].append(duration_ms)
                entry["last_status"] = status_code

                if self._http_counter is not None:
                    self._http_counter.add(
                        1,
                        {
                            "route": route_key,
                            "method": str(attrs.get("http.method", "GET")),
                            "status_code": str(status_code),
                        },
                    )

    def record_duckdb_metric(self, operation: str, duration_ms: float, is_error: bool = False, cache_hit: bool = True) -> None:
        with self._lock:
            self.duckdb_queries_total += 1
            if is_error:
                self.duckdb_errors += 1
            self.duckdb_durations.append(duration_ms)
        if self._duckdb_hist is not None:
            self._duckdb_hist.record(duration_ms, {"operation": operation, "cache_hit": str(cache_hit).lower()})

    def record_ai_metric(
        self,
        model: str,
        duration_ms: float,
        is_fallback: bool,
        is_error: bool = False,
        input_tokens: int = 0,
        output_tokens: int = 0,
    ) -> None:
        mode = "fallback" if is_fallback else "live_ai"
        with self._lock:
            self.ai_calls_total += 1
            if is_fallback:
                self.ai_fallback_count += 1
            else:
                self.ai_live_success += 1
            if is_error:
                self.ai_error_count += 1
            self.ai_input_tokens += max(0, int(input_tokens))
            self.ai_output_tokens += max(0, int(output_tokens))
            self.ai_latencies.append(duration_ms)
            self.ai_models_used[model] += 1
        if self._ai_hist is not None:
            self._ai_hist.record(duration_ms, {"model": model, "mode": mode})
        if self._ai_counter is not None:
            self._ai_counter.add(1, {"model": model, "mode": mode, "status": "error" if is_error else "ok"})

    def record_lap_time(self, driver: str, circuit: str, compound: str, lap_time_seconds: float) -> None:
        if self._lap_hist is not None and lap_time_seconds > 0:
            self._lap_hist.record(
                float(lap_time_seconds),
                {"driver": driver.upper(), "circuit": circuit.lower(), "compound": compound.upper()},
            )

    def record_client_event(self, event: Dict[str, Any]) -> None:
        with self._lock:
            self.client_events.appendleft(
                {
                    **event,
                    "received_at": datetime.datetime.utcnow().isoformat() + "Z",
                }
            )

    def get_recent_traces(
        self,
        limit: int = 50,
        status_filter: str = "ALL",
        service_filter: str = "ALL",
        min_duration_ms: float = 0.0,
    ) -> List[Dict[str, Any]]:
        with self._lock:
            items = list(self.spans)

        filtered = []
        for s in items:
            if status_filter != "ALL" and s["status"] != status_filter.upper():
                continue
            if service_filter != "ALL" and s["service"] != service_filter:
                continue
            if s["duration_ms"] < min_duration_ms:
                continue
            filtered.append(s)
            if len(filtered) >= limit:
                break
        return filtered

    def get_endpoint_breakdown(self) -> List[Dict[str, Any]]:
        with self._lock:
            rows = []
            for route, stats in self.route_stats.items():
                lats = list(stats["latencies"])
                err_rate = round((stats["errors"] / stats["count"]) * 100.0, 2) if stats["count"] else 0.0
                rows.append(
                    {
                        "route": route,
                        "requests": stats["count"],
                        "errors": stats["errors"],
                        "error_rate_pct": err_rate,
                        "p50_ms": _percentile(lats, 50),
                        "p95_ms": _percentile(lats, 95),
                        "p99_ms": _percentile(lats, 99),
                        "last_status": stats["last_status"],
                    }
                )
        return sorted(rows, key=lambda r: r["requests"], reverse=True)

    def get_client_events(self, limit: int = 50) -> Dict[str, Any]:
        with self._lock:
            events = list(self.client_events)[:limit]
        api_lats = [float(e["duration_ms"]) for e in events if e.get("event_type") == "api_fetch" and e.get("duration_ms") is not None]
        fps_vals = [float(e["fps"]) for e in events if e.get("event_type") == "webgl_fps" and e.get("fps") is not None]
        err_count = sum(1 for e in events if e.get("status") == "error" or e.get("event_type") == "js_error")
        return {
            "total_events": len(self.client_events),
            "client_api_p95_ms": _percentile(api_lats, 95),
            "avg_webgl_fps": round(sum(fps_vals) / len(fps_vals), 1) if fps_vals else None,
            "client_errors": err_count,
            "events": events,
        }

    def get_golden_signals(self) -> Dict[str, Any]:
        with self._lock:
            http_lats = list(self.http_latencies)
            duck_lats = list(self.duckdb_durations)
            ai_lats = list(self.ai_latencies)
            span_count = len(self.spans)
            span_errors = sum(1 for s in self.spans if s["status"] == "ERROR")
            req_total = self.http_requests_total
            err_total = self.http_errors_total
            duck_total = self.duckdb_queries_total
            duck_err = self.duckdb_errors
            ai_total = self.ai_calls_total
            ai_live = self.ai_live_success
            ai_fb = self.ai_fallback_count
            ai_err = self.ai_error_count
            in_tok = self.ai_input_tokens
            out_tok = self.ai_output_tokens
            models = dict(self.ai_models_used)

        api_p50 = _percentile(http_lats, 50)
        api_p95 = _percentile(http_lats, 95)
        api_p99 = _percentile(http_lats, 99)
        duck_p95 = _percentile(duck_lats, 95)
        duck_avg = round(sum(duck_lats) / len(duck_lats), 2) if duck_lats else 0.0
        ai_p95 = _percentile(ai_lats, 95)

        error_rate_pct = round((err_total / req_total) * 100.0, 3) if req_total > 0 else 0.0
        # 99.9% SLO -> allowed error ratio is 0.1%
        slo_target_error_pct = 0.1
        if error_rate_pct == 0.0:
            error_budget_remaining_pct = 100.0
        else:
            consumed = min(100.0, (error_rate_pct / slo_target_error_pct) * 100.0)
            error_budget_remaining_pct = round(max(0.0, 100.0 - consumed), 1)

        alerts: List[Dict[str, str]] = []
        if api_p95 > 50.0:
            alerts.append(
                {
                    "severity": "CRITICAL",
                    "code": "API_P95_SLO_BREACH",
                    "message": f"API P95 latency is {api_p95}ms (threshold >50ms).",
                }
            )
        if duck_p95 > 10.0:
            alerts.append(
                {
                    "severity": "WARNING",
                    "code": "DUCKDB_SCAN_SLO_BREACH",
                    "message": f"DuckDB analytical P95 is {duck_p95}ms (target <10ms).",
                }
            )
        if ai_total > 0 and (ai_fb / ai_total) > 0.5:
            alerts.append(
                {
                    "severity": "WARNING",
                    "code": "GENAI_HIGH_FALLBACK_RATE",
                    "message": f"AI Strategist fallback rate is {round((ai_fb / ai_total) * 100, 1)}% ({ai_fb}/{ai_total}).",
                }
            )
        if error_rate_pct > 1.0:
            alerts.append(
                {
                    "severity": "CRITICAL",
                    "code": "ERROR_BUDGET_BURN",
                    "message": f"HTTP 5xx/error rate reached {error_rate_pct}% (SLO budget burning).",
                }
            )

        return {
            "uptime_seconds": round(time.time() - _start_timestamp, 1),
            "http": {
                "requests_total": req_total,
                "errors_total": err_total,
                "error_rate_pct": error_rate_pct,
                "p50_ms": api_p50,
                "p95_ms": api_p95,
                "p99_ms": api_p99,
            },
            "slo": {
                "availability_target_pct": 99.9,
                "error_budget_remaining_pct": error_budget_remaining_pct,
                "duckdb_target_ms": 10.0,
                "duckdb_slo_healthy": duck_p95 <= 10.0,
                "api_p95_target_ms": 50.0,
                "api_slo_healthy": api_p95 <= 50.0,
            },
            "duckdb": {
                "queries_total": duck_total,
                "errors_total": duck_err,
                "avg_ms": duck_avg,
                "p95_ms": duck_p95,
            },
            "ai_strategy": {
                "calls_total": ai_total,
                "live_ai_success": ai_live,
                "fallback_count": ai_fb,
                "error_count": ai_err,
                "fallback_rate_pct": round((ai_fb / ai_total) * 100.0, 1) if ai_total > 0 else 0.0,
                "p95_ms": ai_p95,
                "input_tokens": in_tok,
                "output_tokens": out_tok,
                "models_used": models,
            },
            "spans": {
                "buffer_count": span_count,
                "buffer_capacity": self.spans.maxlen,
                "buffer_errors": span_errors,
            },
            "alerts": alerts,
        }

    def render_prometheus_metrics(self) -> str:
        """Exposes Golden Signals, Tire Physics, DuckDB, and GenAI metrics in Prometheus text format."""
        gs = self.get_golden_signals()
        lines = [
            "# HELP pitwall_http_requests_total Total tracked API requests",
            "# TYPE pitwall_http_requests_total counter",
            f'pitwall_http_requests_total {gs["http"]["requests_total"]}',
            "# HELP pitwall_http_errors_total Total failed API requests",
            "# TYPE pitwall_http_errors_total counter",
            f'pitwall_http_errors_total {gs["http"]["errors_total"]}',
            "# HELP pitwall_http_latency_p95_ms Rolling API P95 latency in milliseconds",
            "# TYPE pitwall_http_latency_p95_ms gauge",
            f'pitwall_http_latency_p95_ms {gs["http"]["p95_ms"]}',
            "# HELP pitwall_duckdb_queries_total Total DuckDB Parquet scans",
            "# TYPE pitwall_duckdb_queries_total counter",
            f'pitwall_duckdb_queries_total {gs["duckdb"]["queries_total"]}',
            "# HELP pitwall_duckdb_latency_p95_ms Rolling DuckDB query P95 latency in milliseconds",
            "# TYPE pitwall_duckdb_latency_p95_ms gauge",
            f'pitwall_duckdb_latency_p95_ms {gs["duckdb"]["p95_ms"]}',
            "# HELP pitwall_genai_requests_total Total AI strategy consultations",
            "# TYPE pitwall_genai_requests_total counter",
            f'pitwall_genai_requests_total{{mode="live_ai"}} {gs["ai_strategy"]["live_ai_success"]}',
            f'pitwall_genai_requests_total{{mode="fallback"}} {gs["ai_strategy"]["fallback_count"]}',
            "# HELP pitwall_slo_error_budget_remaining_pct Remaining monthly error budget percentage",
            "# TYPE pitwall_slo_error_budget_remaining_pct gauge",
            f'pitwall_slo_error_budget_remaining_pct {gs["slo"]["error_budget_remaining_pct"]}',
        ]
        for (driver, corner, compound), pressure in list(_tire_pressures_store.items()):
            lines.append(
                f'pitwall_tire_pressure_psi{{driver="{driver}",corner="{corner}",compound="{compound}"}} {pressure}'
            )
        for (driver, corner, compound), wear in list(_tire_wear_store.items()):
            lines.append(
                f'pitwall_tire_wear_pct{{driver="{driver}",corner="{corner}",compound="{compound}"}} {wear}'
            )
        return "\n".join(lines) + "\n"


telemetry_registry = ObservabilityTelemetryRegistry()
chaos_state = ChaosState()


class ObservabilitySpanProcessor(SpanProcessor):
    """OTel SpanProcessor feeding every completed span into telemetry_registry."""

    def on_start(self, span, parent_context=None) -> None:
        return None

    def on_end(self, span: ReadableSpan) -> None:
        try:
            ctx = span.get_span_context()
            trace_id = format(ctx.trace_id, "032x") if ctx and ctx.trace_id else "0" * 32
            span_id = format(ctx.span_id, "016x") if ctx and ctx.span_id else "0" * 16
            parent_id = (
                format(span.parent.span_id, "016x")
                if span.parent and span.parent.span_id
                else None
            )

            duration_ms = 0.0
            if span.start_time is not None and span.end_time is not None:
                duration_ms = round((span.end_time - span.start_time) / 1_000_000.0, 2)

            start_iso = (
                datetime.datetime.utcfromtimestamp(span.start_time / 1_000_000_000.0).isoformat() + "Z"
                if span.start_time
                else datetime.datetime.utcnow().isoformat() + "Z"
            )

            attrs = {}
            if span.attributes:
                for k, v in span.attributes.items():
                    if isinstance(v, (str, int, float, bool)):
                        attrs[str(k)] = v
                    else:
                        attrs[str(k)] = str(v)

            scope_name = (
                span.instrumentation_scope.name
                if getattr(span, "instrumentation_scope", None)
                else "pitwall.engine"
            )

            status_name = span.status.status_code.name if span.status else "UNSET"
            if status_name == "UNSET" and not attrs.get("error"):
                status_name = "OK"
            elif attrs.get("error") is True:
                status_name = "ERROR"

            telemetry_registry.record_span(
                {
                    "trace_id": trace_id,
                    "span_id": span_id,
                    "parent_span_id": parent_id,
                    "name": span.name,
                    "service": scope_name,
                    "kind": span.kind.name if span.kind else "INTERNAL",
                    "start_time": start_iso,
                    "duration_ms": duration_ms,
                    "status": status_name,
                    "status_description": span.status.description if span.status else None,
                    "attributes": attrs,
                }
            )
        except Exception as exc:
            logger.debug("Failed to index span into observability registry: %s", exc)

    def shutdown(self) -> None:
        return None

    def force_flush(self, timeout_millis: int = 30000) -> bool:
        return True


def _observe_tire_pressures(options: CallbackOptions) -> Iterable[Observation]:
    """Callback for f1.tire.pressure_psi observable gauge."""
    observations = []
    for (driver, corner, compound), pressure in _tire_pressures_store.items():
        observations.append(
            Observation(
                value=float(pressure),
                attributes={
                    "driver": driver,
                    "tire_corner": corner,
                    "compound": compound,
                },
            )
        )
    return observations


def _observe_tire_wear(options: CallbackOptions) -> Iterable[Observation]:
    """Callback for f1.tire.wear_pct observable gauge."""
    observations = []
    for (driver, corner, compound), wear in _tire_wear_store.items():
        observations.append(
            Observation(
                value=float(wear),
                attributes={
                    "driver": driver,
                    "tire_corner": corner,
                    "compound": compound,
                },
            )
        )
    return observations


def record_tire_metrics(
    driver: str,
    corner: str,
    compound: str,
    pressure_psi: float,
    wear_pct: float,
) -> None:
    """Updates in-memory gauge state for OpenTelemetry collection."""
    key = (driver.upper(), corner.upper(), compound.upper())
    _tire_pressures_store[key] = pressure_psi
    _tire_wear_store[key] = wear_pct


def setup_telemetry(app) -> None:
    """Configures TracerProvider, MeterProvider, in-memory SpanProcessor, and instruments FastAPI."""
    global _telemetry_initialized
    if _telemetry_initialized:
        return
    _telemetry_initialized = True

    otlp_endpoint = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://otel-collector:4318")
    traces_endpoint = f"{otlp_endpoint.rstrip('/')}/v1/traces"
    metrics_endpoint = f"{otlp_endpoint.rstrip('/')}/v1/metrics"

    resource = Resource.create(
        {
            "service.name": "pitwall-backend",
            "service.namespace": "pitwall-os",
            "service.version": "0.1.0",
            "deployment.environment": os.getenv("ENVIRONMENT", "development"),
        }
    )

    # 1. Tracing Setup (Live In-Memory Ring Buffer + OTLP Collector Export)
    tracer_provider = TracerProvider(resource=resource)
    tracer_provider.add_span_processor(ObservabilitySpanProcessor())
    span_exporter = OTLPSpanExporter(
        endpoint=traces_endpoint,
        timeout=5,
    )
    tracer_provider.add_span_processor(BatchSpanProcessor(span_exporter))
    trace.set_tracer_provider(tracer_provider)

    # 2. Metrics Setup
    metric_exporter = OTLPMetricExporter(
        endpoint=metrics_endpoint,
        timeout=5,
    )
    metric_reader = PeriodicExportingMetricReader(
        metric_exporter,
        export_interval_millis=5000,
    )
    meter_provider = MeterProvider(resource=resource, metric_readers=[metric_reader])
    metrics.set_meter_provider(meter_provider)

    # 3. Register Custom Formula 1 Observable Gauges & Golden Signal Instruments
    meter = metrics.get_meter("pitwall.f1.metrics", version="0.1.0")
    meter.create_observable_gauge(
        name="f1.tire.pressure_psi",
        description="Dynamic tire internal pressure in PSI modeled per corner",
        unit="psi",
        callbacks=[_observe_tire_pressures],
    )
    meter.create_observable_gauge(
        name="f1.tire.wear_pct",
        description="Modeled tire degradation and wear percentage",
        unit="%",
        callbacks=[_observe_tire_wear],
    )
    telemetry_registry.bind_instruments(meter)

    # 4. Instrument FastAPI App
    FastAPIInstrumentor.instrument_app(
        app,
        tracer_provider=tracer_provider,
        meter_provider=meter_provider,
        excluded_urls="health,metrics",
    )

    logger.info("OpenTelemetry + Live Observability Ring Buffer initialized targeting %s", otlp_endpoint)


def get_tracer(name: str = "pitwall.engine"):
    """Convenience getter for the active tracer."""
    return trace.get_tracer(name)
