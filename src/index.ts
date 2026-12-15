import type { Client as DiscordClient } from "discord.js";
import type { ClientOptions, SocialType } from "./types/client.js";
import type { CommandHandlers, Commands } from "./types/command.js";

import { messageCommand as DiscordMessageCommand } from "./discord/commandEvent.js";
import { messageCommand as FluxerMessageCommand } from "./fluxer/commandEvent.js";

import { ClientNotFoundError, NotAllowSocialTypeError } from "./error/client.js";
import type { Client as FluxerClient } from "@fluxerjs/core";


export class BotJS {
    allowSocialTypes: SocialType[]
    useSlashCommands: boolean = false

    commandPrefix: string[]

    commands: Commands[] = []

    discordClient: DiscordClient | null = null;
    fluxerClient: FluxerClient | null = null;

    constructor(options: ClientOptions) {
        this.allowSocialTypes = options.allowSocialTypes
        this.commandPrefix = options.commandPrefix

        if (this.allowSocialTypes.includes("discord")) {
            this.useSlashCommands = options.useSlashCommands ?? false
            this.discordClient = options.discordClient
        }

        if (this.allowSocialTypes.includes("fluxer")) {
            this.fluxerClient = options.fluxerClient
        }
    }
    
    command(name: string, handler: CommandHandlers, options?: Commands) {
        if (!options) {
            options = {
                name: name,
                handler: handler,
                allowSocialType: ["discord", "fluxer"]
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

            if (!this.useSlashCommands) {
                await DiscordMessageCommand(this)
            }

            this.discordClient.login(token)
        } else if (socialType == "fluxer") {
            if (!this.fluxerClient) {
                throw new ClientNotFoundError("fluxerクライアントが読み込まれていません。")
            }

            await FluxerMessageCommand(this)

            this.fluxerClient.login(token)
        }
    }
}