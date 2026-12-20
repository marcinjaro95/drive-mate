-- Rollback: ALTER TABLE service_records DROP COLUMN cost;

-- Optional monetary amount for a service record (FR-014). Amounts are implicitly PLN.
-- Nullable: records predating this migration, and records saved without a cost, have no value.
-- RLS policies and table-level grants already cover the new column.
ALTER TABLE service_records
  ADD COLUMN cost numeric(10, 2) DEFAULT NULL CHECK (cost >= 0);
