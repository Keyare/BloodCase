# BLOODCASE
## Game Design Document — v0.1

**Date:** 20 December 2026  
**Status:** Initial design baseline; approved decisions recorded, proposed mechanics awaiting validation.  
**Working title:** Bloodcase (not yet fully trademark-cleared).

> Real murders. Real trials. Your case.

The purpose of this document is to establish the project's direction before developing software. It is the authoritative starting point for the playable ChatGPT prototype.

## 1. Product vision

Bloodcase is a short-form, interactive true-crime game in which the player takes the role of a lawyer in an anonymized, historically documented murder case. The experience should feel like participating in a graphic novel rather than studying a textbook.

Players examine evidence, recognize contradictions, make legal decisions and present their position. They learn about the law and human behavior through the experience of trying a case. The historical outcome remains unchanged, whether or not justice was served.

**Primary player:** Someone who enjoys true crime but has no legal training. The game must be enjoyable and understandable without prior legal knowledge.

**Secondary audience:** Law students, experienced enthusiasts and practising lawyers who want to exercise their legal reasoning at more demanding difficulty levels.

### The design promise

- Engaging: a complete case takes approximately 10–15 minutes.
- Authentic: every case is grounded in the documented historical record.
- Accessible: a player can participate with mostly taps and short optional responses.
- Meaningful: discoveries, legal reasoning and ethical advocacy matter more than simply getting a conviction or acquittal.
- Educational without feeling like homework.
- Respectful: real victims and their families are people, not props.

## 2. Approved requirements

The following decisions are established by the owner. Previous design discussions are reflected where they remain consistent with the latest answers.

| ID | Requirement |
| --- | --- |
| R01 | The launch audience is true-crime enthusiasts with no legal knowledge. |
| R02 | Both prosecution and defence are playable. |
| R03 | A complete case targets 10–15 minutes. |
| R04 | Gameplay presents curated important moments rather than an exhaustive simulation of every proceeding. |
| R05 | Players interact primarily through selectable actions, without excessive typing. |
| R06 | Give useful feedback after every important decision. |
| R07 | The visual direction is an original graphic-novel style. |
| R08 | Use documented real cases, facts and actual historical verdicts; clearly identify reconstructed dialogue. |
| R09 | The first playable prototype is tested inside ChatGPT before app development. |
| R10 | Players initially choose Canada or the United States. Each case uses the correct specific jurisdiction and period of law. |
| R11 | Offer three levels of legal expertise. Beginners can use plain English; advanced players are expected to use appropriate legal concepts and terminology, without writing long submissions. |
| R12 | Anonymize identifying names during play; reveal the original case at the conclusion, subject to applicable privacy, publication and ethical constraints. |
| R13 | Preserve the historical outcome, including miscarriages of justice. Score legal performance independently of the outcome. |
| R14 | Teach concepts such as DARVO, coercive control, manipulation, bias and evidence evaluation subtly and only when supported. |
| R15 | Do not require players to have a ChatGPT account or store a general-purpose AI model on their device in the eventual standalone app. |
| R16 | Do not host our own AI model or make unapproved paid API/infrastructure commitments. |

R15 applies to the eventual independent product, not the owner-approved ChatGPT prototype, which necessarily runs in this conversation. There is no authorization in this document to spend money or deploy infrastructure.

## 3. Player journey

The following is the **proposed first prototype flow**, not a locked implementation specification.

1. **Choose jurisdiction:** Canada or United States.
2. **Choose experience level:** easy, medium or hard, described using legal experience rather than generic difficulty labels.
3. **Choose a role:** prosecution or defence. A case supports both perspectives where sufficient source material exists.
4. **Receive the case:** a concise briefing introduces the people, known facts and legal issue without revealing the final outcome.
5. **Make decisions:** respond to a curated sequence of important moments, such as reviewing an exhibit, challenging a witness statement, raising an objection, addressing a weakness in an argument, or deciding what evidence deserves further attention.
6. **Receive feedback:** each meaningful decision receives a concise response explaining its legal or evidentiary consequence, without revealing future evidence or the historic verdict.
7. **Conclude the case:** a short closing argument or selection of the strongest points.
8. **Historical verdict and debrief:** reveal what actually happened, why the court ruled as it did where documented, relevant later developments, and how the player's reasoning performed.
9. **Continue or stop:** replay as opposing counsel, choose another case or end the session.

