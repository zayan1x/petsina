CREATE TABLE `staff_access` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`email` text NOT NULL,
	`scope` text NOT NULL,
	`token_hash` text NOT NULL,
	`kind` text NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `staff_access_token_hash_unique` ON `staff_access` (`token_hash`);--> statement-breakpoint
CREATE INDEX `idx_staff_access_email_scope` ON `staff_access` (`email`,`scope`);--> statement-breakpoint
CREATE TABLE `uploads` (
	`key` text PRIMARY KEY NOT NULL,
	`mime` text NOT NULL,
	`name` text NOT NULL,
	`size` integer NOT NULL,
	`data` blob NOT NULL
);
