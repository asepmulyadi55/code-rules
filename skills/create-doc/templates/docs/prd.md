<!-- Template. Facts from the owner and the code only; an unknown is TODO(owner): <question>.
     Describe what the product does, not how the code does it (that is architecture.md). -->

# Product requirements

## Purpose

{{The problem, for whom, and what is better once this exists. Three or four sentences.}}

## Users and roles

| Role | Who | Can do |
|---|---|---|
| {{Admin}} | {{...}} | {{...}} |

## Scope

### In scope

| Area | What the user can do | Status |
|---|---|---|
| {{Payments}} | {{Record a payment, approve it, export the month}} | {{Live / In progress / Planned}} |

### Out of scope (decided, not forgotten)

- {{What this product will not do, and why. This stops an agent from "helpfully" adding it.}}

## Features

### {{Feature name}}

- **Who:** {{role}}
- **What:** {{behaviour in the user's words}}
- **Rules:** {{each business rule on its own line; these become domain tests}}
- **Not:** {{the edge that was decided against}}

## Non-functional requirements

| Need | Target |
|---|---|
| Languages | {{id, en}} |
| Devices | {{phone and desktop}} |
| Availability, backups | {{...}} |
| Data kept for | {{retention per kind of data}} |
| Privacy | {{which personal data, why it is needed}} |

## Open questions

- TODO(owner): {{question}}
