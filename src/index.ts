import type { Client as DiscordClient, Message } from "discord.js";
import { type SocialType, type DiscordClientOptions, ClientNotFoundError } from "./types/client.js";
import type { Commands } from "./types/command.js";
import { messageCommand as DiscordMessageCommand } from "./discord/commandEvent.js";

export class BotJS {
    allowSocialTypes: SocialType[]
    useSlashCommands: boolean = false

    commandPrefix: string[]

    commands: Commands[] = []

    discordClient: DiscordClient | null = null;

    constructor(options: DiscordClientOptions) {
        this.allowSocialTypes = options.allowSocialTypes
        this.commandPrefix = options.commandPrefix

        if (this.allowSocialTypes.includes("discord")) {
            this.useSlashCommands = options.useSlashCommands ?? false
            this.discordClient = options.client
        }
    }
    
    command() {
        this.commands.push()
    }

    async login(socialType: SocialType, token: string) {
        if (!this.allowSocialTypes.includes(socialType)) {
            return;
        }

        if (socialType == "discord") {
            if (!this.discordClient) {
                throw new ClientNotFoundError("discordクライアントが読み込まれていません。")
            }

            if (!this.useSlashCommands) {
                await DiscordMessageCommand(this)
            }

            this.discordClient.login(token)
        } else if (socialType == "fluxer") {
            throw new ClientNotFoundError("準備中です")
        }
    }
}