BEGIN;

ALTER TABLE "restaurants" ADD COLUMN "is_demo" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "orders" ADD COLUMN "completed_at" TIMESTAMP(3);

-- Identify existing seeds by their dedicated owner accounts, even if a profile was renamed.
UPDATE "restaurants" AS restaurant
SET "is_demo" = true
FROM "users" AS owner
WHERE owner."restaurant_id" = restaurant."id"
  AND owner."role" = 'admin'
  AND owner."name" = 'QuickBite Demo Owner'
  AND owner."email" ~ '^quickbite-demo-[0-9]{2}@example[.]test$';

-- The status update was the last order write for rows still marked completed.
UPDATE "orders" SET "completed_at" = "updated_at" WHERE "status" = 'COMPLETED';

CREATE INDEX "orders_completed_at_restaurant_id_idx" ON "orders"("completed_at", "restaurant_id");

-- Keep the timestamp and status in sync in the same row update, including under concurrent writes.
CREATE FUNCTION track_order_completion() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."status" = 'COMPLETED' THEN
    IF TG_OP = 'UPDATE' THEN
      IF OLD."status" = 'COMPLETED' THEN
        NEW."completed_at" := OLD."completed_at";
        RETURN NEW;
      END IF;
    END IF;
    NEW."completed_at" := statement_timestamp() AT TIME ZONE 'UTC';
  ELSIF NEW."status" = 'ARCHIVED' AND TG_OP = 'UPDATE' THEN
    NEW."completed_at" := OLD."completed_at";
  ELSE
    NEW."completed_at" := NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER orders_track_completion
BEFORE INSERT OR UPDATE OF "status" ON "orders"
FOR EACH ROW EXECUTE FUNCTION track_order_completion();

COMMIT;
