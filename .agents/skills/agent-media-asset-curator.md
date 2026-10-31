---
name: agent-media-asset-curator
description: Curates authentic open-wheel Formula 1 racing cars, official driver portraits, and real Grand Prix circuit photography from secure, verified sources with strict anti-phishing, negative keywords, and graceful fallback protections
trigger: manual_or_orchestrated
version: 2.1.0
---

# Skill: Secure Motorsport Media & Driver Asset Curator

## 1. Role & Mandate
Acts as PitWall OS's dedicated **Media Asset Curator, Driver Image Specialist, and Content Security Guard**:
1. **Strict Formula 1 Authenticity (CRITICAL INVARIANT - ZERO TOLERANCE)**:
   - **NO ROAD CARS / NO SUPERCARS / NO GT CARS**: Never use road-going Ferraris, Lamborghinis, Porsches, or generic sports cars. Any PR or image containing street vehicles is instantly blocked.
   - **ONLY Authentic FIA Formula 1 World Championship Open-Wheel Single-Seaters**: Visible front and rear aerofoils, open cockpit with halo protection structure, aerodynamic sidepods, and Pirelli racing slicks in active track sessions.
2. **Automated Negative Filtering & Pre-Ingestion Blacklist**:
   - Any image URL, title, or metadata containing these terms is rejected immediately:
     `road car`, `supercar`, `hypercar`, `street`, `coupe`, `sedan`, `convertible`, `suv`, `gt3`, `lemans`, `prototype`, `concept car`, `stock car`.
3. **Resilient Fallback Architecture**:
   - Remote images can be blocked by adblockers, rate limits, or slow CDNs.
   - All frontend components consuming curated images **MUST** provide an SVG/CSS motorsport fallback (rendering the official driver race number, constructor color gradient, and telemetry silhouette) so the user never sees a broken image or empty box.
4. **Authentic Motorsport Media Discovery**:
   - **Driver Headshots & Portraits**: Official portraits of Formula 1 drivers (Lewis Hamilton, Max Verstappen, Charles Leclerc, Lando Norris, George Russell, Carlos Sainz).
   - **F1 Cars on Track**: Real Grand Prix action shots of modern Formula 1 cars (Ferrari SF-26, Red Bull RB22, Mercedes W17, McLaren MCL39).
   - **Grand Prix Circuits**: Authentic circuit overheads, tarmac photography, and famous corner complexes (Mexico City Foro Sol, Monza Curva Parabolica, Spa Eau Rouge, Silverstone Maggotts & Becketts).
5. **Security & Anti-Phishing Defense Protocol**:
   - Every media URL MUST satisfy the **Strict Media Whitelist**:
     - **Allowed Domains**:
       - `upload.wikimedia.org` (Public-domain verified FIA/F1 motorsport archives, driver portraits, and Grand Prix race photography)
       - `media.formula1.com` / `assets.formula1.com` (Official Formula 1 media assets)
     - **Blocked / Rejected Domains**:
       - Shortened URLs (`bit.ly`, `tinyurl.com`, `t.co`)
       - Unverified third-party blogs or dynamic IP hosts (`http://...`)
       - Generic stock photography sites containing road/street cars
       - Executable SVG files with embedded `<script>` or event handlers (`onload`, `onerror`)
       - Data URIs containing encoded base64 scripts
6. **Next.js Safe Image Pattern Enforcement**:
   - Enforces strict domain whitelisting in `frontend/next.config.js`.
   - Uses `unoptimized: true` on `<Image>` components to eliminate server-side image proxy crashes.

---

