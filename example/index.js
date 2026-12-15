import { BotJS } from "@nekodev123/botjs"
import { Client as DiscordClient, GatewayIntentBits } from "discord.js"
import { Client } from "@fluxerjs/core/client";
import { config } from "dotenv"

config();

const botClient = new BotJS({
    allowSocialTypes: ["discord", "fluxer"],
    useSlashCommands: false,
    commandPrefix: ["!", "?"]
})

botClient.command("test", async (context, args) => {
    if (context.socialType == "discord") {
        await context.message.reply(`[Discord版] テストOK!\n引数: ${args}`)
    } else if (context.socialType == "fluxer") {
        await context.message.reply(`[Fluxer版] テストOK!\n引数: ${args}`)
    }
})

botClient.command("ping", async (context, args) => {
    if (context.socialType == "discord") {
        await context.message.reply(`[Discord版] Pong!`)
    } else if (context.socialType == "fluxer") {
        await context.message.reply(`[Fluxer版] Pong!`)
    }
})

botClient.command("discord", async (context, args) => {
    await context.message.reply(`[Discord版] discord専用コマンド!`)
}, {
    allowSocialType: ["discord"]
})

botClient.command("fluxer", async (context, args) => {
    await context.message.reply(`[Fluxer版] fluxer専用コマンド!`)
}, {
    allowSocialType: ["fluxer"]
})

if (process.env.BOT_TYPE == "discord") {
    const discordClient = new DiscordClient({
        intents: [GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMessages, GatewayIntentBits.Guilds]
    })
    
    botClient.discordClient = discordClient

    botClient.login(process.env.BOT_TYPE, process.env.DISCORD_TOKEN)
} else if (process.env.BOT_TYPE == "fluxer") {
    const fluxerClient = new Client({})

    botClient.fluxerClient = fluxerClient

    botClient.login(process.env.BOT_TYPE, process.env.FLUXER_TOKEN)
}