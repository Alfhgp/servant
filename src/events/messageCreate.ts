import { type ArgsOf, Client, Discord, On } from "discordx";
import { EmbedBuilder } from "discord.js";
import { container } from "tsyringe";
import { XpAddService } from "../services/XpAddService.js";

@Discord()
export default class MessageCreateEvent {
    @On({ event: "messageCreate" })
    async onMessage([message]: ArgsOf<"messageCreate">, _client: Client) {
        if (!Client || !_client) return; // só para o LINT não encher o saco
        if (message.author == message.client.user) return;
        if (message.author.bot) return;

        const xpAddService = container.resolve(XpAddService);
        xpAddService.handleMessage(message);

        /* Responder a uma menção do bot */
        if (message.mentions.has(message.client.user)) {
            const embed = new EmbedBuilder({
                title: "Sobre Mim",
                description:
                    "Sou um bot de moderação do servidor feito pelos membros. Minha função é servir de forma simples e diretaas necessidades do grupo. Participe do meu desenvolvimento pelo meu [Github](https://github.com/alfhgp/servant).",
                thumbnail: {
                    url: "https://cdn.discordapp.com/avatars/1244634190046298183/65b0976e043082241ca426bdf4d683a8.webp"
                }
            });
            return message.reply({ embeds: [embed] });
        }
    }
}
