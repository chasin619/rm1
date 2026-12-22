# RealMind Game Lab: release acceptance gates

The course experience is intentionally separate from the existing RealMind website. The first sellable offering should remain narrow: a self-paced first-game course, not a general AI chat service.

## Product acceptance (adult evaluation)
- Three adaptive questions (or a learner-written idea) produce an actual game blueprint, including a decision the learner makes.
- The first playable version uses the selected rule. A generated result cannot be treated as ready until its isolated player loads.
- Learner tests controls, score/goal, and restart; predicts a change; generates an upgraded working version, compares versions and retains the original.
- Learner completes practice questions and reflection, earns a completion badge, and downloads a game and progress report.
- Verify desktop and mobile; refresh/reopen; no dead buttons; retry failures; isolation; no secrets in client code or repository.
- Adult testers use non-identifying fictional ideas only.

## Required before accepting customers
1. Create a separate production database, parent account/authentication project, and deployment environment. Keep the adult-only evaluation deployment separate.
2. Obtain a qualified privacy/compliance review, including COPPA for U.S. children under 13, California applicable requirements, and the current AI provider terms. Integrate a verifiable parental consent workflow appropriate for the data actually collected, not a self-attestation checkbox. Provide clear online/direct notice and a retention/deletion policy. Gate child workspace access on verified consent. See [FTC's current business compliance guide](https://www.ftc.gov/business-guidance/resources/childrens-online-privacy-protection-rule-six-step-compliance-plan-your-business).
3. Implement parent-controlled child spaces with non-identifying nicknames, encrypted authenticated project persistence, per-record authorization, parent access/review, data deletion and export, retention enforcement, and verified revocation. No ads, behavioral trackers, public profiles or user-to-user messages. Avoid soliciting personal data.
4. Establish a dedicated API project with durable atomic daily/monthly request and spend caps, bounded per-account credits, abuse prevention, enforceable provider settings and data-processing terms. Current test quota resets with server instances. Review the typed AI game specification, deterministic compiler, and isolated preview with a security specialist, including malformed input, network/navigation, resource exhaustion, prompt injection and unsafe content. Browser sandbox and typed compilation are defense in depth, not a guarantee.
5. Use Stripe test mode for one-time course checkout from the parent area. Keep payment entirely outside the child flow. Verify server-side checkout session creation, signed/idempotent webhooks, entitlements, refunds/revocation, and parents' billing UI before switching live; choose price and refund terms with the owner. No checkout in this evaluation.
6. After launch gates and legal review are satisfied, connect the desired domain. Keep existing project live until authorized cutover; smoke-test deployment, checkout, consent, lesson, project recovery and deletion.

## Proposed first offer (not configured or advertised)
One self-paced Create Your First Game with AI course with clear completion outcome. One-time payment, no ongoing subscription required for the initial version. Validate price and AI cost per complete course before commercial launch.
