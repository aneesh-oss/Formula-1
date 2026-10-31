---
name: overnight-autonomous-protocol
description: Autonomous overnight shift execution protocol triggered when the user announces they are going to sleep
trigger: user_mentions_sleep
version: 1.0.0
---

# Rule: Overnight Autonomous Development & Testing Protocol

This rule governs the autonomous operation of the PitWall OS virtual engineering team when the user announces they are going to sleep.

---

## 1. Activation Trigger
The protocol automatically activates whenever the user states:
- *"I am going to sleep"* / *"going to sleep"* / *"good night"*
- *"take the steps in your hand for the morning"*
- Or executes `/goal overnight ...`

---

## 2. Overnight Workflow Pipeline

```mermaid
flowchart TD
    Sleep["User announces: 'I am going to sleep'"] --> M["1. Manager takes command & verifies branch 'night-shift-autonomous'"]
    M --> P["2. Screen Planner & UI Designer finalize component designs & wireframes"]
    P --> B["3. Builder implements frontend components & backend endpoints"]
    B --> T["4. Tester executes automated smoke test suite & API assertions"]
    T --> V["5. Manager audits outputs, runs QA checks, and compiles Morning Briefing"]
    V --> Ready["Ready for user wake-up with git summary & next actions"]
```

---

## 3. Operational Invariants During Night Shift

1. **Branch Isolation**:
   - All night-shift work MUST be performed on the dedicated branch `night-shift-autonomous`.
   - Never touch `main` or force-push to `dev` during the night shift.
2. **Automated Testing Mandatory**:
   - The Tester (`agent-tester`) must execute automated test scripts checking endpoint HTTP status, payload schemas, and build integrity before any feature is marked completed.
3. **Manager Audit**:
   - The Engineering Manager (`agent-engineering-manager`) conducts the final sign-off and writes the comprehensive summary into `docs/MORNING-BRIEFING.md`.
4. **Git Commit Discipline**:
   - Commits made during the night shift must use short, concise, and clear conventional commit messages (e.g. `feat: add live driver radar map`, `test: verify qualifying api endpoints`).
