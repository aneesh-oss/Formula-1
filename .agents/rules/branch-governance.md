---
name: branch-governance
description: Multi-branch isolation rules, file-ownership boundaries, and autonomous backlog queues for frontend, backend, AI, and SRE/DevOps tracks
trigger: always_active
version: 1.0.0
---

# Rule: Multi-Branch Domain Isolation & Autonomous Track Charter

PitWall OS maintains four isolated engineering branches derived from `night-shift-autonomous` so Frontend, Backend, AI, and SRE/DevOps work can evolve independently without merge conflicts.

---

## 1. Branch Topology & Strict Scope Ownership

| Branch | Owning Team Roles | Allowed File Scopes | Autonomous Priority Backlog |
| :--- | :--- | :--- | :--- |
| `feat/frontend` | `agent-ui-designer`, `frontend-ui-ux`, `agent-creative-director`, `agent-livery-artist` | `frontend/**`, `DESIGN.md` | • 2026 Season Finale Archive UI (`/championship`)<br>• Editorial Journalism Hub UI (`/articles`)<br>• Browser WebGL FPS RUM beacons & multi-GP radar selector |
| `feat/backend` | `senior-backend-engineer`, `f1-data-engineer`, `f1-race-engineer` | `backend/app/api/**` (except `ops_router.py`), `backend/app/db/**`, `backend/app/services/**` (except `ai_strategy_service.py`) | • 2025 & final 2026 Championship standings & race calendar<br>• De-stub `/api/v1/session/sync` for Parquet Lakehouse<br>• `/api/v1/articles` backend router |
| `feat/ai` | `ai-race-engineer`, `agent-f1-journalist`, `agent-builder` | `backend/app/services/ai_*.py`, `backend/app/api/strategy_router.py`, `docs/articles/**` | • Gemini multi-model fallback tuning & weather crossover AI<br>• AI Race Debrief generator (`agent-f1-journalist`)<br>• GenAI token/prompt quality evals |
| `feat/sre-devops` | `agent-devops-sre`, `sre-observability`, `platform-devops-engineer`, `agent-chaos-adversary` | `otel/**`, `docker-compose.yml`, `.github/workflows/**`, `scripts/**`, `backend/app/telemetry.py`, `backend/app/api/ops_router.py`, `frontend/src/app/ops/**` | • Prometheus + Jaeger local UI integration<br>• Automated SLO burn-rate tests & chaos load suite<br>• Container multi-arch & CI pipeline hardening |

---

## 2. Autonomous Execution Protocol

1. **Cross-Branch Isolation**: Agents assigned to a domain branch MUST only modify files within that branch's scope unless coordinating an explicit API schema bump.
2. **Pre-Commit Verification Gate**: Before committing on any branch, run:
   - `python3 scripts/validate-syntax.py`
   - `python3 scripts/test-pitwall-suite.py`
   - `python3 scripts/chaos-adversary-test.py`
3. **Never Push Broken CI**: `.github/workflows/ci.yml` executes automatically on every push and PR across all four feature branches.
4. **Zero Secrets In Git**: Never stage `.env` or API credentials. Use `.env.example` only for schema updates.
