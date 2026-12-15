import { DiscordAPIClient } from "./api/discord.js"
import type { SocialType } from "./types/client.js"

export class APIClient {
    token: string

    discordClient: DiscordAPIClient | null = null;

    constructor(token: string, socialType: SocialType) {
        this.token = token

        if (socialType == "discord") {
            this.discordClient = new DiscordAPIClient(token);
        }
    }
}