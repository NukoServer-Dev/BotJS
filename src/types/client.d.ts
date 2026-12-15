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