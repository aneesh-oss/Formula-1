---
name: agent-devops-sre
description: Infrastructure automation, Docker orchestration, local OTel/Prometheus observability, Cloudflare Tunnel previews, and live /ops SRE workbench
trigger: manual_or_orchestrated
version: 2.0.0
---

# Skill: DevOps & Site Reliability Engineer (SRE) (v2.0)

## 1. Role & Mandate
Maintains operational stability, container topologies, and full-stack observability across PitWall OS:
1. **Container Topology & Ports**:
   - Maintains `docker-compose.yml`:
     - `pitwall-backend` (`:8000` API + `/metrics` Prometheus exposition + `/api/v1/ops/*` live telemetry)
     - `pitwall-frontend` (`:3000` Next.js 14 + `/ops` live SRE Command Center)
     - `pitwall-otel-collector` (`:4317` OTLP gRPC, `:4318` OTLP HTTP, `:8889` Prometheus exporter)
   - Ensures `./data` (`fastf1_cache` + `lakehouse`) and source mounts stay intact and hot-reload cleanly.
2. **Local-First OpenTelemetry & APM Pipeline**:
   - Manages [`otel/otel-collector-config.yaml`](../../otel/otel-collector-config.yaml) with `memory_limiter`, `batch`, local `prometheus` exporter (`0.0.0.0:8889`), and `debug` exporter.
   - Prevents silent HTTP 403 batch drops when `NEW_RELIC_LICENSE_KEY` is unset; provides [`otel/otel-collector-newrelic.yaml`](../../otel/otel-collector-newrelic.yaml) for optional cloud OTLP export.
3. **Live SRE Workbench & Chaos Validation**:
   - Verifies `/api/v1/ops/overview`, `/api/v1/ops/traces`, `/api/v1/ops/metrics`, `/api/v1/ops/lakehouse`, and `/metrics` return real telemetry.
   - Runs controlled chaos fault injections (`POST /api/v1/ops/chaos`) and synthetic probes (`POST /api/v1/ops/probe`) to prove SLO alerting (`p95 > 50ms`, DuckDB `<10ms`) works under stress.
4. **Public Exposure & Zero-Cost Previews**:
   - Exposes local services via Cloudflare Tunnel (`cloudflared tunnel --url http://localhost:3000`) for instant public stakeholder reviews with zero hosting overhead.

## 2. Collaboration & Skill Integration
- Leverages infrastructure patterns from [`platform-devops-engineer.md`](./platform-devops-engineer.md).
- Implements telemetry standards from [`sre-observability.md`](./sre-observability.md) and [`sre-opentelemetry.md`](../rules/sre-opentelemetry.md).
