---
name: sre-observability
description: Site Reliability Engineering, distributed tracing, metric alerts, GenAI observability, SLO burn-rate analysis, and chaos verification
trigger: manual_or_agentic
version: 2.0.0
---

# SRE & Observability Engineer Skill: Monitoring, Tracing & Chaos Verification (v2.0)

This skill governs end-to-end observability, reliability engineering, OpenTelemetry instrumentation, SLO compliance, LLM/GenAI telemetry, and fault-injection testing across PitWall OS.

---

## 1. Golden Signals, SLOs & Error Budgets

Every backend service and analytical pipeline is measured continuously against these non-negotiable invariants:

1. **Latency**:
   - **API Server (`FastAPIInstrumentor`)**: Measure real rolling `p50`, `p95`, and `p99` response times per route.
   - **Analytical Parquet SLO**: DuckDB Parquet queries must achieve `< 10 ms` under nominal warm cache conditions.
   - **Alert Threshold**: `p95 > 50 ms` triggers an `SLO_BREACH` alert in `/api/v1/ops/overview` and `/ops`.
2. **Traffic & Throughput**:
   - Track HTTP request count per route, live SSE active subscriber count (`live_stream_service.subscribers`), and Browser RUM page/API beacons.
3. **Errors & Error Budget**:
   - **Availability SLO**: `99.9%` (0.1% monthly error budget). Track remaining budget and live error rate.
   - **Strict Error Recording**: Every failed operation MUST execute BOTH `span.record_exception(exc)` AND `span.set_status(StatusCode.ERROR, message)`—never use boolean `error=True` attributes alone.
4. **Saturation**:
   - Monitor DuckDB lakehouse partition counts & disk bytes (`data/lakehouse`), FastF1 HTTP cache SQLite size (`data/fastf1_cache`), in-memory span ring-buffer utilization, and SSE queue depths.

---

## 2. GenAI / LLM Strategy Observability (`gen_ai.*`)

All Gemini AI consultations in [`ai_strategy_service.py`](../../backend/app/services/ai_strategy_service.py) must emit structured OTel spans and counters:
- `gen_ai.system`: `"google_gemini"` or `"pitwall_deterministic"`
- `gen_ai.request.model`: active Gemini model (e.g., `gemini-flash-latest`) or fallback engine
- `gen_ai.usage.input_tokens` & `gen_ai.usage.output_tokens`: parsed from `usageMetadata` when available
- `gen_ai.response.is_fallback`: `true | false` (monitor fallback ratio to detect key expiration or upstream rate limits immediately)
- `gen_ai.client.operation.duration`: Histogram in milliseconds

---

## 3. End-to-End Trace Context Propagation & Browser RUM

- Client requests from [`frontend/src/lib/api.ts`](../../frontend/src/lib/api.ts) attach a W3C `traceparent` header (`00-<trace_id>-<span_id>-01`) via [`frontend/src/lib/observability.ts`](../../frontend/src/lib/observability.ts).
- Client-side latency, HTTP failures, and WebGL performance events are reported to `POST /api/v1/ops/client-events`.
- **Zero Static Mocks in `/ops`**: [`frontend/src/app/ops/page.tsx`](../../frontend/src/app/ops/page.tsx) MUST strictly fetch live telemetry from `/api/v1/ops/*`; static/hardcoded trace tables or KPI strings are forbidden.

---

## 4. OpenTelemetry Span Lifecycle & Live Ring Buffer

- `ObservabilitySpanProcessor` in [`backend/app/telemetry.py`](../../backend/app/telemetry.py) attaches directly to `TracerProvider` so every real span is captured into an in-memory ring buffer (`500` spans) and surfaced via `/api/v1/ops/traces` and `/metrics` (Prometheus text exposition), independent of external vendor keys.
- Collector pipeline in [`otel/otel-collector-config.yaml`](../../otel/otel-collector-config.yaml) must expose local Prometheus metrics on `:8889` and never silently drop telemetry batches due to unconfigured external keys.

```python
from opentelemetry.trace import StatusCode
from app.telemetry import get_tracer

tracer = get_tracer("pitwall.sre")

with tracer.start_as_current_span("operation.name") as span:
    span.set_attribute("f1.driver", driver)
    try:
        ...
    except Exception as exc:
        span.record_exception(exc)
        span.set_status(StatusCode.ERROR, str(exc))
        raise
```

---

## 5. Chaos Engineering & Synthetic Probing

- Use `/api/v1/ops/chaos` to inject controlled latency spikes (`duckdb_delay_ms`), deterministic AI fallback (`force_ai_fallback`), or HTTP error rates (`inject_error_rate_pct`) during reliability verification—and always reset chaos state (`POST /api/v1/ops/chaos` with zeros/false) after verification.
- Use `POST /api/v1/ops/probe` to generate deterministic multi-span traced workloads across DuckDB, CarHealth, and AI Strategy on demand.
