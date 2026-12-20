# Bloodcase — four-case private browser playtest

Cases 005–008, with curated historical cases, both trial roles, six graded choices per case, an optional seven-title recognition challenge, and a staged historical reveal. Source ledgers contain spoilers. No historical outcomes change in response to player score.

## Run locally

Serve the dist folder on a static web server (e.g. python3 -m http.server 8000 --directory dist). If artwork is distributed as .webp.base64 files, decode those before serving:
```sh
python -c "import base64,pathlib; [p.with_suffix('').write_bytes(base64.b64decode(p.read_text())) for p in pathlib.Path('dist').glob('*.webp.base64')]"
```

Run automated library tests: node test-library.cjs.

## Progress and pack flow

A stable case ID identifies each case. The browser randomly selects an unrevealed included case; in-progress trials resume and reaching the last reveal records history. Recognition-only reveals do not earn a full legal score. Completed and recognized cases are excluded from the new-case rotation. On exhaustion, the player may deliberately replay seen cases (no duplicates within a replay cycle), view the optional pack purchase explanation, or refresh the included catalog for new cases. Newly included cases take priority over replays. Replay recognition is a separate memory activity. The legacy Case 005 session is migrated if present.

This is a static, owner-private prototype: progress is browser-local, not synchronized across devices; no backend, account management, billing, analytics, subscription entitlements, or AI API. Pack refresh checks the actual included static catalog, not an account. The pack purchase option does not conduct transactions. Client-side answers are inspectable. Production will need account-backed case history, entitlement checks, authoritative scoring, and privacy controls.

## Presentation

The existing dark visual design, neutral rounded buttons, equal unselected roles, location followed by right-aligned flag, standard light-blue inline evidence links and native dialogs remain intact. Original illustrations match era-specific clothing, architecture, vehicles and technology; graphic-novel print and colour style can reflect each era. Art is illustrative and never presented as an original photograph or an actual exhibit. Sources and legal case titles are hidden until the ending; courtroom choice wording is reconstructed for learning.

Case 005 source extraction: build_case.py; the other cases are authored JSON with accompanying research and review ledgers.
