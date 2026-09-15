CREATE TABLE `mobile_clinic_pet_links` (
	`tenant_id` text NOT NULL,
	`tutor_id` text NOT NULL,
	`clinic_pet_id` text NOT NULL,
	`account_pet_id` text NOT NULL,
	`uid` text NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`tenant_id`, `clinic_pet_id`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_mobile_clinic_account_pet` ON `mobile_clinic_pet_links` (`tenant_id`,`account_pet_id`);--> statement-breakpoint
CREATE INDEX `idx_mobile_clinic_tutor` ON `mobile_clinic_pet_links` (`tenant_id`,`tutor_id`);
