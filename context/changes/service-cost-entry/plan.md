# Manual Service Cost Entry Implementation Plan

## Overview

Add an optional `cost` field to service records so a user can record how much a service cost when marking a schedule item as done (FR-014, roadmap S-11). This slice only **captures and persists** the value; showing costs is S-13 (history list) and S-14 (record edit), and OCR prefill is S-12.

## Current State Analysis

- The only place a service record is created is `saveMarkDone()` in `src/app/vehicles/schedule-view/schedule-view.ts:173`, which calls `ServiceRecordService.createServiceRecord()` (`src/app/core/service-records/service-record.service.ts:45`). There is no standalone "add record" screen, so the mark-done form is the single entry point for this slice.
- `service_records` has no cost column (`supabase/migrations/20260604000000_init_schema.sql:59`). Row Level Security policies and table-level grants are per table (`20260613000000_grant_table_permissions.sql`), so a new column inherits isolation with no policy changes.
- `ServiceRecord` / `NewServiceRecord` / `ServiceRecordUpdate` live in `src/app/core/models/service-record.model.ts`; `NewServiceRecord` is `Omit<ServiceRecord, 'id' | 'created_at' | 'updated_at'>`, so any new field on `ServiceRecord` becomes required for creators.
- The AI prompt builder (`src/app/core/ai-schedule/ai-schedule.service.ts:54`) serialises label, date, mileage and notes from records. It reads fields explicitly, so a new column does not leak into the prompt unless added.
- Precedent for an additive nullable column: `20260611000000_add_schedule_item_identity.sql` (with a rollback comment on the first line).
- `lessons.md`: data services throw on error; components catch and set signals. No third pattern.

## Desired End State

When marking a schedule item as done, the user sees an optional "Cost" field. Leaving it empty saves the record with `cost = NULL`; entering a value ≥ 0 with at most two decimals persists it in `service_records.cost`. Existing records are unaffected (`NULL`). Nothing else in the UI changes.

Verify: `npm test` passes; manually mark an item done with a cost and with no cost, and confirm both rows in the local Supabase table.

### Key Discoveries:

- Single creation path: `schedule-view.ts:184` — only one call site to update.
- `NewServiceRecord` derives from `ServiceRecord`, so adding `cost: number | null` forces the existing spec fixtures in `service-record.service.spec.ts` and `schedule-view.spec.ts` to include `cost`.
- Supabase returns `numeric` columns as numbers through PostgREST JSON for `numeric(10,2)` values in range, so the model can type it as `number | null`.

## What We're NOT Doing

- No display of cost anywhere (list = S-13, cost on schedule card, vehicle totals).
- No editing of cost on an existing record (S-14).
- No OCR or receipt attachment (S-12).
- No currency column or multi-currency support; amounts are implicitly PLN and labelled as such in the UI.
- No cost in the AI prompt or in any request to `/api/ai`.
- No standalone "add service record" screen.
- No new e2e test; `e2e/critical-journey.spec.ts` stays unchanged.

## Implementation Approach

Two small phases, bottom-up: schema and data layer first (migration, model type, service test), then the form field wired into the single call site with component tests. The column is nullable with a non-negative CHECK, matching the optional-field posture of FR-014.

## Phase 1: Schema and data layer

### Overview

Add the nullable `cost` column and make the TypeScript model aware of it. After this phase the app still behaves identically; creators simply pass `cost: null`.

### Changes Required:

#### 1. Migration

**File**: `supabase/migrations/20261220000000_add_service_record_cost.sql`

**Intent**: Add an optional monetary amount to each service record, rejecting negative values at the database level.

**Contract**: `ALTER TABLE service_records ADD COLUMN cost numeric(10,2) DEFAULT NULL CHECK (cost >= 0);` First line is a rollback comment (`ALTER TABLE service_records DROP COLUMN cost;`) following the `20260611000000` precedent. No policy or grant changes are needed.

#### 2. Model

**File**: `src/app/core/models/service-record.model.ts`

**Intent**: Represent the new column on the record type.

**Contract**: `ServiceRecord.cost: number | null`. `NewServiceRecord` therefore requires `cost` (callers pass `null` when empty); `ServiceRecordUpdate` automatically allows it as optional.

#### 3. Existing creators and fixtures

**File**: `src/app/vehicles/schedule-view/schedule-view.ts`, `src/app/core/service-records/service-record.service.spec.ts`, `src/app/vehicles/schedule-view/schedule-view.spec.ts`

**Intent**: Keep the project compiling after the type change. In `saveMarkDone()` pass `cost: null` for now (Phase 2 replaces it with the form value); add `cost` to spec fixtures.

**Contract**: No behaviour change in this phase.

#### 4. Service test

**File**: `src/app/core/service-records/service-record.service.spec.ts`

**Intent**: Prove the service forwards the cost to the insert payload and preserves `null`.

**Contract**: Two cases in the existing `createServiceRecord` block — payload with `cost: 49.9` reaches `insert` unchanged (alongside server-stamped `user_id`); payload with `cost: null` reaches `insert` as `null`. Also a boundary case `cost: 0`.

### Success Criteria:

#### Automated Verification:

- Migration applies cleanly on a fresh local database: `npx supabase db reset`
- Typecheck passes: `npx tsc --noEmit -p tsconfig.app.json`
- Unit tests pass: `npm test`
- Prettier check passes: `npx prettier --check .`

