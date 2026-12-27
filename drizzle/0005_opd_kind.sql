CREATE TYPE "public"."opd_kind" AS ENUM('opd', 'bps', 'umum');--> statement-breakpoint
ALTER TABLE "opds" ADD COLUMN "kind" "opd_kind" DEFAULT 'opd' NOT NULL;