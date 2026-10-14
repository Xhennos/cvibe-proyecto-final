# YYYY-MM-DD — Feature or Fix Name

## Status

Draft | Approved | Implemented | Verified

- Approved by: user/authority, date, approval reference and exact authorized scope.
- Draft permits no implementation. Approved permits only the recorded scope; approve extensions before extra edits.
- Implemented records completed edits, not verification or publication. Verified requires evidence for every required criterion on the stated snapshot/environment; missing evidence remains pending.
- Read-only baseline verification may identify the current contract/source instead of creating a retroactive spec. Behavior changes require approval.

## User Outcome

What the user can do or understand after this change.

## Scope

- Routes and components affected.
- Real data, capabilities, and claims shown to the user.
- Literal writable files, read-only dependencies, preexisting changes and exclusive owners/resources.

## Non-Goals

- Explicitly excluded behavior and future ideas.

## Acceptance Criteria

- Observable functional behavior.
- Empty, loading, success, and error states where applicable.
- Accessibility requirements: keyboard, focus, announcements, and target size where relevant.
- Responsive requirements with target viewport sizes.

## Verification

- Automated checks and tests.
- Browser/device matrix, including physical-device evidence when required.
- API contract and documentation updates, if applicable.
- Criterion-by-criterion result, evidence reference, verifier and date; distinguish passed, blocked, pending and not applicable with reason.
- Snapshot manifest: HEAD, literal files including untracked, content fingerprints for explicitly allowed nonsensitive files only, build identity when applicable, environment and target without secrets or personal data. Relevant changes invalidate affected review/gate evidence.
- Applicable gate: product checks or OpenCode parser/agents/permissions/whitespace for agent/configuration-only changes; no Next.js build for configuration alone.
- Independent review and rounds (maximum two); escalated blocker, owner, corrective scope and pending checks. A writer's self-check is not independent review.
- On error/timeout, confirm operations stopped, inspect partial work and transfer ownership explicitly before substitution.
- Release authorization and evidence, only if requested: literal scope, remote/ref/project, mandatory preview/production target, outgoing commits and CI/autodeploy effects, SHA, optional authorized literal tag, deployment ID/URL/aliases and partial failures. Publication does not set Verified.

## Decision Record

Link the relevant ADR or explain why no ADR is needed.
