CREATE TABLE `mobile_firebase_links` (
	`uid` text NOT NULL,
	`tenant_id` text NOT NULL,
	`tutor_id` text NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`uid`, `tenant_id`)
);
--> statement-breakpoint
CREATE INDEX `idx_firebase_tutor` ON `mobile_firebase_links` (`tenant_id`,`tutor_id`);--> statement-breakpoint
CREATE TABLE `mobile_push_devices` (
	`token` text PRIMARY KEY NOT NULL,
	`uid` text NOT NULL,
	`tenant_id` text NOT NULL,
	`tutor_id` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_push_tutor` ON `mobile_push_devices` (`tenant_id`,`tutor_id`);