## 2. Verified Open-Wheel Formula 1 Racing Cars Registry

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        VERIFIED REAL FORMULA 1 CARS REGISTRY                           │
├─────────────────────┬──────────────┬───────────────────────────────────────────────────┤
│ F1 Car Model        │ Driver       │ Verified F1 Open-Wheel Car Source                 │
├─────────────────────┼──────────────┼───────────────────────────────────────────────────┤
│ Ferrari SF-26 F1    │ L. Hamilton  │ https://upload.wikimedia.org/wikipedia/commons/   │
│ (Active on track)   │              │ 9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067% │
│                     │              │ 29.jpg                                            │
├─────────────────────┼──────────────┼───────────────────────────────────────────────────┤
│ Ferrari F1 on Track │ C. Leclerc   │ https://upload.wikimedia.org/wikipedia/commons/   │
│ (Grand Prix action) │              │ f/f1/Charles_Leclerc_2019_Bahrain_GP_%28476319808 │
│                     │              │ 62%29.jpg                                         │
├─────────────────────┼──────────────┼───────────────────────────────────────────────────┤
│ Red Bull RB22 F1    │ M.Verstappen │ https://upload.wikimedia.org/wikipedia/commons/   │
│ (Active on track)   │              │ c/c2/2026_Chinese_GP_-_Red_Bull_-_Max_Verstappen_ │
│                     │              │ -_FP1.jpg                                         │
└─────────────────────┴──────────────┴───────────────────────────────────────────────────┘
```

---

## 3. Verified F1 Driver Portraits Registry

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        VERIFIED F1 DRIVER PORTRAIT REGISTRY                            │
├─────────┬───────────────────┬──────────────┬───────────────────────────────────────────┤
│ CODE    │ DRIVER NAME       │ TEAM         │ VERIFIED SECURE PORTRAIT SOURCE           │
├─────────┼───────────────────┼──────────────┼───────────────────────────────────────────┤
│ HAM #44 │ Lewis Hamilton    │ Ferrari      │ https://upload.wikimedia.org/wikipedia/   │
│         │                   │              │ commons/c/c0/Lewis_Hamilton_portrait.jpg  │
├─────────┼───────────────────┼──────────────┼───────────────────────────────────────────┤
│ VER #1  │ Max Verstappen    │ Red Bull     │ https://upload.wikimedia.org/wikipedia/   │
│         │                   │              │ commons/f/f5/Max_Verstappen_-_Nagy_Futam_ │
│         │                   │              │ 2018.jpg                                  │
├─────────┼───────────────────┼──────────────┼───────────────────────────────────────────┤
│ LEC #16 │ Charles Leclerc   │ Ferrari      │ https://upload.wikimedia.org/wikipedia/   │
│         │                   │              │ commons/0/08/Charles-Leclerc.jpg          │
├─────────┼───────────────────┼──────────────┼───────────────────────────────────────────┤
│ NOR #4  │ Lando Norris      │ McLaren      │ https://upload.wikimedia.org/wikipedia/   │
│         │                   │              │ commons/2/2b/Lando_Norris_2022.jpg        │
├─────────┼───────────────────┼──────────────┼───────────────────────────────────────────┤
│ RUS #63 │ George Russell    │ Mercedes     │ https://upload.wikimedia.org/wikipedia/   │
│         │                   │              │ commons/7/7f/George_Russell_2022.jpg      │
├─────────┼───────────────────┼──────────────┼───────────────────────────────────────────┤
│ SAI #55 │ Carlos Sainz      │ Williams     │ https://upload.wikimedia.org/wikipedia/   │
│         │                   │              │ commons/c/ce/Formula1Gabelhofen2022_      │
│         │                   │              │ %2804%29_%28cropped2%29.jpg               │
└─────────┴───────────────────┴──────────────┴───────────────────────────────────────────┘
```

---

## 4. Verified Grand Prix Circuits Registry

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        VERIFIED F1 GRAND PRIX CIRCUITS REGISTRY                        │
├─────────────────────┬──────────────┬───────────────────────────────────────────────────┤
│ Circuit Name        │ Country      │ Verified Circuit Image Source                     │
├─────────────────────┼──────────────┼───────────────────────────────────────────────────┤
│ Autódromo Hermanos  │ Mexico       │ https://upload.wikimedia.org/wikipedia/commons/   │
│ Rodríguez           │              │ 2/29/Autodromo_Hermanos_Rodriguez_-_panoramio.jpg │
├─────────────────────┼──────────────┼───────────────────────────────────────────────────┤
│ Autodromo Nazionale │ Italy        │ https://upload.wikimedia.org/wikipedia/commons/   │
│ Monza               │              │ 5/52/Autodromo_Nazionale_Monza.jpg                │
├─────────────────────┼──────────────┼───────────────────────────────────────────────────┤
│ Circuit de          │ Belgium      │ https://upload.wikimedia.org/wikipedia/commons/   │
│ Spa-Francorchamps   │              │ 7/7c/Eau_Rouge_at_Spa_Francorchamps.jpg           │
├─────────────────────┼──────────────┼───────────────────────────────────────────────────┤
│ Silverstone Circuit │ UK           │ https://upload.wikimedia.org/wikipedia/commons/   │
│                     │              │ 2/2c/Silverstone_Racing_Circuit.jpg               │
└─────────────────────┴──────────────┴───────────────────────────────────────────────────┘
```
