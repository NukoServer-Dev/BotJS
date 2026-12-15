import { BotJS } from "@nekodev123/botjs"
import { Client, GatewayIntentBits } from "discord.js"
import { config } from "dotenv"

config();

const botClient = new BotJS({
    allowSocialTypes: "discord",
    useSlashCommands: false,
    commandPrefix: ["!", "?"]
})

botClient.command("test", async (context, args) => {
    if (context.socialType == "discord") {
        await context.message.reply(`[Discord版] テストOK!\n引数: ${args}`)
    }
})

botClient.command("ping", async (context, args) => {
    if (context.socialType == "discord") {
        await context.message.reply(`[Discord版] Pong!`)
    }
})

if (process.env.BOT_TYPE == "discord") {
    const discordClient = new Client({
        intents: [GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMessages, GatewayIntentBits.Guilds]
    })
    
    botClient.discordClient = discordClient

    botClient.login(process.env.BOT_TYPE, process.env.DISCORD_TOKEN)
}