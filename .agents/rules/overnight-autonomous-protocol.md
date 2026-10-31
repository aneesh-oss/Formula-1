---
name: overnight-autonomous-protocol
description: Autonomous overnight shift execution protocol with red-team chaos stress testing and comprehensive manager morning triage report
trigger: user_mentions_sleep
version: 2.0.0
---

# Rule: Overnight Autonomous Development, Chaos Testing & Reporting Protocol

This rule governs the autonomous operation of the PitWall OS virtual engineering team when the user announces they are going to sleep.

---

## 1. Activation Trigger
The protocol automatically activates whenever the user states:
- *"I am going to sleep"* / *"going to sleep"* / *"good night"*
- *"take the steps in your hand for the morning"*
- Or executes `/goal overnight ...`

---

## 2. Autonomous Overnight Execution Cycle

```mermaid
flowchart TD
    Sleep["User announces: 'I am going to sleep'"] --> M["1. Manager assumes command & verifies branch 'night-shift-autonomous'"]
    M --> Arch["2. Planner, UI Designer & System Architect define components & wireframes"]
    Arch --> Build["3. Builder & Data Engineers implement features"]
    Build --> Chaos["4. Chaos Adversary actively attacks, injects faults, and tests boundaries"]
    Chaos --> Feedback["5. Every Agent submits 4-Part Accountability Debrief to Manager"]
    Feedback --> Triage["6. Manager dispatches fixes for all discovered breakages"]
    Triage --> Test["7. Tester executes complete automated test suite (test-pitwall-suite.py)"]
    Test --> Report["8. Manager compiles docs/MORNING-SYSTEM-REPORT.md for User's wake-up"]
```

---

## 3. Strict Accountability Reporting Contract

Every agent participating in the sprint MUST submit a 4-point report to the Engineering Manager:
1. **Task Executed**: What was implemented or tested.
2. **What Broke / Vulnerabilities Discovered**: What failed under stress, what edge cases broke, what bugs were uncovered.
3. **Root Cause & Fix Applied**: The exact architectural remediation applied.
4. **Current Status**: Pass/Fail status and verification logs.

---

## 4. The Morning Deliverable: `docs/MORNING-SYSTEM-REPORT.md`

Before the user returns in the morning, the Manager MUST compile and publish the Master Report containing:
1. **System Health & Test Scorecard**: Pass rate %, latencies, and uptime.
2. **Detailed Breakage & Triage Log**:
   - What broke in the system.
   - When it failed.
   - Root cause analysis.
   - What fix was applied.
3. **Skill Accountability Matrix**: A breakdown of what every single skill did during the night.
4. **Git Status & Next Actions**: Summary of clean commits on `night-shift-autonomous`.
