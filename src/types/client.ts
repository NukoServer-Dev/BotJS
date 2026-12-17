import type { Client as FluxerClient } from "@fluxerjs/core"
import type { Client as DiscordClient } from "discord.js"

export type SocialType = "discord" | "fluxer"

export interface ClientOptions {
    allowSocialTypes: SocialType[],

    commandPrefix: string[],

    useSlashCommands?: boolean,
    autoSyncSlashCommands?: boolean,

    discordClient?: DiscordClient,
    fluxerClient?: FluxerClient
}
