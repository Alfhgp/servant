import { sqliteTable, text, int } from "drizzle-orm/sqlite-core";
import { timestamp, pgTable } from "drizzle-orm/pg-core";

export const usersTable = sqliteTable("users", {
    id: text().primaryKey().unique(),
    balance: int().notNull(),
    xp: int().notNull(),
    vip: int().notNull(),
    vip_until: timestamp(),
    last_bump: timestamp(),
    bumps: int().notNull()

});

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;
