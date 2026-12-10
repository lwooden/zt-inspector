ALTER TABLE "capabilities" ADD COLUMN "post_adjudication_desc" text DEFAULT '' NOT NULL;--> statement-breakpoint
UPDATE "capabilities" SET "post_adjudication_desc" = "definition" WHERE "post_adjudication_desc" = '';
