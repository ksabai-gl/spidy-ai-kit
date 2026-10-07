# Developer Pre-Requisite Notes — Before Handing a Ticket to AI IDE

**Purpose:** This document sits alongside the JIRA ticket, not instead of it. It captures what you, the developer, already know or assume before implementation starts — so the AI (or any teammate) isn't guessing at context you already have in your head.

**How to fill this out:** Be specific — name real files, real components, real services. Where you're not fully certain, say so explicitly by starting the line with **"I assume..."** — this creates a clear trail the reviewer (or the AI) can challenge before code gets written, instead of a wrong guess baked silently into the implementation.

Copy-paste the below section once it is ready, and dod not miss tro add all the supporting docuemnst as attchments (UX/UI , any diagrams , flowcharts, api designs, etc)

---

## Ticket Reference
- JIRA ID / Link:
- Title:
- Description (With scope, Acceptance criteria, Definition of Done etc);

---

## What I Already Know (Developer Notes)
*Example: This feature is very similar to the existing so-and-so feature. The frontend logic for that lives in `xyz.tsx`. It calls the [X] BFF service and caches the value client-side.*

>

## UI / UX Reference (Figma / Any Other UX/UX Reference)
*Example: Share the UX/UI as an attachment alongside the JIRA card details.*

>

## Related Services (Developer Notes)
*Example: I assume this feature needs to access [service name] — this is already integrated, see the TanStack Query reference [link]. Try not to re-fetch if it already exists in the store; let's reuse the same call.*

>

## Files Likely to Change (Developer Notes)
*Example: Since this is a new feature, I assume we don't have an existing frontend component to reuse here — we'll create a new folder under `src/dashboard`.*

>

## Existing Similar Features
*Example: I assume this feature is very similar to the ABC feature we developed. Details/reference can be found in commit [commit ID] — we can use this as a reference.*

>

## Technical Constraints (Developer Notes)
*Example: I assume we can reuse the existing store value, with no need to create a duplicate state or call another API for this.*

>

## Data Flow (Developer Notes)
*Example: User opens page (UI) → Questions loaded (which service returns the list of questions) → details of empty state / no-questions UI → loading state → error handling if the service returns an error → retry option, etc.*

>

## Edge Cases (Developer Notes)
*Example: If the API fails, what does the user see? Is there a retry option in the UI? If too many questions are returned, how do we improve loading speed? Etc. — detailed notes from the developer.*

>

## Reuse / DRY Opportunities (Developer Notes)
*Example: I assume this feature can reuse `abcd.tsx` to list the questions, or `xyz.tsx` for the empty state. Check if these can be reused — do not customize these components, as they're referenced in other production UI, and changes to the original files could break the existing UI. Reuse if possible; otherwise create a new component.*

>

## Supporting Artifacts (Developer Notes)
*Example: Attach all supporting artifacts or details required for this task.*

>

---

## ⚠️ Approval Gate — Read Before Starting

> Start by restating your understanding of the task and the plan **before writing any code**. Create a detailed planning document (a `.md` file) covering the approach, verification, and testing plan.
>
> **Do not make any code changes until this plan is explicitly approved.** Flag anything in this document that changes your approach or that you're uncertain about.
