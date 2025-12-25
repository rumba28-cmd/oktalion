-- Enable extension required for GiST constraints on scalar types
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Add generated range column (serviceStartsAt..bufferEndsAt)
ALTER TABLE "Order"
ADD COLUMN IF NOT EXISTS "serviceRange" tsrange
GENERATED ALWAYS AS (tsrange("serviceStartsAt", "bufferEndsAt", '[)')) STORED;

-- Exclude overlapping ranges for active reservations
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'order_no_overlap_active'
  ) THEN
    ALTER TABLE "Order"
    ADD CONSTRAINT order_no_overlap_active
    EXCLUDE USING gist ("serviceRange" WITH &&)
    WHERE (status IN ('pending_payment', 'paid'));
  END IF;
END $$;