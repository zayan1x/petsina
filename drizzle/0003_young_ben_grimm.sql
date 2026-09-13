CREATE TABLE `mobile_pet_preferences` (
	`tenant_id` text NOT NULL,
	`tutor_id` text NOT NULL,
	`pet_id` text NOT NULL,
	`food` text DEFAULT '' NOT NULL,
	`activities` text DEFAULT '' NOT NULL,
	`personality` text DEFAULT '' NOT NULL,
	PRIMARY KEY(`tenant_id`, `tutor_id`, `pet_id`)
);
