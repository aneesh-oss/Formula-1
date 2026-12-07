# Architectural Journal 019: 2026 Full Grid Expansion, Procedural Sponsor Decal Engine & Commercial Architecture

**Date**: November 5, 2026  
**Branch**: `night-shift-autonomous`  
**Authors**:
- Lead Pitwall Architect (`agent-orchestrator`)
- 3D Livery Artist (`agent-livery-artist`)
- Commercial & Sponsorship Curator (`agent-sponsorship-curator`)
- Full-Stack UI/UX Specialist (`agent-frontend`)
- Quality Assurance & Chaos Adversary (`agent-tester`)

---

## 1. Context & Motivation
Following the launch of the dynamic team theming engine, user feedback highlighted two critical realism gaps:
1. **Missing 2026 Constructors & Drivers**: The championship grid was limited to 6 teams, missing **Alpine F1**, **Haas F1**, **Racing Bulls (VCARB)**, **Audi F1 Team** (taking over Sauber for 2026), and **Williams Racing**.
2. **CAD Model vs Authentic Race Car Realism**: 3D vehicles and UI car views appeared as flat, unbranded CAD models without the authentic commercial decals, title partner typography, and tyre branding that define modern Formula 1 cars.
3. **Specialized Team Structuring**: Identifying key domain roles needed to scale automotive livery fidelity, UV decals, and commercial sponsor hierarchies without diluting core telemetry engineering.

---

## 2. Engineering Deliverables

### A. New Specialized Team Roles Added
- **[`.agents/skills/agent-livery-artist.md`](file:///Users/aneeshsharma/Aneesh/formula%201/.agents/skills/agent-livery-artist.md)**: Specialist in Three.js procedural `CanvasTexture` generation, PBR racing paint shaders, UV wrapping, carbon fiber clearcoat normal maps, and endplate sponsor stamps.
- **[`.agents/skills/agent-sponsorship-curator.md`](file:///Users/aneeshsharma/Aneesh/formula%201/.agents/skills/agent-sponsorship-curator.md)**: Manages official commercial partnerships, title sponsor hierarchies, technical supplier contracts (Pirelli, fuel/lubricant partners), and SVG/canvas typographic vectors.

### B. Complete 11-Team 2026 Grid Expansion
All 11 official FIA constructors and their 2026 confirmed/projected driver pairings were integrated into `TeamThemeContext.tsx`, `mediaRegistry.ts`, `ConstructorCarousel.tsx`, and `DriverHolographicGrid.tsx`:
1. **Scuderia Ferrari HP**: Lewis Hamilton #44 & Charles Leclerc #16 | Title: HP | Tech: Shell, Ray-Ban, Pirelli, Santander
2. **Oracle Red Bull Racing**: Max Verstappen #1 & Liam Lawson / Checo Perez | Title: Oracle | Tech: Mobil 1, Bybit, TAG Heuer, Pirelli
3. **McLaren Mastercard F1**: Lando Norris #4 & Oscar Piastri #81 | Title: Mastercard | Tech: Google Chrome, Cisco, OKX, Pirelli
4. **Mercedes-AMG PETRONAS**: George Russell #63 & Kimi Antonelli #12 | Title: PETRONAS | Tech: INEOS, TeamViewer, UBS, Pirelli
5. **Cadillac F1 Team**: Colton Herta #26 & Valtteri Bottas #77 | Title: TWG Global / GM | Tech: Mobil 1, Dell, Pirelli
6. **Aston Martin Aramco**: Fernando Alonso #14 & Lance Stroll #18 | Title: Aramco | Tech: Honda, Cognizant, Hugo Boss, Pirelli
7. **BWT Alpine F1 Team**: Pierre Gasly #10 & Jack Doohan #7 | Title: BWT | Tech: Castrol, Binance, Microsoft, Pirelli
8. **MoneyGram Haas F1 Team**: Oliver Bearman #87 & Esteban Ocon #31 | Title: MoneyGram | Tech: Haas Automation, Chipotle, Palm Angels, Pirelli
9. **Visa Cash App RB F1 (Racing Bulls)**: Yuki Tsunoda #22 & Isack Hadjar #6 | Title: Visa Cash App | Tech: Honda RBPT, Hugo, Tudor, Pirelli
10. **Audi Revolut F1 Team**: Nico Hülkenberg #27 & Gabriel Bortoleto #05 | Title: Revolut | Tech: Audi Sport, BP Castrol, Adidas, Pirelli
11. **Williams Racing**: Alexander Albon #23 & Carlos Sainz #55 | Title: Komatsu / Gulf | Tech: Gulf Oil, Duracell, Kraken, Pirelli

### C. 3D Procedural Sponsor Decal Engine (`F1Showroom3D.tsx`)
Rather than static flat textures, we developed an in-memory 1024x1024 HTML5 Canvas generator (`generateSponsorDecalTexture(liveryColor)`) that:
- Bakes high-contrast aerodynamic sponsor typography onto the active Three.js livery texture:
  - **PIRELLI P-ZERO** yellow-and-red typography on the front wing endplates.
  - **Dynamic Title Sponsor text** scaled across the sidepod intake flanks.
  - **Carbon weave aero racing stripes** aligned with the monocoque airflow trajectory.
  - **DRS flap partner branding** visible from chase and rear cameras.
- Operates strictly within the invariant `useEffect([scene, liveryColor])` hook to preserve 3D geometry idempotency (zero compounding scale, zero position sinking, passing Test 9).
- Added an interactive **DECALS: ON / OFF** HUD toggle and dynamic sponsor telemetry readout into the showroom HUD.

---

## 3. Verification & Chaos Hardening
- **Syntax Integrity**: All 29 TypeScript / TSX files validated cleanly.
- **Pitwall Automated Suite**: 10/10 test suites passed (100% success rate).
- **Chaos Adversary Audit**: 6/6 attack vectors successfully defended (including regex-hardened key assertion against malformed empty strings).
- **Zero Remote Push Policy**: Maintained strictly on local branch `night-shift-autonomous`.

