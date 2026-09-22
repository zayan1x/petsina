ALTER TABLE mobile_accounts ADD COLUMN country TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE mobile_accounts ADD COLUMN area TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE mobile_accounts ADD COLUMN time_zone TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
UPDATE mobile_accounts SET country='BR' WHERE country='';
