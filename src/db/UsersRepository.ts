import { and, eq, SQL } from "drizzle-orm";
import { NewUser, User, usersTable } from "./schema.js";
import { BaseRepository } from "./BaseRepository.js";
import { singleton } from "tsyringe";

@singleton()
export class UsersRepository extends BaseRepository<typeof usersTable> {
    async create(data: NewUser): Promise<User[]> {
        return this.drizzle.insert(this.table).values(data).returning();
    }

    async createOrSelect(data: NewUser | User, filters: SQL[]): Promise<User[]> {
        const result = await this.drizzle
            .select()
            .from(usersTable)
            .where(and(...filters));

        if (result.length == 0) return this.create(data as NewUser);
        return result;
    }

    async fromId(id: string): Promise<User[]> {
        return this.drizzle.select().from(usersTable).where(eq(usersTable.id, id));
    }
}
