# [<PRODUCT>] <Feature Title> [SDR] [<YYYY-MM>]

> **SDR template** aligned with iCIMS Solution Design Record structure  
> (reference: [Confluence SDR example](https://confluence.icimslabs.net/pages/viewpage.action?pageId=391101008)).  
> Fill every section. Mark unknowns `[INFERRED — CONFIRM]`. Do not invent APIs, tables, or services.

| Date | Event |
|------|--------|
| <YYYY-MM-DD> | Initial creation of artifacts and research. Author: \<name\> |

---

## Table of contents

- [Agenda](#agenda)
- [Goal](#goal)
- [Overview](#overview)
- [Open Questions](#open-questions)
- [Non-functional KPIs and Goals](#non-functional-kpis-and-goals)
- [C4 Diagrams](#c4-diagrams)
- [Dependencies](#dependencies)
- [Database](#database)
- [Interaction Patterns](#interaction-patterns)
- [Test Strategy and Approach](#test-strategy-and-approach)

---

## Agenda

- Goal
- Overview
- Open Questions
- Interaction Patterns
- Upstream/Downstream Dependencies
- Test Strategy & Approach
- Non-functional Business KPIs and Goals
- C4 Diagrams

---

## Goal

### Do we know:

- [ ] User Experience Persona Journeys and API Interactions?
- [ ] Technology Decisions?
- [ ] How to Deploy?
- [ ] HA/DR Plan?
- [ ] Dependencies (Upstream/Downstream)?
- [ ] Test Strategy & Approach?

---

## Overview

**Status:** PENDING | IN REVIEW | APPROVED

**References:**

- Product Requirements: \<PRD / Jira epic link\>
- Related tickets: \<Jira IDs\>

### Problem Statement or Press Release

\<Short press-release style outcome for stakeholders\>

### Problem Statement

\<Current state, gap, and desired outcome\>

#### Scope

| Area | In scope | Out of scope |
|------|----------|--------------|
| … | … | … |

#### Channels

- \<e.g. Direct Email, Campaign Email, Invite to Apply\>

#### Functionality

- \<Bullet list of functional capabilities for this release\>

### Brief

\<2–4 sentence plain-language summary of the solution\>

### Ingredients

| Layer | Change |
|-------|--------|
| SPA / BFF | \<what changes\> |
| Backend / services | \<what changes\> |
| Persistent storage | \<DB / queues / other\> |
| Config / flags | \<feature flags, Config Czar, etc.\> |

---

## Open Questions

| # | Question | Answer / decision |
|---|----------|-------------------|
| 1 | … | … |

---

## Non-functional KPIs and Goals

**Business KPIs / Goals (SMART)**

- How is adoption measured? \<…\>
- How do you know the solution is providing value? \<…\>

**Non-functional KPIs**

| Dimension | Target | Notes |
|-----------|--------|-------|
| Load | \<throughput / users\> | |
| Availability | \<e.g. 99.99%\> | |
| Reliability | \<e.g. error rate\> | |
| Performance | \<e.g. p95 latency\> | |

---

## C4 Diagrams

> Prefer **Mermaid** in markdown (Confluence: paste as Mermaid or replace with draw.io). Include at least one Context/Container view and call out walkthroughs for each major component.

### Architecture Overview

```mermaid
C4Context
    title System Context — <Feature>
    Person(user, "User", "Recruiter / Admin")
    System(spa, "<SPA>", "UI")
    System_Ext(deps, "Upstream services", "…")
    Rel(user, spa, "Uses")
    Rel(spa, deps, "Calls")
```

```mermaid
flowchart LR
  User --> SPA
  SPA --> BFF
  BFF --> ServiceA
  BFF --> ServiceB
  ServiceA --> DB[(DB)]
```

#### Top-Level Plan

- \<How the request enters the system\>
- \<Which backend APIs participate\>

#### Detailed Walkthrough

##### \<Component A\>

- \<Responsibilities and data touched\>

##### \<Component B\>

- \<Responsibilities and data touched\>

---

## Dependencies

#### Upstream Dependencies

> Who do you depend upon?

| Dependency | Why needed |
|------------|------------|
| … | … |

#### Downstream Dependencies

> Who depends on you?

| Consumer | How they depend |
|----------|-----------------|
| … | … |

---

## Database

| Service Name | Table Name | Add / Change Columns | Description |
|--------------|------------|----------------------|-------------|
| … | … | … | … |

### Fields and Column mapping

| Field Name | Table Column |
|------------|--------------|
| … | … |

### DDL / migration notes

```sql
-- Paste CREATE/ALTER statements or link to migration PR
```

---

## Interaction Patterns

### UX Persona Journeys

\<Intro: how users start and what they configure\>

#### \<Journey 1 — e.g. Create Campaign\>

- Steps: …
- Source / inputs: …
- Fallback if optional fields missing: …

#### \<Journey 2\>

- Steps: …

### Sequence Diagrams

#### \<Flow 1\>

```mermaid
sequenceDiagram
  actor User
  participant SPA
  participant BFF
  participant Service
  User->>SPA: Action
  SPA->>BFF: API
  BFF->>Service: Call
  Service-->>BFF: Result
  BFF-->>SPA: Response
```

#### \<Flow 2\>

```mermaid
sequenceDiagram
  actor User
  participant SPA
  participant BFF
  User->>SPA: Action
  SPA->>BFF: API
```

### APIs

#### \<ResourceName\>

| S.No | Service Name | API | Method | Request | Response |
|------|--------------|-----|--------|---------|----------|
| 1 | … | `/path` | POST | … | … |

**API governance checklist**

- Do any APIs provide access to and/or allow manipulation of customer/tenant-owned information? (yes/no) — \<\>
- If yes, do any APIs allow access without explicit tenant ID? (yes/no) — \<\>
- If yes, how does the solution prevent inadvertent cross-tenant access? — \<\>
- Do the APIs utilize IAM service-to-service authentication? (yes/no) — \<\>
- Are the APIs exposed to external consumers (partners/customers)? (yes/no) — \<\>
- If yes, are they exposed through an API Gateway (e.g. Apigee)? (yes/no) — \<\>

### Privacy and Security

- New/additional cookies on users' browsers? (yes/no) — \<\>
- New/additional 3rd-party functionality that drops cookies? (yes/no) — \<\>
- Privacy by Design Review necessary? (yes/no) — \<\>
- Security by Design Review required? (yes/no) — \<\>

### Reporting and Analytics

- Will this break existing analytics (schema / business logic)? (yes/no/not sure) — \<\>
- Does the solution manage information needing reporting/analytics? (yes/no) — \<\>
- Access controls for that information? (yes/no) — \<\>
- Transmit to data warehouse / lake? (yes/no) — \<\>
- Additional information from other apps/services needed? (yes/no) — \<\>

### Data Management and Decommissioning

- Manage information that is contractually customer data? (yes/no) — \<\>
- Capability to extract customer data to S3 (or equivalent)? (yes/no) — \<\>
- Capability to purge customer data? (yes/no) — \<\>
- Capability to extract and move customer data to another region? (yes/no) — \<\>

### Test Strategy and Approach

- Exceptions/limitations vs iCIMS Test Strategy? — \<\>
- Overall E2E test plan:
  - Unit / Integration: \<\>
  - E2E: \<\>
  - Manual: \<\>
- Regularly testing in develop and staging? (yes/no) — \<\>
- Production region-based deployment (US / EU / CA) test plans identified? — \<\>
- Downstream and/or upstream dependencies for testing: \<\>
- Holistic load test required given solution complexity? (yes/no) — \<\>

### Cloud Provider Support

**Cloud Provider Agnostic?**

- [ ] Not at all (requires cloud-specific resources)
- [ ] Somewhat (standard resources + some cloud-specific)
- [ ] Completely (abstractions / no cloud-specific)

**Expected Cloud Provider(s):**

- [ ] AWS
- [ ] Azure
- [ ] GCP
- [ ] Other: \<\>