#### Manual Verification:

- In local Supabase, `service_records.cost` exists as `numeric(10,2)`, nullable; inserting `-1` is rejected by the CHECK.
- Existing records show `cost = NULL`.

**Implementation Note**: After this phase and its automated checks pass, pause for manual confirmation before Phase 2.

---

## Phase 2: Cost field in the mark-done form

### Overview

Expose the optional cost input in the existing mark-done form and persist it.

### Changes Required:

#### 1. Form control and save payload

**File**: `src/app/vehicles/schedule-view/schedule-view.ts`

**Intent**: Add an optional `cost` control to `markDoneForm` and pass it to `createServiceRecord`; empty input saves `null`.

**Contract**: `cost: [null as number | null, [Validators.min(0), <two-decimals validator>]]`. A two-decimals check (value × 100 is an integer after rounding tolerance) is a small local validator or a `Validators.pattern` on the string form; pick whichever fits Angular's number-input behaviour, but invalid input must mark the control invalid and block `saveMarkDone()` via the existing `markDoneForm.invalid` guard. `openMarkDone()` resets `cost` to `null`. An empty or `NaN` value must be normalised to `null` before the call, never `0`.

#### 2. Template

**File**: `src/app/vehicles/schedule-view/schedule-view.html`

**Intent**: Render a "Cost (PLN, optional)" `mat-form-field` after the mileage field in the existing form, with a `mat-error` for negative or too-precise values.

**Contract**: `<input type="number" matInput formControlName="cost" min="0" step="0.01" />`; same `touched && invalid` error pattern used for the other fields (`schedule-view.html:76-93`).

#### 3. Component tests

**File**: `src/app/vehicles/schedule-view/schedule-view.spec.ts`

**Intent**: Cover the new field's behaviour through `saveMarkDone()`.

**Contract**: Cases — (a) empty cost → `createServiceRecord` receives `cost: null`; (b) `cost = 120.5` → received as `120.5`; (c) `cost = 0` accepted; (d) negative value → form invalid, `createServiceRecord` not called; (e) three decimals → form invalid, not called. Follow the existing mock setup (`ServiceRecordService` mocked with `useValue`; add `createServiceRecord` to the mock where needed).

### Success Criteria:

#### Automated Verification:

- Unit tests pass: `npm test`
- Typecheck passes: `npx tsc --noEmit -p tsconfig.app.json`
- Prettier check passes: `npx prettier --check .`
- Production build succeeds: `npm run build`

#### Manual Verification:

- Mark an item done with a cost (e.g. `199.99`): row in `service_records` has `cost = 199.99`.
- Mark an item done with the cost left empty: row has `cost = NULL` and save succeeds.
- Entering `-5` or `1.234` shows an inline error and blocks Save.
- Form is usable at 375 px width with no horizontal scroll.
- Marking done still offers "Regenerate schedule?" and the regenerated prompt contains no cost (inspect the `/api/ai` request body).

---

## Testing Strategy

### Unit Tests:

- Service: cost forwarded, `null` preserved, `0` boundary, `user_id` still server-stamped.
- Component: empty → `null`, valid decimal, zero, negative blocked, over-precise blocked.

### Integration Tests:

- None added. Existing CI gate (Prettier → typecheck → Vitest → Playwright) must stay green; the e2e critical journey does not fill the optional field and is expected to pass unchanged.

### Manual Testing Steps:

1. `npx supabase db reset`, then `npm start`.
2. Add a car, open the schedule, mark an item done with a cost; check the DB row.
3. Mark another item done without a cost; check `NULL`.
4. Try invalid values and confirm Save is blocked.
5. Check layout at 375 px.

## Performance Considerations

None: one nullable column, no new queries.

## Migration Notes

Additive and reversible (`DROP COLUMN cost`). Existing rows stay `NULL`. Apply to the hosted Supabase project through the normal migration flow before deploying the frontend that sends `cost`, otherwise inserts fail with an unknown-column error.

## References

- Roadmap item: `context/foundation/roadmap.md` (S-11, `service-cost-entry`)
- PRD: `context/foundation/prd.md` FR-014
- Migration precedent: `supabase/migrations/20260611000000_add_schedule_item_identity.sql`
- Lessons: `context/foundation/lessons.md` (error contracts)

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Schema and data layer

#### Automated

- [x] 1.1 Migration applies cleanly on a fresh local database
- [x] 1.2 Typecheck passes
- [x] 1.3 Unit tests pass
- [x] 1.4 Prettier check passes

#### Manual

- [ ] 1.5 `service_records.cost` exists as nullable `numeric(10,2)`; negative insert rejected
- [ ] 1.6 Existing records show `cost = NULL`

### Phase 2: Cost field in the mark-done form

#### Automated

- [ ] 2.1 Unit tests pass
- [ ] 2.2 Typecheck passes
- [ ] 2.3 Prettier check passes
- [ ] 2.4 Production build succeeds

#### Manual

- [ ] 2.5 Mark done with cost persists the value
- [ ] 2.6 Mark done without cost saves `NULL`
- [ ] 2.7 Negative or over-precise values show an error and block Save
- [ ] 2.8 Form usable at 375 px without horizontal scroll
- [ ] 2.9 Regenerate request body to `/api/ai` contains no cost
