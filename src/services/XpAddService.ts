import { Message, OmitPartialGroupDMChannel } from "discord.js";
import { container, singleton } from "tsyringe";
import { DrizzleConnection } from "../db/BaseRepository.js";
import { NewUser, usersTable } from "../db/schema.js";
import { eq, sql } from "drizzle-orm";

@singleton()
export class XpAddService {
    usersQueue: string[] = [];
    userTimestamps: Map<string, number> = new Map();

    constructor() {
        console.log("XpAddService initialized");
    }

    handleMessage(message: OmitPartialGroupDMChannel<Message>) {
        console.debug(this.usersQueue);
        console.debug(this.userTimestamps);

        const userID = message.author.id;
        const messageTimestamp = message.createdTimestamp;

        if (!this.userTimestamps.has(userID)) {
            this.addUserToQueue(userID, messageTimestamp);
            return;
        }

        const lastTimestamp = this.userTimestamps.get(userID) ?? 0;

        console.debug(messageTimestamp - lastTimestamp);

        if (messageTimestamp - lastTimestamp >= 60000) {
            this.addUserToQueue(userID, messageTimestamp);
            return;
        }
    }

    addUserToQueue(userID: string, messageTimestamp: number) {
        this.userTimestamps.set(userID, messageTimestamp);
        this.usersQueue.push(userID);
    }

    clearQueue() {
        this.usersQueue = [];
        this.userTimestamps = new Map();
    }

    async runCronJob() {
        const drizzle: DrizzleConnection = container.resolve("drizzle");
        console.log("Running XpAddService::runCronJob()");

        await drizzle.transaction(async (tx) => {
            for (const userID of this.usersQueue) {
                const [user] = await tx.select().from(usersTable).where(eq(usersTable.id, userID));

                if (user) {
                    await tx
                        .update(usersTable)
                        .set({ xp: sql`${usersTable.xp} + 10` })
                        .where(eq(usersTable.id, userID));
                } else {
                    const newUser: NewUser = {
                        id: userID,
                        xp: 10,
                        balance: 0
                    };

                    await tx.insert(usersTable).values(newUser);
                }
            }
        });

        this.clearQueue();
    }
}
