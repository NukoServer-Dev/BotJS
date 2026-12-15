import type { SocialType, ClientOptions } from "./types/client.js";
import type { Commands } from "./types/command.js";

export class BotJS {
    allowSocialTypes: SocialType[]
    useSlashCommands: boolean = false

    commands: Commands[] = []

    constructor(options: ClientOptions) {
        this.allowSocialTypes = options.allowSocialTypes
        this.useSlashCommands = options.useSlashCommands ?? false
    }
    
    command() {
        this.commands.push()
    }

    login() {
        
    }
}