All scenarios must distinguish a prosecution evidence-sufficiency assessment from defence representation decisions. Declining a case because the person seems guilty must not be treated as automatically ethical or correct.

### Proposed case timing
| Segment | Target |
| --- | --- |
| Setup and briefing | 1–2 minutes |
| Evidence and key decisions (approximately 5–7 meaningful choices) | 6–9 minutes |
| Closing argument | 1 minute |
| Verdict and debrief | 2–3 minutes |

Timing and number of choices are prototype estimates, not requirements beyond the approved overall target. A player may pause, read longer or end early. Do not penalize reading speed.

### Optional case acceptance

An earlier discussion identified a possible mechanic: players decide whether to accept a prospective case after a short consultation. This remains a **proposed feature**, not a mandatory opening gate. We should test whether it adds an engaging decision or merely consumes the limited 10–15-minute session.

Where offered, a refusal lets the player choose another case or later read what occurred, without being unfairly punished. Ethical issues are grounded in the relevant jurisdiction and historical setting. A real prosecution decision is not simulated as rejecting a private client.

## 4. Core gameplay mechanics

### 4.1 Primary interaction

The main interface offers a short coherent set of actions that are plausibly available to a lawyer at the current moment. The player can optionally select a relevant exhibit, ask for clarification or submit a short plain-language or legal-language response.

We need to avoid options that give away the answer by being obviously implausible. Choices should involve meaningful reasoning: relevance, reliability, strength of corroboration, legal basis, strategy or professional ethics.

No necessary evidence is locked behind a meaningless puzzle or required payment during a case.

### 4.2 Difficulty levels

Working labels are proposed; the owner has not approved the final naming.

| Level | Working label | Expectations |
| --- | --- | --- |
| Easy | No legal experience | Plain English, accessible explanations, context-aware options and optional hints. |
| Medium | Law student | More independent choices, identification of relevant principles, objections and reasons supporting an argument. |
| Hard | Practising counsel | Less guidance, precise legal terminology, procedural accuracy and short independently formed arguments where useful. |

The same core case facts and actual verdict remain consistent across levels. Difficulty changes what the player is expected to know and how assistance is offered, not the historical facts. Advanced players may select the correct legal action from plausible options or supply concise reasoning; avoid artificial jargon, requiring long essays, or rejecting substantively correct alternatives solely for different wording. If terminology is a learning objective, separately assess its precision.

Professional-mode feedback is educational and not a claim of bar qualification, accredited training or legal advice.

### 4.3 Feedback and score

After each key decision:

- Acknowledge the selected action.
- Explain its immediate effect or the reason it is relevant, ineffective or inappropriate.
- On easy mode, introduce legal terminology naturally if it helps.
- Avoid prematurely disclosing information not yet available to the historical lawyer.

The prototype proposes five evaluation dimensions: evidence analysis, legal reasoning, advocacy, procedure and ethics. Assess the quality of the decision, not agreement with an expected guilty/not-guilty outcome. Provide an explanation, including uncertainty and alternative defensible answers. Numerical weights, ratings and career progression are not finalized.

A player can lose the historical case while demonstrating excellent lawyering. Conversely, winning does not establish exceptional performance.

For the prototype, use a transparent, case-specific rubric and concise qualitative feedback before committing to numerical scores or leaderboards.

### 4.4 Primary sources of enjoyment

- **Curiosity:** the player wants to know how the evidence fits together.
- **Discovery:** apparently disconnected facts acquire meaning when considered together.
- **Agency:** the player chooses how to examine, challenge or present the case.
- **Mastery:** repeated cases teach transferable reasoning skills.
- **Contrast and surprise:** documented revelations can overturn initial assumptions.
- **Closure:** the real verdict and later history provide a satisfying or thought-provoking conclusion.

Do not manufacture historical twists or withhold necessary facts merely to create difficulty. Avoid punitive streaks, loot boxes, forced waiting, sensationalized suffering or rewards for personal harm. The proposed experience should encourage voluntary return through quality.

## 5. Historical accuracy and ethical storytelling

### 5.1 Case eligibility and sourcing

The first prototype needs one suitable, well-documented concluded murder case with enough evidence to support a fair, coherent short simulation from both sides.

For each case, identify the actual jurisdiction, court level, time period, legal rules then applicable, charge, parties' documented positions, material facts, actual ruling and relevant final or later appellate outcomes. If a trial-level record is missing, label the scope honestly; an appellate opinion is not automatically a complete trial transcript.

