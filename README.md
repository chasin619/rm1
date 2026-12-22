# RealMind AI Creator

A new repository for a **private, adult-only evaluation** of a real AI game creation app, separate from the old RealMind Academy. No prebuilt game templates: interview and game generation call OpenAI from the server and generated games run in an isolated browser iframe.

## Deploy on Vercel
1. Import this repository as a new project. Select the Other framework preset.
2. Add server environment variables in Vercel, not GitHub:
   - `OPENAI_API_KEY`: your OpenAI API key.
   - `REALMIND_PREVIEW_PASSWORD`: strong unique password, at least 16 characters.
   - Optional `OPENAI_MODEL`: defaults to `gpt-4.1-mini`; use an available compatible model.
3. Deploy. The app is protected by mandatory HTTP Basic Authentication; use username `realmind` and the preview password. HTTPS is required outside local development.
4. Verify the AI connected indicator, interview answers, two different games, revisions, refresh, exports and safe error behavior. Then consider deployment to your own domain.

Run `npm test` to execute automated tests. Provider tests use mocked responses. Live AI, model availability and deployment have not yet been tested.

## Not ready for children or commercial launch
Before allowing children or charging customers, implement and independently verify adult-managed accounts and age-appropriate parental consent, privacy and retention/deletion policies, moderation and abuse prevention, persistent quotas and spend limits, payment entitlements, and stronger generated-code review and browser security controls. The current prototype requires owner authentication and does not collect child profiles or process payments. Don't enter children's personal information in the evaluation. No API keys or passwords belong in GitHub.
