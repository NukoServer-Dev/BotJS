import type { Message as DiscordMessage, ChatInputCommandInteraction } from "discord.js";
import type { Message as FluxerMessage } from "@fluxerjs/core";
import type { SocialType } from "./client.js";

export type CommandSource = "message" | "slash";

export type CommandOptionType =
    | "string"
    | "integer"
    | "number"
    | "boolean"
    | "user"
    | "channel"
    | "role"
    | "mentionable"
    | "attachment";

export interface CommandOptionChoice {
    name: string;
    value: string | number;
}

export interface CommandOption {
    name: string;
    description: string;
    type: CommandOptionType;
    required?: boolean;
    choices?: CommandOptionChoice[];
    minValue?: number;
    maxValue?: number;
    minLength?: number;
    maxLength?: number;
}

export type CommandOptionValue =
    | string
    | number
    | boolean
    | { id: string; type?: string; raw?: string; username?: string; url?: string; name?: string }
    | undefined;

export interface CommandContext {
    /** Message object for message commands, or the interaction for Discord slash commands. */
    message: DiscordMessage | FluxerMessage | ChatInputCommandInteraction,
    /** Present when the command was invoked as a Discord slash command. */
    interaction?: ChatInputCommandInteraction,
    source: CommandSource,
    socialType: SocialType,
    /** Positional/raw args (message args, or slash option values as strings). */
    args: string[],
    /** Named option values keyed by option name (parsed/coerced when schema/options are provided). */
    options: Record<string, CommandOptionValue>,
}

export type CommandHandlers = (context: CommandContext, args: string[]) => Promise<void>;

export interface Commands {
    name: string,
    description?: string,

    allowSocialType: SocialType[]

    handler?: CommandHandlers

    /** Slash command options (used when registering Discord slash commands). */
    options?: CommandOption[]
}
