# Product Specifications

This directory is the entry point for specification-driven development (SDD).

## Source of truth

1. Current repository behavior and tests.
2. `03-API.md` for published API contracts.
3. Approved specifications in this directory.
4. ADRs in the Obsidian vault for decisions and tradeoffs.
5. `04-Pendientes.md` for prioritization.

`docs/agent.md` and `docs/Proyecto_CV_AI_Roadmap_V2_SEO.md` describe the Phase-1 baseline and must not be used as proof of current behavior without checking the sources above.

## Workflow

1. Create a dated specification from `TEMPLATE.md` for a product flow, UI surface, API, persistence, payment, or authentication change.
2. Confirm the scope and acceptance criteria with the user before implementation.
3. Implement only the approved scope and add or update automated tests where behavior can be tested.
4. Verify each acceptance criterion, including a physical-device check for mobile changes that affect browser chrome, keyboard, safe areas, Clerk, upload, or touch interactions.
5. Record the verification result in the specification, update the vault, and run `npm run check` before a commit.

Small isolated fixes may skip a new specification only when they do not alter behavior, claims, contracts, or interaction design. Record why in the session note.
