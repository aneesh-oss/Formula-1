# PitWall OS — Morning Design Specifications & Automated Test Plan

**Document ID**: PRD-005  
**Branch**: `night-shift-autonomous`  
**Author**: Antigravity Engineering Manager (`agent-engineering-manager`)  
**Status**: Ready for Morning Execution  

---

## 1. Executive Mandate

This plan is prepared for the morning shift. The team will operate on the dedicated branch **`night-shift-autonomous`**. The Engineering Manager has mapped out the designs, wireframes, component contracts, and test criteria for the 3 target features.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        MORNING SHIFT DELIVERY PIPELINE                                 │
├──────────────────────────────────┬─────────────────────────────────────────────────────┤
│ 1. Driver Radar Map              │ 20-car live GPS position dots traversing track      │
├──────────────────────────────────┼─────────────────────────────────────────────────────┤
│ 2. Speed Trap Matrix             │ Speeds at I1, I2, FL, and Speed Trap (ST) in km/h   │
├──────────────────────────────────┼─────────────────────────────────────────────────────┤
│ 3. Editorial Article Magazine    │ Web reader for AI-authored telemetry debriefs       │
├──────────────────────────────────┼─────────────────────────────────────────────────────┤
│ 4. Verification Suite            │ Automated test checklist & Manager sign-off         │
└──────────────────────────────────┴─────────────────────────────────────────────────────┘
```

---

## 2. Feature 1: Live 20-Car GPS Driver Radar Map (`TrackRadarMap.tsx`)

### Layout & Wireframe
```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 🏁 LIVE DRIVER TRACKER RADAR • AUTÓDROMO HERMANOS RODRÍGUEZ              [2D] [3D]    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   (T1-T3) Main Straight [352 km/h] ═══════════╗                                       │
│   [44 HAM] ●───+0.009s───● [63 RUS]          ║ (T4-T6) Esses                          │
│                                              ║                                         │
│   (T12-T16) Foro Sol Stadium                 ║                                         │
│        ╚══════════════● [16 LEC]═════════════╝                                         │
│                                                                                        │
│   [BATTLE DETECTED: HAM vs RUS (0.009s) — DRS AVAILABLE]                               │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Component Contract
* **File**: `frontend/src/components/TrackRadarMap.tsx`
* **Props**:
  * `circuit: string` (e.g. `"mexico"`)
  * `drivers: DriverBeacon[]` (List of 20 cars with positions, liveries, numbers, and deltas)
  * `onSelectDriver: (code: string) => void`
* **Interactions**:
  * Hovering over any car beacon surfaces a micro-card showing driver name, current speed, tyre compound `[S]`, and stint age.
  * Clicking a driver anchors the camera / delta tracker to that car.

---

## 3. Feature 2: Speed Trap & Intermediate Matrix (`SpeedTrapMatrix.tsx`)

### Wireframe
```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ ⚡ SECTOR SPEED TRAPS & MAXIMUM VELOCITY LEADERBOARD                                   │
├─────┬────────┬───────────────────┬────────────┬────────────┬────────────┬──────────────┤
│ POS │ DRIVER │ TEAM              │ I1 (km/h)  │ I2 (km/h)  │ FL (km/h)  │ ST (TOP)     │
├─────┼────────┼───────────────────┼────────────┼────────────┼────────────┼──────────────┤
│ 1   │ HAM    │ Ferrari           │ 352.4      │ 294.1      │ 268.5      │ 354.8 (BEST) │
│ 2   │ RUS    │ Mercedes          │ 350.8      │ 295.3      │ 269.0      │ 353.1        │
│ 3   │ VER    │ Red Bull Racing   │ 351.2      │ 292.8      │ 267.4      │ 352.9        │
│ 4   │ NOR    │ McLaren           │ 348.6      │ 296.2(BEST)│ 268.1      │ 351.5        │
└─────┴────────┴───────────────────┴────────────┴────────────┴────────────┴──────────────┘
```

### Component Contract
* **File**: `frontend/src/components/SpeedTrapMatrix.tsx`
* **Data Sources**: Derived from FastF1 speed telemetry channels or Mexico City live broadcast speed readings.

---

## 4. Feature 3: Web Editorial Hub (`frontend/src/app/articles/page.tsx`)

### Architecture
* Displays all telemetry debriefs and race analysis articles authored by `agent-f1-journalist`.
* Renders markdown with high-contrast pullout data tables, sector timing comparisons, and strategic conclusions.
* Pre-seeded with:
  * *How Hamilton Stole Mexico City Pole by Nine Milliseconds*.

---

## 5. Automated Testing & Verification Suite

All work must be verified by executing:
```bash
python3 scripts/test-pitwall-suite.py
```

### Acceptance Checklist:
- [x] **Test 1**: Multi-phase Qualifying (Q1 22 cars, Q2 15 cars, Q3 10 cars with Hamilton Pole `1:16.514`).
- [x] **Test 2**: DuckDB live telemetry query latency $<5\text{ ms}$.
- [x] **Test 3**: Circuit geometry for Mexico City (4,304m, 16 corners).
- [x] **Test 4**: 4-wheel tire degradation physics model.
- [x] **Test 5**: Live API router contract adherence (`/stream`, `/latest`, `/qualifying`).
- [ ] **Test 6**: Next.js build compilation with zero SSR hydration errors.

