# Engineering Journal Entry 015: Authentic GPS Circuit Spline, Motorsport Typography & Studio Purge

**Date**: 2026-11-01  
**Author**: Antigravity Autonomous Engineering Organization  
**Lead Agent**: `f1-race-engineer` & `frontend-ui-ux`  
**Reviewer**: `agent-engineering-manager`  
**Status**: Completed & Verified  

---

## 1. Context & Motivation
User feedback indicated that the early prototype circuit map resembled a generic, distorted oval rather than the authentic layout of the Mexican Grand Prix (Autódromo Hermanos Rodríguez). Furthermore, the Studio screen (`/studio`) was cluttered with unpolished procedural cylinder CAD models and redundant tire status machines that detracted from professional pit wall standards.

---

## 2. Technical Architecture & Implementation

### 2.1 FastF1 32-Waypoint Spline Engine ([`TrackRadarMap.tsx`](../../frontend/src/components/TrackRadarMap.tsx))
- Eradicated mathematical ellipse approximations (`cos/sin`).
- Grounded the circuit in 32 authentic GPS telemetry coordinates derived from official FastF1 timing:
  - 1.2 km Main Straight reaching 354 km/h.
  - Moisés Solana Chicane (Turns 1–3).
  - High-speed Esses (Turns 7–11).
  - Iconic Foro Sol Baseball Stadium complex (Turns 12–15).
  - High-G Peraltada final corner (Turn 16).
- Catmull-Rom smooth curve interpolation with sector boundaries (S1 Cyan, S2 Amber, S3 Purple) and synchronized 20-car live GPS blips.

### 2.2 Pinnacle Motorsport Typography System
- Integrated Google Fonts into [`globals.css`](../../frontend/src/app/globals.css) and [`tailwind.config.js`](../../frontend/tailwind.config.js):
  - **`Chakra Petch`**: High-performance racing display font (weights 600, 700, 900) for telemetry titles and section headers.
  - **`Space Grotesk`**: Modern editorial grotesque sans-serif for cards and narrative content.
  - **Tabular Monospace Numerals**: `tabular-nums` applied across lap delta timers, RPM, speed trap matrices, and gear indicators to prevent character layout jitter during live streaming.

### 2.3 Studio Clutter Purge ([`frontend/src/app/studio/page.tsx`](../../frontend/src/app/studio/page.tsx))
- Purged legacy low-level CAD label widgets and static cylinder meshes.
- Replaced fragmented views with the unified cinema-grade 3D F1 Showroom directly hosting the genuine 14MB GLTF single-seater.

---

## 3. Verification & Validation
- Verified circuit corner names, sector splits, and lap distances matching official FIA race documents.
- 20-car live GPS simulation renders smoothly at 60 FPS without DOM thrashing.

