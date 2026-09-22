ALTER TABLE mobile_accounts ADD COLUMN locale TEXT NOT NULL DEFAULT 'en';
--> statement-breakpoint
UPDATE mobile_accounts SET locale=COALESCE((SELECT locale FROM mobile_push_devices WHERE mobile_push_devices.uid=mobile_accounts.uid ORDER BY updated_at DESC LIMIT 1),'en');
--> statement-breakpoint
UPDATE mobile_accounts SET locale='en' WHERE locale NOT IN ('pt','en','es');