Prioritize primary sources: court decisions, transcripts where available, official records and applicable historical legislation or rules. Use reliable secondary sources to supplement but not silently replace missing evidence. Independently check the important claims against the source material.

Exclude unsuitable cases rather than filling evidentiary gaps with inventions. Check relevant restrictions on publication and use of source material; avoid disclosing protected identifying details or reconstructing prohibited particulars of real-world mass-casualty attacks. Prefer cases that can be handled respectfully and whose published records support meaningful legal analysis.

### 5.2 Four categories of content

Every important case item is assigned a provenance category:

1. **Documented:** supported by an identified source.
2. **Summarized:** accurate paraphrase or condensation of documented material.
3. **Reconstructed:** non-verbatim connective dialogue or presentation clearly marked as reconstructed; no new substantive testimony, allegations, evidence or motives.
4. **Unknown or disputed:** explicitly identified as such; never promoted to established fact.

For the prototype, pseudonyms and non-identifying presentation may protect the discovery of the real case. They do not eliminate privacy or publication risks. Maintain a private mapping to the original published sources for validation. Do not falsely attribute real quotes to invented speakers or imply that a reconstructed line is a transcript.

### 5.3 Fixed historical outcome and meaningful agency

This is a historical reenactment with interactive reasoning, not an alternate-history simulator.

A player can explore different valid arguments or recognize overlooked issues. Where the historical record does not establish how a judge or witness would respond to an unasked question, the game can explain the evidentiary issue, decline to invent a response, or clearly identify a limited simulated exchange that adds no new facts.

Do not claim that the player's particular choice caused the historical verdict when the real record shows otherwise. Intermediate results may vary as feedback, but the case conclusion is always explicitly presented as the actual historical result.

If historical fact, legal correctness and dramatic convenience conflict, historical fact and legal correctness win.

## 6. Educational objectives

Teach law and human behavior through the facts and decisions, not isolated lectures.

Relevant themes may include:

- DARVO (denial, attack and reversal of victim/offender roles).
- Coercive control, isolation and financial abuse.
- Gaslighting, blame shifting and other manipulative behavior.
- Distinguishing red flags from verified facts.
- Confirmation bias, inconsistent testimony, memory and corroboration.
- Ethical advocacy and the difference between a legal outcome and factual certainty.
- Wrongful convictions and other failures of justice, when documented.

These topics must arise naturally from case-specific evidence. Not every case contains abuse or manipulation, and a single behavior is not proof of guilt or a basis to diagnose a person. Avoid stereotyping defendants, victims or witnesses. In the debrief, explain only patterns supported by the record, distinguish allegation from finding and discuss legal relevance in its historical context.

Use brief, optional explanations for deeper learning. The primary audience should not need to know any specialized terminology before their first case.

## 7. Art and interface direction

**Approved:** Graphic-novel style.

Proposed treatment for the prototype and later visual design:

- Mobile-first, readable, high-contrast panel-based storytelling.
- Original illustrations depicting the courtroom, interview room and evidence, not copied from an existing franchise.
- Stylized, non-identifying characters rather than photorealistic images of real victims or defendants.
- Speech bubbles or concise dialogue beside the relevant panel.
- Clear distinction between verified evidence, reconstructed visual presentation and dialogue.
- Large tap targets, minimal reading per panel and a persistent way to review relevant evidence.
- Accessible text, sufficient contrast, no reliance on color alone, and an easy way to pause.
- Restrained documentary tone; avoid graphic depictions, sensational victim imagery and decorative UI clutter.

The exact palette, typeface, layout, illustrations, logo and subtitle remain unapproved. The prototype should prioritize story and interaction over expensive art production. A graphic-novel treatment can be tested with minimal original representative panels before commissioning a full asset set.

## 8. Prototype specification (first deliverable after approval)

The first test will be delivered in ChatGPT, without building a standalone application.

### Scope

- One verified concluded murder case, in one specifically identified jurisdiction.
- One coherent 10–15-minute curated experience.
- Both roles available if the record supports both.
- Three difficulty configurations using the same case core, with the beginner route tested first.
- Primarily tappable choices, with short optional responses.
- Immediate feedback, no spoilers, historical verdict and a sourced debrief.
- Representative graphic-novel presentation.
- An explicit case-state record for choices, evidence revealed, current stage and scoring rubric.

