import {sqliteTable,text,integer,index} from 'drizzle-orm/sqlite-core';
export const platform = sqliteTable('platform',{id:text('id').primaryKey(),ownerId:text('owner_id').notNull()});
export const tenants = sqliteTable('tenants',{id:text('id').primaryKey(),ownerId:text('owner_id').notNull(),name:text('name').notNull(),payload:text('payload').notNull(),revision:integer('revision').notNull().default(1),status:text('status').notNull().default('Ativa')},t=>[index('idx_tenants_owner').on(t.ownerId)]);
export const memberships = sqliteTable('memberships',{id:text('id').primaryKey(),tenantId:text('tenant_id').notNull(),email:text('email').notNull(),role:text('role').notNull(),tutorId:text('tutor_id')},t=>[index('idx_memberships_email').on(t.email)]);
