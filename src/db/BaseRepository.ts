import { type Client } from "@libsql/client";
import { LibSQLDatabase } from "drizzle-orm/libsql";
import { InferInsertModel, InferSelectModel, SQL } from "drizzle-orm";
import { SQLiteTable, TableConfig } from "drizzle-orm/sqlite-core";
import { container } from "tsyringe";

export type DrizzleConnection = LibSQLDatabase<Record<string, never>> & {
    $client: Client;
};

export abstract class BaseRepository<TTable extends SQLiteTable<TableConfig>> {
    protected table: TTable;
    protected drizzle: DrizzleConnection;

    constructor(table: TTable) {
        this.table = table;
        this.drizzle = container.resolve("drizzle");
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    async create(data: InferInsertModel<TTable>): Promise<InferSelectModel<TTable>[]> {
        throw new Error("Method not implemented.");
    }

    async createOrSelect(
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        data: InferInsertModel<TTable> | InferSelectModel<TTable>,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        filters: SQL[]
    ): Promise<InferSelectModel<TTable>[]> {
        throw new Error("Method not implemented.");
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    async fromId(id: string): Promise<InferSelectModel<TTable>[]> {
        throw new Error("Method not implemented.");
    }
}
