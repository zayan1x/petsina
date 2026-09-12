CREATE TABLE `mobile_access` (
	`id` text PRIMARY KEY NOT NULL,
	`tenant_id` text NOT NULL,
	`tutor_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`kind` text NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `mobile_access_token_hash_unique` ON `mobile_access` (`token_hash`);--> statement-breakpoint
CREATE INDEX `idx_mobile_access_tutor` ON `mobile_access` (`tenant_id`,`tutor_id`);