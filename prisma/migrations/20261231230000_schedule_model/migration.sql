CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE "BookingStatus" AS ENUM ('CONFIRMED', 'CANCELLED');

CREATE TABLE "OpeningHours" (
    "barbershopId" TEXT NOT NULL,
    "weekday" SMALLINT NOT NULL,
    "opensAtMinutes" SMALLINT NOT NULL,
    "closesAtMinutes" SMALLINT NOT NULL,

    CONSTRAINT "OpeningHours_pkey" PRIMARY KEY ("barbershopId","weekday"),
    CONSTRAINT "OpeningHours_weekday_check" CHECK ("weekday" BETWEEN 0 AND 6),
    CONSTRAINT "OpeningHours_period_check" CHECK ("opensAtMinutes" >= 0 AND "opensAtMinutes" < "closesAtMinutes" AND "closesAtMinutes" <= 1440)
);

CREATE TABLE "Professional" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "barbershopId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Professional_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "OpeningHours" ADD CONSTRAINT "OpeningHours_barbershopId_fkey" FOREIGN KEY ("barbershopId") REFERENCES "Barbershop"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Professional" ADD CONSTRAINT "Professional_barbershopId_fkey" FOREIGN KEY ("barbershopId") REFERENCES "Barbershop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "OpeningHours" ("barbershopId", "weekday", "opensAtMinutes", "closesAtMinutes")
SELECT "id", "weekday", 480, 1110 FROM "Barbershop" CROSS JOIN generate_series(0, 6) AS "weekday";

INSERT INTO "Professional" ("id", "name", "barbershopId", "updatedAt")
SELECT gen_random_uuid(), 'Equipe', "id", CURRENT_TIMESTAMP FROM "Barbershop";

ALTER TABLE "BarbershopService" ADD COLUMN "durationInMinutes" SMALLINT NOT NULL DEFAULT 30;
ALTER TABLE "BarbershopService" ADD CONSTRAINT "BarbershopService_duration_check" CHECK ("durationInMinutes" > 0);

ALTER TABLE "Booking"
    ADD COLUMN "endsAt" TIMESTAMP(3),
    ADD COLUMN "professionalId" TEXT,
    ADD COLUMN "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED';

UPDATE "Booking"
SET "endsAt" = "Booking"."date" + make_interval(mins => "BarbershopService"."durationInMinutes"),
    "professionalId" = "Professional"."id"
FROM "BarbershopService"
JOIN "Professional" ON "Professional"."barbershopId" = "BarbershopService"."barbershopId"
WHERE "BarbershopService"."id" = "Booking"."serviceId";

ALTER TABLE "Booking"
    ALTER COLUMN "endsAt" SET NOT NULL,
    ALTER COLUMN "professionalId" SET NOT NULL;

ALTER TABLE "Booking" ADD CONSTRAINT "Booking_professionalId_fkey" FOREIGN KEY ("professionalId") REFERENCES "Professional"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_period_check" CHECK ("date" < "endsAt");
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_no_overlap" EXCLUDE USING gist ("professionalId" WITH =, tsrange("date", "endsAt") WITH &&) WHERE ("status" <> 'CANCELLED');

CREATE FUNCTION fill_booking_schedule() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    SELECT COALESCE(NEW."endsAt", NEW."date" + make_interval(mins => service."durationInMinutes")),
           COALESCE(NEW."professionalId", professional."id")
    INTO NEW."endsAt", NEW."professionalId"
    FROM "BarbershopService" service
    JOIN "Professional" professional ON professional."barbershopId" = service."barbershopId"
    WHERE service."id" = NEW."serviceId"
    LIMIT 1;
    RETURN NEW;
END;
$$;

CREATE TRIGGER fill_booking_schedule BEFORE INSERT ON "Booking"
FOR EACH ROW WHEN (NEW."endsAt" IS NULL OR NEW."professionalId" IS NULL)
EXECUTE FUNCTION fill_booking_schedule();

CREATE INDEX "Professional_barbershopId_idx" ON "Professional"("barbershopId");
CREATE INDEX "BarbershopService_barbershopId_idx" ON "BarbershopService"("barbershopId");
CREATE INDEX "Booking_userId_date_idx" ON "Booking"("userId", "date");
CREATE INDEX "Booking_serviceId_idx" ON "Booking"("serviceId");
CREATE INDEX "Booking_date_idx" ON "Booking"("date");
CREATE INDEX "accounts_user_id_idx" ON "accounts"("user_id");
CREATE INDEX "sessions_user_id_idx" ON "sessions"("user_id");
