import type { Client as DiscordClient } from "discord.js";
import type { SocialType, DiscordClientOptions } from "./types/client.js";
import type { CommandHandlers, Commands } from "./types/command.js";
import { messageCommand as DiscordMessageCommand } from "./discord/commandEvent.js";
import { ClientNotFoundError, NotAllowSocialTypeError } from "./error/client.js";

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
    
    command(name: string, handler: CommandHandlers, options?: Commands) {
        if (!options) {
            options = {
                name: name,
                handler: handler
            }
        } else {
            options.name = name
            options.handler = handler
        }
        this.commands.push(options)
    }

    async login(socialType: SocialType, token: string) {
        if (!this.allowSocialTypes.includes(socialType)) {
            throw new NotAllowSocialTypeError("そのSNSは許可されていません: " + socialType)
            return;
        }

        if (socialType == "discord") {
            if (!this.discordClient) {
                throw new ClientNotFoundError("discordクライアントが読み込まれていません。")
            }

            console.log(this.useSlashCommands)

            if (!this.useSlashCommands) {
                await DiscordMessageCommand(this)
            }

            this.discordClient.login(token)
        } else if (socialType == "fluxer") {
            throw new ClientNotFoundError("準備中です")
        }
    }
}