import {sqliteTable,text,integer,index,uniqueIndex,blob,primaryKey} from 'drizzle-orm/sqlite-core';
export const firebaseLinks=sqliteTable('mobile_firebase_links',{
 uid:text('uid').notNull(),tenantId:text('tenant_id').notNull(),tutorId:text('tutor_id').notNull(),createdAt:integer('created_at').notNull(),
},t=>[primaryKey({columns:[t.uid,t.tenantId]}),index('idx_firebase_tutor').on(t.tenantId,t.tutorId)]);
export const pushDevices=sqliteTable('mobile_push_devices',{
 token:text('token').primaryKey(),uid:text('uid').notNull(),tenantId:text('tenant_id').notNull(),tutorId:text('tutor_id').notNull(),updatedAt:integer('updated_at').notNull(),locale:text('locale').notNull().default('pt'),
},t=>[index('idx_push_tutor').on(t.tenantId,t.tutorId)]);
export const platform = sqliteTable('platform',{id:text('id').primaryKey(),ownerId:text('owner_id').notNull()});
export const tenants = sqliteTable('tenants',{id:text('id').primaryKey(),ownerId:text('owner_id').notNull(),name:text('name').notNull(),payload:text('payload').notNull(),revision:integer('revision').notNull().default(1),status:text('status').notNull().default('Ativa')},t=>[index('idx_tenants_owner').on(t.ownerId)]);
export const integrationApiKeys=sqliteTable('integration_api_keys',{
 id:text('id').primaryKey(),tenantId:text('tenant_id').notNull().references(()=>tenants.id),name:text('name').notNull(),prefix:text('prefix').notNull(),tokenHash:text('token_hash').notNull(),scopes:text('scopes').notNull(),
 createdBy:text('created_by').notNull(),createdAt:integer('created_at').notNull(),expiresAt:integer('expires_at').notNull(),lastUsedAt:integer('last_used_at'),revokedAt:integer('revoked_at'),revokedBy:text('revoked_by'),windowStart:integer('window_start').notNull().default(0),requestCount:integer('request_count').notNull().default(0),
},t=>[uniqueIndex('idx_integration_token_hash').on(t.tokenHash),index('idx_integration_tenant').on(t.tenantId,t.createdAt)]);
export const memberships = sqliteTable('memberships',{id:text('id').primaryKey(),tenantId:text('tenant_id').notNull(),email:text('email').notNull(),role:text('role').notNull(),tutorId:text('tutor_id')},t=>[index('idx_memberships_email').on(t.email)]);
export const mobileAccess = sqliteTable('mobile_access',{
 id:text('id').primaryKey(),tenantId:text('tenant_id').notNull(),tutorId:text('tutor_id').notNull(),
 tokenHash:text('token_hash').notNull().unique(),kind:text('kind').notNull(),
 createdBy:text('created_by').notNull(),createdAt:integer('created_at').notNull(),expiresAt:integer('expires_at').notNull(),
},t=>[index('idx_mobile_access_tutor').on(t.tenantId,t.tutorId)]);
export const staffAccess=sqliteTable('staff_access',{
 id:text('id').primaryKey(),userId:text('user_id').notNull(),email:text('email').notNull(),scope:text('scope').notNull(),
 tokenHash:text('token_hash').notNull().unique(),kind:text('kind').notNull(),createdBy:text('created_by').notNull(),
 createdAt:integer('created_at').notNull(),expiresAt:integer('expires_at').notNull(),
},t=>[index('idx_staff_access_email_scope').on(t.email,t.scope)]);
export const uploads=sqliteTable('uploads',{
 key:text('key').primaryKey(),mime:text('mime').notNull(),name:text('name').notNull(),size:integer('size').notNull(),data:blob('data',{mode:'buffer'}).notNull(),
});
export const mobilePetPreferences=sqliteTable('mobile_pet_preferences',{
 tenantId:text('tenant_id').notNull(),tutorId:text('tutor_id').notNull(),petId:text('pet_id').notNull(),
 food:text('food').notNull().default(''),activities:text('activities').notNull().default(''),personality:text('personality').notNull().default(''),birth:text('birth').notNull().default(''),
},t=>[primaryKey({columns:[t.tenantId,t.tutorId,t.petId]})]);
export const mobileAccounts=sqliteTable('mobile_accounts',{
 uid:text('uid').primaryKey(),email:text('email').notNull(),name:text('name').notNull().default(''),createdAt:integer('created_at').notNull(),updatedAt:integer('updated_at').notNull(),
});
export const mobileAccountPets=sqliteTable('mobile_account_pets',{
 id:text('id').primaryKey(),uid:text('uid').notNull(),name:text('name').notNull(),species:text('species').notNull(),breed:text('breed').notNull(),sex:text('sex').notNull(),photo:text('photo').notNull().default(''),food:text('food').notNull().default(''),activities:text('activities').notNull().default(''),personality:text('personality').notNull().default(''),birth:text('birth').notNull().default(''),createdAt:integer('created_at').notNull(),updatedAt:integer('updated_at').notNull(),
},t=>[index('idx_mobile_account_pets_uid').on(t.uid)]);
export const mobileClinicPetLinks=sqliteTable('mobile_clinic_pet_links',{
 tenantId:text('tenant_id').notNull(),tutorId:text('tutor_id').notNull(),clinicPetId:text('clinic_pet_id').notNull(),accountPetId:text('account_pet_id').notNull(),uid:text('uid').notNull(),createdAt:integer('created_at').notNull(),
},t=>[primaryKey({columns:[t.tenantId,t.clinicPetId]}),uniqueIndex('idx_mobile_clinic_account_pet').on(t.tenantId,t.accountPetId),index('idx_mobile_clinic_tutor').on(t.tenantId,t.tutorId)]);
