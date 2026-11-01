# Engineering Journal Entry 016: 3D Showroom Livery Idempotency, AST Syntax Gate & Senior Skill Evolution

**Date**: 2026-11-01  
**Author**: Antigravity Autonomous Engineering Organization  
**Lead Agent**: `agent-builder` (Senior 3D WebGL) & `agent-tester` (Senior QA)  
**Reviewer**: `agent-engineering-manager` (Senior Staff EM)  
**Status**: Completed & Verified  

---

## 1. Context & Incident Overview
During overnight autonomous testing and live interaction, three critical defects were identified and resolved:
1. **`ReferenceError: Cpu is not defined`**: Runtime crash on `/studio` caused by using the `<Cpu>` icon without an explicit import from `lucide-react`.
2. **SWC Compilation Error (`Expression expected`)**: A merge conflict/duplicate block left lines 390–638 dangling in `F1Showroom3D.tsx`.
3. **3D Showroom Livery Sinking / Disappearing Bug**: When clicking Mercedes (Teal) or Red Bull (Navy), the 3D car vanished into the floor.
4. **Exposed Asset File Path**: The technical file path `// /models/f1_car.glb` was hardcoded into the user-facing title.

---

## 2. Technical Post-Mortems & Root Cause Analysis

### 2.1 The Livery Sinking Bug (Compounding Matrix Math in `useEffect`)
- **Mechanism**: Geometry auto-scaling and turntable grounding (`scene.position.y = -box.min.y * scaleFactor - 0.25`) were embedded inside `useEffect([scene, liveryColor])`.
- **The Failure Cycle**:
  - `useGLTF` caches a mutable singleton `scene`.
  - On Mount (Ferrari Red): The model was scaled to 5.2m and lifted to $y = +0.72\text{m}$, resting on the floor at $y = -0.25\text{m}$.
  - On Click 2 (Mercedes Teal): `box.setFromObject(scene)` measured the already shifted box ($-0.25\text{m}$), causing the calculation to yield $y = 0.00\text{m}$. The car sank $0.72\text{m}$ beneath the opaque turntable floor, hiding the car completely.
  - On Click 3 (McLaren Papaya): The odd cycle re-read the shifted coordinates, lifting the car back up.
  - On Click 4 (Red Bull Navy): The even cycle struck again, submerging the car under the floor.
- **The Senior Fix**:
  - Decoupled geometry normalization into a run-once `useMemo([scene])` hook.
  - Applied the immutable transform directly to the outer `<group ref={modelRef} position={transform.position} scale={transform.scale}>`.
  - Isolated livery updates into a pure material traversal effect that only updates shader colors and never touches position or scale.

### 2.2 Compilation Syntax Integrity Gate ([`scripts/validate-syntax.py`](../../scripts/validate-syntax.py))
- Built a dedicated static AST syntax and bracket/brace balancer that scans all 23 `.tsx` and `.ts` files.
- Integrated into [`scripts/test-pitwall-suite.py`](../../scripts/test-pitwall-suite.py) as **Test 8: Frontend TypeScript/TSX Syntax & Balance Gate**.

### 2.3 3D Idempotency Gate
- Added **Test 9: 3D Showroom Livery State Machine & Geometry Idempotency Gate** ensuring that `useEffect([scene, liveryColor])` never calls `scene.position` or `scene.scale` mutators.

### 2.4 Removal of Raw Debug Paths in UI
- Removed `// /models/f1_car.glb` from `F1Showroom3D.tsx` and replaced it with dynamic constructor livery branding:
  `{currentLiveryName} // 2026 FIA REGULATION SPEC`.
- Cleaned loading fallback in `studio/page.tsx` to `INITIALIZING 3D VEHICLE INSPECTION STUDIO...`.

---

## 3. Team Skill Evolution to Senior Standard (4–5 Years Experience)
All agent skills across the virtual organization were updated in [`.agents/skills/`](../../.agents/skills/):
- **`agent-builder` (v3.0)**: Senior 3D WebGL / R3F Specialist. Immutable scene caching, PBR shader gamut balance, and zero compounding coordinate side-effects.
- **`agent-tester` (v3.0)**: Senior QA Automation Engineer. End-to-end multi-variant state transition testing, static AST syntax validation.
- **`frontend-ui-ux` (v3.0)**: Senior UI/UX Engineer. Complete state machine resilience, kinetic typography, dark-mode pit wall contrast.
- **`agent-engineering-manager` (v3.0)**: Senior Staff Engineering Manager. Architectural idempotency, automated pre-commit gates, and transparent root-cause tracking.

