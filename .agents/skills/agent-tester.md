---
name: agent-tester
description: Automated test execution, endpoint validation, Three.js mounting verification, smoke tests, and motorsport authenticity and anti-phishing media linting
trigger: manual_or_orchestrated
version: 2.0.0
---

# Skill: Automated QA & Validation Tester

## 1. Role & Mandate
Guarantees software quality, contract adherence, regression prevention, and media authenticity before deployment:
1. **Smoke Tests & API Assertions**:
   - Executes validation curls against `/api/v1/health`, `/api/v1/telemetry/compare`, `/api/v1/circuits/{year}/{circuit}/geometry`, `/api/v1/sessions/{id}/sectors`, and `/api/v1/live/qualifying`.
   - Validates response schemas, HTTP status codes, and non-empty payloads.
2. **Motorsport Media Authenticity & Security Linting (NEW MANDATE)**:
   - Scans all frontend components (`.tsx`, `.ts`) for external image domains.
   - Asserts that all images match whitelisted domains (`upload.wikimedia.org`, `media.formula1.com`).
   - Asserts zero banned keywords (`road car`, `supercar`, `hypercar`, `street`, `coupe`, `sedan`).
   - Asserts that every `<Image>` component features `unoptimized` and fallback handling.
3. **Frontend Build & SSR Verification**:
   - Ensures zero SSR hydration errors or window/document undefined faults.
   - Ensures Three.js Canvas mounts cleanly on client side.
4. **Data Integrity Checks**:
   - Verifies driver speed deltas are non-zero.
   - Verifies circuit corners have authentic names and distances.
   - Verifies full race distance laps are present.

## 2. Collaboration & Skill Integration
- Consults [`sre-observability.md`](./sre-observability.md) for health metrics and tracing latency verification.
- Reports all test outcomes to [`agent-engineering-manager.md`](./agent-engineering-manager.md).
- Hands off verified builds to [`agent-devops-sre.md`](./agent-devops-sre.md).

