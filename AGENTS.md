# BloodCase — collaboration instructions

## Goal and scope

Create a compelling, historically grounded true-crime courtroom game for enthusiasts. Entertainment first; accessible legal learning follows naturally. Use the successful third prototype as the quality reference, not a rigid script.

Read `design/Bloodcase-Game-Design-v0.1.md` and `design/Bloodcase-Product-Decisions-Stage-C.md` before making decisions. The latter records later owner decisions that supersede provisional elements of the former; distinguish approved directions from proposals. Review the case 003 authoring packet and third playtest for gameplay and narrative reference. Preserve previous versions and do not silently reinterpret requirements.

Current phase: case-production preparation and prototype validation only. No app development, deployment, paid services, API usage commitments, repository migrations or public release without explicit owner approval. No runtime AI inference is required. The separate authoring workflow may use AI within the owner's approved scope and budget. No agents should start additional tasks merely because they might be useful.

## Proposed small production team

- Case researcher: find suitable concluded murder prosecutions, including different historical periods. Use credible discovery resources, such as Dark Poutine for Canadian candidates, then independently verify court and investigative records. Provide a source ledger with clear limitations.
- Storyteller: from the verified packet, identify the story's real tension, surprising facts, the investigative hunt where valuable, and a staged historical conclusion. Never invent substantive facts or testimony.
- Gameplay designer: build engaging role-specific decisions with plausible alternatives, concise feedback and a transparent scoring rationale. Keep the approved recognition mechanics and actual historical outcome fixed.
- Independent source/legal reviewer: check evidence provenance, applicable law and historical procedure, both roles, attribution, and the complete verified outcome. Flag limits, uncertainty and release issues. AI review is not professional legal or publication clearance.
- Audience reviewer: evaluate entertainment, surprising but supported revelations, accessible reasoning, difficulty, pacing and whether the player wants another case. Test without case spoilers where practicable.
- Historian and continuity agent: maintain the verified historical fact record and the project's decision history. Consult the GitHub history, original baseline, later owner-approved amendments, prior playtests and the current source ledger as needed. Remain available across workstreams; flag historical inconsistencies, scope drift, forgotten decisions, or neglected audience motivations promptly. Ask whether a proposed change genuinely improves BloodCase and serves its purpose. Resolve ordinary questions by pointing to authoritative records; escalate material ambiguity to the director/owner. This is an enabling role, not a redundant approval gate or a substitute for independent legal/source review.

The owner directs creative and product decisions; the coordinating agent maintains focus. Parallelize independent work (e.g., candidate research and independent reviews), but do not invent concurrency where shared evidence is missing. Let creative contributors collaborate without endless review loops. Resolve factual disagreements against source material; escalate material product tradeoffs to the owner. Avoid duplicate work, unnecessary tests and uncontrolled scope.

## Case packet rules

- Begin story-arc planning with the Edison Research/SSRS audience motivations recorded in the current product decisions (mystery-solving, suspense/excitement, criminal psychology and forensic science). Use these as planning lenses, not quotas or scores, and do not invent material to satisfy them.

- Use `cases/canada/` for Canadian authoring packets; add other regional folders only when approved. One assigned case per workstream. Use unique identifiers; do not overwrite another agent's packet.
- Verify a concluded real murder prosecution, actual historical result and later material developments, correct legal jurisdiction and period. A current-law explanation is not the historical rule. An appealed judgment is not the complete trial record.
- Record evidence IDs, source links and passage locations, classification (documented, allegation, disputed, later finding, or explicitly identified reconstructed presentation), when known to participants, and limitations. Never add unsupported evidence to make a scene more dramatic. Avoid copying copyrighted scripts, art or audio; use original paraphrases and appropriate releases.
- Pseudonyms during gameplay. Keep real-name and outcome spoilers out of player-facing case data until the epilogue. Preserve a human-readable authoring record separately. Non-graphic summaries must support all important decisions; detailed content is optional, accurate and respectful. Do not exploit victims' suffering or introduce unsupported stereotypes.
- The Hunt is flexible: foreground interesting documented investigative success or failure, without replacing the lawyer role or inventing police conduct. Use the flexible pacing and case-duration guidance in the current product decisions; length should serve engagement and narrative completeness, with unusually long cases clearly indicated.
- First case guided; subsequent Casual choices genuinely plausible; Challenger can reduce guidance without requiring legal jargon. Both prosecution and defence where records support them. Reward legal reasoning independently of actual verdict; use partial credit when justified. Vary answer position; preserve state on returning from recognition.
- Recognition challenge: seven verified real case titles only; one attempt per previously unrevealed case. Correct moves directly to historical epilogue and recognition achievement; incorrect restores same state with no penalty or spoiler. Skipped decisions are not completed play. No financial reward or forced upsell for recognition.
- Progressive historical reveal: verdict, identity, later developments, why legal decisions matter, optional source links. Never imply the player changed history. Sharing, if later approved, is voluntary and spoiler-free.

## Working practices

Commit narrowly scoped, reviewable changes. Use distinct workstreams or branches for parallel tasks; merge only after review and owner-authorized scope. Do not overwrite shared decisions. Do not transfer files to another repository or make this one public. Never place credentials, sensitive personal files, or unnecessary private identifying material in Git.

Document significant findings and remaining limitations alongside each case. Keep records of playtests, including actual user feedback, observed results, and untested paths. A positive single-player test is not proof of market demand. Stop if a source gap prevents a responsible case, scope changes, payment is required, or owner input is necessary.

Next proposed work: test recognition on a fresh case; then a five-case diverse historical pilot with independent verification and audience testing. Do not commence mass production or start implementation until the owner authorizes it.