The prototype does not need a database, user accounts, API credentials, model hosting, production payments, native mobile apps, advertisements, achievements, notifications or an expansive case catalogue.

### Case selection and development workflow

Before play: research and verify candidate cases; select one based on evidence completeness, narratively meaningful decisions, suitable educational objectives and historical outcome. Build a source-backed case blueprint specifying what information is available at each decision, permissible actions, valid alternative reasoning, feedback, and the actual conclusion.

Run the prototype from that blueprint. Do not improvisedly create a new case or select new evidence merely because it makes the scenario more exciting.

### Acceptance checks

A first tested case is successful enough to justify the next iteration when:

- The player can understand their task without legal knowledge or lengthy instructions.
- Most gameplay proceeds through single-tap selections; advanced reasoning is concise when required.
- A normal uninterrupted playthrough is near the 10–15-minute target.
- Every key decision has meaningful and understandable feedback, with no accidental future spoilers.
- The case is engaging without trivia, guessing or needing to memorize legal jargon.
- The actual historical decision and later material developments match verified sources in the debrief.
- No unsupported substantive evidence, testimony, rule, historical quotation or verdict has been generated.
- Defence and prosecution roles are coherent with the documented procedure and applicable law.
- The player can explain at least one legal or evidentiary distinction learned from the experience.
- The player is asked whether they want to play another case and what they found confusing, compelling or tedious.

No claim of market demand is made from a single successful playthrough. Gather the owner's feedback, then test a small set of consenting players before investing in production.

## 9. Eventual technology (direction, not architecture approval)

The proposed game engine owns the verified case state, rules, evidence, known historical outcome and approved feedback. AI provides constrained language assistance rather than running the historical world.

Most button interactions should not need an AI request. When a user enters a custom argument, a lightweight hosted inference API can interpret intent and return structured results against the current legal rubric. Verify/model-test outputs, allow uncertainty or clarification, and enforce a budget and fallback behavior. Never put secret API keys in the app. A small managed gateway can protect credentials, apply usage limits and route to the approved provider; this is not self-hosting a model.

Keep provider choices replaceable. Use versioned test cases to evaluate model changes before deploying them. No paid requests, infrastructure or production deployment are authorized until the owner approves the cost and technical plan.

## 10. Development sequence and scope control

| Stage | Work | Gate |
| --- | --- | --- |
| A | Initial GDD (this document) | Confirm baseline and outstanding prototype choices. |
| B | Research and select one case | Source coverage, suitability and case blueprint verified. |
| C | Playable ChatGPT prototype | Owner plays the case and gives feedback; revise only changes that improve the experience. |
| D | Volunteer testing and revision | Evidence of comprehension, enjoyment, historical reliability and desire to replay. |
| E | Technical design and AI cost testing | Approve implementation and explicit spending limits before using paid services. |
| F | Graphic-novel interface design | Approve visual system and mobile interaction. |
| G | Minimal standalone web app | Implement validated mechanics using a small, verified case library. |
| H | Commercial testing and release decision | Assess user demand, acquisition and actual costs; approve monetization and native development only if warranted. |

Do not build extra components merely because they might be useful. No repository migrations, new projects, unrelated features, paid fallbacks, autonomous deployment or expanded scope without owner approval.

Maintain one authoritative version of the GDD and a short decisions log. Proposed changes must state their purpose, expected improvement, affected requirements and cost implications. Preserve earlier versions; do not silently replace approved behavior. If a choice is unresolved, use a reversible prototype assumption, clearly mark it, and seek feedback before treating it as a permanent decision.

## 11. Open decisions (not blockers for the initial design)

- Final difficulty names and whether hard mode requires some short free-text submissions versus fully selectable legal actions.
- First case, jurisdiction and case-record completeness.
- Mandatory or optional case-acceptance mechanic.
- Exact number of key decisions, final score format and whether to use career progression.
- Final title/trademark clearance, visual identity and subtitle.
- Monetization, platform stack, model/provider, budget and source licensing.
- Test audience size and commercial launch criteria.

None of these are silently settled by this document. They are scheduled for the stage where they materially affect the work.

## 12. Change log

| Version | Change |
| --- | --- |
| v0.1 | Recorded approved product decisions; defined proposed gameplay, sourcing safeguards, graphic-novel direction and prototype acceptance criteria. No application code, case research, infrastructure or paid API activity performed. |
