import "reflect-metadata";
import { afterEach, beforeEach, describe, it } from "node:test";
import { container } from "tsyringe";
import { DrizzleConnection } from "./BaseRepository.js";
import { UsersRepository } from "./UsersRepository.js";
import { usersTable, User } from "./schema.js";
import { migrate } from "drizzle-orm/libsql/migrator";
import { drizzle } from "drizzle-orm/libsql";
import assert from "node:assert";
import { eq, SQL } from "drizzle-orm";

const DATABASE_URL = process.env.NODE_ENV! === "test" ? ":memory:" : process.env.DB_FILE_NAME!;

const db = drizzle(DATABASE_URL, { logger: true });

async function startDatabase() {
    container.register<DrizzleConnection>("drizzle", {
        useValue: db
    });

    container.register<UsersRepository>(UsersRepository, {
        useValue: new UsersRepository(usersTable)
    });

    await migrate(db, { migrationsFolder: "./drizzle/" });
}

async function resetDatabase() {
    await db.run("PRAGMA foreign_keys = OFF; DELETE FROM `users_table`; PRAGMA foreign_keys = ON;");
}

beforeEach(startDatabase);
afterEach(resetDatabase);

describe("create user and find by id", () => {
    const user: User = {
        id: "123456",
        balance: 0,
        xp: 100,
        bumps: 0,
        vip: 0,
        vip_until: null,
        last_bump: null
    };

    it("create user", async () => {
        const repo: UsersRepository = container.resolve(UsersRepository);
        const results = await repo.create(user);
        assert.deepEqual(results[0], user);
    });

    it("find user by id", async () => {
        const repo: UsersRepository = container.resolve(UsersRepository);
        const results = await repo.fromId(user.id);
        assert.deepEqual(results[0], user);
    });

    it("create already existing user", async () => {
        const repo: UsersRepository = container.resolve(UsersRepository);

        assert.rejects(async () => {
            await repo.create(user);
        });
    });

    it("find unexisting user", async () => {
        const repo: UsersRepository = container.resolve(UsersRepository);
        const results = await repo.fromId("1234");
        assert.deepStrictEqual(results, []);
    });
});

describe("create and select user using createOrSelect", () => {
    const user: User = {
        id: "1234567",
        balance: 123,
        xp: 1000,
        bumps: 0,
        vip: 0,
        vip_until: null,
        last_bump: null
    };

    const filters: SQL[] = [
        eq(usersTable.id, user.id),
        eq(usersTable.balance, user.balance),
        eq(usersTable.xp, user.xp)
    ];

    it("createOrSelect unexisting user", async () => {
        const repo: UsersRepository = container.resolve(UsersRepository);

        const results = await repo.createOrSelect(user, filters);
        assert.deepEqual(results[0], user);
    });

    it("find user by id", async () => {
        const repo: UsersRepository = container.resolve(UsersRepository);
        const results = await repo.fromId(user.id);
        assert.deepEqual(results[0], user);
    });

    it("createOrSelect existing user", async () => {
        const repo: UsersRepository = container.resolve(UsersRepository);
        const results = await repo.createOrSelect(user, filters);
        assert.deepEqual(results[0], user);
    });
});
