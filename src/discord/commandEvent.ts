import type { Message } from "discord.js";
import type { BotJS } from "../index.js";
import { ClientNotFoundError } from "../types/client.js";
import type { CommandContext } from "../types/command.js";

export async function processMessageCommand(client: BotJS, message: Message, prefix: string) {
    const commands = message.content.slice(prefix.length).split(" ")
    if (commands.length < 1) {
        console.log("コマンドが見つかりません。" + commands)
        return;
    }

    const context: CommandContext = {
        message: message,
        socialType: "discord"
    }
    
    for (const command of client.commands) {
        if (command.name == commands[1]) {
            await command.handler(context)
        }
    }
}

export async function messageCommand(client: BotJS) {
    if (!client.discordClient) {
        throw new ClientNotFoundError("discordクライアントが読み込まれていません。")
    }

    client.discordClient.on("messageCreate", async (message: Message) => {
        if (message.author.bot) return;

        for (const prefix of client.commandPrefix) {
            if (message.content.startsWith(prefix)) {
                await processMessageCommand(client, message, prefix);
                return;
            }
        }

        return;
    })
}