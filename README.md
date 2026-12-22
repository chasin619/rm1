# RealMind Game Lab
A real, guided game-design course. Learners discover an idea, choose a game rule, build original HTML/JavaScript, test their game, make a predicted upgrade, compare versions, and finish with computing concepts and a learning report. The live model creates a new structured game design (world, rules, targets, level seed, difficulty and visuals). A deterministic compiler generates independently playable code using six distinct mechanics: maze, platformer, runner, aim, collect and memory. No untrusted model-written JavaScript is executed. The engine is reusable; each game is generated from the learner’s own design.

## Private adult evaluation (current deployment)
This repository is deliberately not a public service for children. The current experience is for adult evaluation with synthetic, non-identifying prompts. A time-limited private preview link grants access without a username or password. Do not share it publicly.

1. Import the repository as its own project in Vercel, framework preset Other.
2. Set server-only `OPENAI_API_KEY`. Optional `OPENAI_MODEL` (defaults to `gpt-4.1-mini`).
3. Use the private testing link sent separately. The default link expires December 29, 2026 at 1 PM Pacific. To rotate, set `REALMIND_PREVIEW_TOKEN_HASH` (SHA-256 hex digest of a random 32-byte base64url token) and `REALMIND_PREVIEW_EXPIRES` (ISO timestamp), then redeploy. Never commit raw credentials or the private link.
4. Use the entire course workflow, not just the status page. Drafts and version history are kept locally in the current browser; they expire after seven days of inactivity when opening the app.

Run `npm test`. Tests cover the course state machine, authorization, input/PII guard, structured plan format, build and revision provider pipeline, unsafe capability checks, compiler safety, simulated gameplay and wins, and page script compilation. Provider tests are mocked; live generation and browser interaction are separate acceptance checks.

## Code architecture
- `lib/course-state.js`: course stages, progression gates, versions, completion.
- `lib/creator.js`: validated request handling, server-side OpenAI calls, moderation, structured specification validation, bounded repair retry.
- `lib/game-compiler.js`: deterministic level generation, six playable mechanics, HTML/JavaScript compilation.
- `lib/course-page.js`: responsive learning experience, isolated Blob-document game player, project library, learning report.
- `lib/preview-auth.js`: private access gate; the AI backend is not an anonymous public API.

## Commercial launch gate
Do not connect the live domain or invite children until the independent launch requirements in `LAUNCH.md` are implemented, configured, and verified. The local library is not an account-based cloud service. The per-process test quota is not a durable spend limit. An adult-only private preview is not COPPA compliance. No payments are collected here.
