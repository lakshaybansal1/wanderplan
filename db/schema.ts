import { sqliteTable,text,integer,index } from 'drizzle-orm/sqlite-core'
export const rooms=sqliteTable('rooms',{id:text('id').primaryKey(),owner:text('owner').notNull(),plan:text('plan').notNull()})
export const messages=sqliteTable('messages',{id:integer('id').primaryKey({autoIncrement:true}),room:text('room').notNull().references(()=>rooms.id,{onDelete:'cascade'}),sender:text('sender').notNull(),body:text('body').notNull(),sent:integer('sent').notNull()},t=>[index('room_time').on(t.room,t.id)])
