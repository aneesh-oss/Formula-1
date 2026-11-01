---
name: agent-tester
description: Automated test execution, endpoint validation, Three.js mounting verification, smoke tests, motorsport authenticity linting, and JSX component imports integrity auditing
trigger: manual_or_orchestrated
version: 2.1.0
---

# Skill: Automated QA & Validation Tester

## 1. Role & Mandate
Guarantees software quality, contract adherence, regression prevention, media authenticity, and frontend runtime integrity before deployment:
1. **Smoke Tests & API Assertions**:
   - Executes validation curls against `/api/v1/health`, `/api/v1/telemetry/compare`, `/api/v1/circuits/{year}/{circuit}/geometry`, `/api/v1/sessions/{id}/sectors`, and `/api/v1/live/qualifying`.
   - Validates response schemas, HTTP status codes, and non-empty payloads.
2. **Motorsport Media Authenticity & Security Linting**:
   - Scans all frontend components (`.tsx`, `.ts`) for external image domains.
   - Asserts that all images match whitelisted domains (`upload.wikimedia.org`, `media.formula1.com`).
   - Asserts zero banned keywords (`road car`, `supercar`, `hypercar`, `street`, `coupe`, `sedan`).
   - Asserts that every `<Image>` component features `unoptimized` and fallback handling.
3. **Frontend Component & JSX Imports Integrity (CRITICAL INVARIANT)**:
   - Scans every `.tsx` file to guarantee that all JSX tags `<Tag>` are explicitly imported or defined.
   - Prevents runtime `ReferenceError: <Component> is not defined` from ever reaching the user.
4. **Frontend Build & SSR Verification**:
   - Ensures zero SSR hydration errors or window/document undefined faults.
   - Ensures Three.js Canvas mounts cleanly on client side.
5. **Data Integrity Checks**:
   - Verifies driver speed deltas are non-zero.
   - Verifies circuit corners have authentic names and distances.
   - Verifies full race distance laps are present.

## 2. Collaboration & Skill Integration
- Consults [`sre-observability.md`](./sre-observability.md) for health metrics and tracing latency verification.
- Reports all test outcomes to [`agent-engineering-manager.md`](./agent-engineering-manager.md).
- Hands off verified builds to [`agent-devops-sre.md`](./agent-devops-sre.md).

