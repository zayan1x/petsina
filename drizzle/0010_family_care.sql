ALTER TABLE mobile_account_pets ADD COLUMN food_restrictions TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
CREATE TABLE mobile_pet_family (pet_id TEXT NOT NULL, owner_uid TEXT NOT NULL, member_uid TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'caregiver', created_at INTEGER NOT NULL, PRIMARY KEY (pet_id,member_uid));
--> statement-breakpoint
CREATE INDEX idx_mobile_family_member ON mobile_pet_family(member_uid,pet_id);
--> statement-breakpoint
CREATE TABLE mobile_family_invites (id TEXT PRIMARY KEY NOT NULL, pet_id TEXT NOT NULL, owner_uid TEXT NOT NULL, token_hash TEXT NOT NULL UNIQUE, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, redeemed_at INTEGER);
--> statement-breakpoint
CREATE TABLE mobile_care_routines (id TEXT PRIMARY KEY NOT NULL, pet_id TEXT NOT NULL, owner_uid TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, time TEXT NOT NULL, brand TEXT NOT NULL DEFAULT '', quantity TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '', enabled INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX idx_mobile_routines_pet ON mobile_care_routines(pet_id,enabled);
--> statement-breakpoint
CREATE TABLE mobile_care_completions (id TEXT PRIMARY KEY NOT NULL, routine_id TEXT NOT NULL, pet_id TEXT NOT NULL, care_date TEXT NOT NULL, completed_by TEXT NOT NULL, completed_at INTEGER NOT NULL, UNIQUE(routine_id,care_date));
--> statement-breakpoint
CREATE INDEX idx_mobile_completions_pet ON mobile_care_completions(pet_id,care_date);
--> statement-breakpoint
CREATE TABLE mobile_pet_memories (id TEXT PRIMARY KEY NOT NULL, pet_id TEXT NOT NULL, owner_uid TEXT NOT NULL, creator_uid TEXT NOT NULL, title TEXT NOT NULL, kind TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', photo TEXT NOT NULL, memory_date TEXT NOT NULL, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX idx_mobile_memories_pet ON mobile_pet_memories(pet_id,memory_date);
