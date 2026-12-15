import type { Client } from "discord.js"

export type SocialType = "discord" | "fluxer"

export interface ClientOptions {
    allowSocialTypes: SocialType[],

    commandPrefix: string[]
}

export interface DiscordClientOptions extends ClientOptions {
    client: Client,
    useSlashCommands?: boolean
}

class ClientNotFoundError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ClientNotFoundError";
    }
}