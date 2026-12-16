import type { BotJS } from "../index.js";
import type { CommandContext } from "../types/command.js";
import { ClientNotFoundError } from "../error/client.js";
import type { Message } from "@fluxerjs/core";

export async function processMessageCommand(client: BotJS, message: Message, prefix: string) {
    const commands = message.content.slice(prefix.length).trim().split(/\s+/).filter(Boolean)
    if (commands.length < 1) {
        console.log("コマンドが見つかりません。" + commands)
        return;
    }

    const args = commands.slice(1);
    const context: CommandContext = {
        message: message,
        source: "message",
        socialType: "fluxer",
        args,
        options: {},
    }

    for (const command of client.commands) {
        if (command.name == commands[0]) {
            if (!command.allowSocialType.includes("fluxer")) continue;

            if (!command.handler) return;
            await command.handler(context, args)
        }
    }
}

export async function messageCommand(client: BotJS) {
    if (!client.fluxerClient) {
        throw new ClientNotFoundError("fluxerクライアントが読み込まれていません。")
    }

    client.fluxerClient.on("messageCreate", async (message: Message) => {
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
