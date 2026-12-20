# Manual Service Cost Entry — Plan Brief

> Full plan: `context/changes/service-cost-entry/plan.md`

## What & Why

Let a user optionally record how much a service cost when marking a schedule item as done (FR-014, roadmap S-11). It starts the cost history for each car and is the prerequisite for receipt OCR (S-12).

## Starting Point

Service records are created in one place only: the mark-done form in `schedule-view`. The `service_records` table has no cost column, and RLS plus grants are table-level, so a new column inherits data isolation.

## Desired End State

The mark-done form has an optional "Cost" field. Empty saves `NULL`; a value ≥ 0 with at most two decimals is stored. Nothing displays costs yet.

## Key Decisions Made

| Decision          | Choice                                          | Why                                                        | Source |
| ----------------- | ----------------------------------------------- | ---------------------------------------------------------- | ------ |
| Storage           | `numeric(10,2)` nullable, CHECK ≥ 0, no currency | Simplest; PRD has no multi-currency need                   | Plan   |
| Validation        | Optional, ≥ 0, max 2 decimals                   | Matches optional posture of FR-006; zero allowed (warranty) | Plan   |
| Visibility        | Persist only, no new view                       | Display belongs to S-13 / S-14; keeps the slice vertical   | Plan   |
| AI prompt         | Cost excluded                                   | No effect on intervals; avoids sending financial data out  | Plan   |
| Testing           | Vitest (service + component), no new e2e        | Fits existing specs and CI gate                            | Plan   |

## Scope

**In scope:** migration, model type, mark-done form field, unit tests.

**Out of scope:** showing costs, editing costs, OCR, currency, AI prompt, standalone add-record screen, e2e changes.

## Architecture / Approach

Additive nullable column → `ServiceRecord.cost: number | null` → optional form control in `markDoneForm` → passed to `createServiceRecord` (empty becomes `null`, never `0`).

## Phases at a Glance

| Phase                      | What it delivers                                   | Key risk                                                       |
| -------------------------- | -------------------------------------------------- | -------------------------------------------------------------- |
| 1. Schema and data layer   | Migration, model type, service tests               | Required `cost` in `NewServiceRecord` breaks existing fixtures |
| 2. Cost field in the form  | Optional validated input persisted on Mark as done | Two-decimal validation with Angular number inputs; empty ≠ 0   |

**Prerequisites:** S-02 done (it is). Local Supabase running.
**Estimated effort:** ~1–2 sessions across 2 phases.

## Open Risks & Assumptions

- The hosted Supabase migration must land before the frontend that sends `cost`, or inserts fail.
- Amounts are implicitly PLN; adding currency later needs a new migration.

## Success Criteria (Summary)

- A user can mark a service done with or without a cost; both save correctly.
- Invalid amounts are blocked inline; existing records and the AI prompt are unaffected.
- `npm test`, typecheck, Prettier and build are green.
