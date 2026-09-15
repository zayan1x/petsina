CREATE TABLE `mobile_accounts` (
	`uid` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `mobile_account_pets` (
	`id` text PRIMARY KEY NOT NULL,
	`uid` text NOT NULL,
	`name` text NOT NULL,
	`species` text NOT NULL,
	`breed` text NOT NULL,
	`sex` text NOT NULL,
	`photo` text DEFAULT '' NOT NULL,
	`food` text DEFAULT '' NOT NULL,
	`activities` text DEFAULT '' NOT NULL,
	`personality` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_mobile_account_pets_uid` ON `mobile_account_pets` (`uid`);
