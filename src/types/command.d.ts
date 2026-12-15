import type { Message as DiscordMessage } from "discord.js";
import type { SocialType } from "./client.js";

export interface CommandContext {
    message: DiscordMessage,
    socialType: SocialType
}

type CommandHandlers = (context: CommandContext, args: string[]) => Promise<void>;

export interface Commands {
    name: string,
    description?: string,

    handler?: CommandHandlers
}