/**
 * Servant, um bot simples de moderação
 * Nosso foco é entregar recursos e comandos personalizados, e isso reflete ao nosso código.
 *
 * Nosso servidor: .gg/alfh
 * Por: Alfheim
 */
import "reflect-metadata";
import { container } from "tsyringe";
import { Client, DIService, tsyringeDependencyRegistryEngine } from "discordx";
import { importx, dirname } from "@discordx/importer";
import { GatewayIntentBits } from "discord.js";
import { env } from "#env";
import { drizzle } from "drizzle-orm/libsql";
import { DrizzleConnection } from "./db/BaseRepository.js";
import { UsersRepository } from "./db/UsersRepository.js";
import { usersTable } from "./db/schema.js";
import { XpAddService } from "./services/XpAddService.js";
import { CronService } from "./services/CronService.js";

DIService.engine = tsyringeDependencyRegistryEngine.setInjector(container);

container.register<DrizzleConnection>("drizzle", {
    useValue: drizzle(env.DB_FILE_NAME, { logger: true })
});

container.register<UsersRepository>(UsersRepository, {
    useValue: new UsersRepository(usersTable)
});

container.register<XpAddService>(XpAddService, {
    useValue: new XpAddService()
});

container.register<CronService>(CronService, {
    useValue: new CronService()
});

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    botId: env.BOT_ID,
    silent: false,
    botGuilds: env.GUILD_ID ? [env.GUILD_ID] : []
});

async function main() {
    const xpAddService = container.resolve(XpAddService);
    const cronService = container.resolve(CronService);
    cronService.schedule("* * * * *", "give-text-xp", async () => await xpAddService.runCronJob());

    await importx(`${dirname(import.meta.url)}/{events,commands}/**/*.{ts,js}`);
    await client.login(env.BOT_TOKEN);
}

main();
