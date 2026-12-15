import type { Message as DiscordMessage } from "discord.js";
import type { Message as FluxerMessage } from "@fluxerjs/core";
import type { SocialType } from "./client.js";

export interface CommandContext {
    message: DiscordMessage | FluxerMessage,
    socialType: SocialType
}

type CommandHandlers = (context: CommandContext, args: string[]) => Promise<void>;

export interface Commands {
    name: string,
    description?: string,

    allowSocialType: SocialType[]

    handler?: CommandHandlers
}