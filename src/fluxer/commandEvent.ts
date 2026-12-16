import type { BotJS } from "../index.js";
import type { CommandContext } from "../types/command.js";
import { ClientNotFoundError } from "../error/client.js";
import type { Message } from "@fluxerjs/core";
import { parseCommandInput, tokenizeArgs } from "../utils/commandOptions.js";

export async function processMessageCommand(client: BotJS, message: Message, prefix: string) {
    const raw = message.content.slice(prefix.length).trim();
    const tokens = tokenizeArgs(raw);
    if (tokens.length < 1) {
        console.log("コマンドが見つかりません。" + tokens)
        return;
    }

    const commandName = tokens[0]!;
    const rawArgs = tokens.slice(1);

    for (const command of client.commands) {
        if (command.name == commandName) {
            if (!command.allowSocialType.includes("fluxer")) continue;
            if (!command.handler) return;

            const parsed = parseCommandInput(rawArgs, command.options);
            const context: CommandContext = {
                message: message,
                source: "message",
                socialType: "fluxer",
                args: parsed.args,
                options: parsed.options,
            };

            await command.handler(context, parsed.args)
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
