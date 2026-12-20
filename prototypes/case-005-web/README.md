# Bloodcase Case 005 browser playtest

This is a private, static browser replay of the reviewed Case 005 revision 4. It is not the production app. It starts at briefing page 2 to resume the owner's interrupted test; Restart case returns to page 1.

## Run locally
The illustration is checked into this repository in a text-safe base64 form. Before running locally, decode it once from this directory:

```sh
python -c "import base64,pathlib; p=pathlib.Path('dist/artwork.webp'); p.write_bytes(base64.b64decode(pathlib.Path(str(p)+'.base64').read_text()))"
```

Serve the `dist` folder with an ordinary static web server (for example, `python3 -m http.server 8000 --directory dist`) and open the served address. No account, AI API, database, external runtime assets, or backend is required by the game itself. Hosted access is restricted to the owner.

The case text and all 36 scoring/feedback alternatives are extracted from `cases/canada/Bloodcase-Stage-C-Case-005-Pilot-Rev4.md` in the private BloodCase repository. Both roles and historical outcomes are preserved. The source links appear only after the final reveal. Evidence links are standard HTML anchors styled inline in light blue without underlines; native modal dialogs close without changing case state.

State is stored in the local browser only. Client-side case content and recognition answers are inspectable; this is deliberately not production anti-cheat or security. The generated graphic-novel streetscape is illustrative rather than a real photograph or case exhibit and is shared between the first two briefing screens; later scenes are text-led. No case data or decisions are sent to an analytics service.

Owner-approved layout: rounded neutral grey/white buttons; location city and region followed by flag at far right; no second role-preference prompt after trial. No score changes.
