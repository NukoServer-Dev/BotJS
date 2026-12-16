# BotJS
様々なSNSのBotを一つのコードで実装できます。

## 対応SNS
- Discord
- Fluxer

## コマンドを登録する
```js
const botClient = new BotJS({
    allowSocialTypes: ["discord", "fluxer"],
    useSlashCommands: false,
    commandPrefix: ["!", "?"]
})

botClient.command("ping", async (context, args) => {
    if (context.socialType == "discord") {
        await context.message.reply(`[Discord版] Pong!`)
    } else if (context.socialType == "fluxer") {
        await context.message.reply(`[Fluxer版] Pong!`)
    }
}, {
  description: "Pingを測定します。",
  options: [],
  allowSocialType: ["discord", "fluxer"]
});
```

## イベントを登録する
```js
const botClient = new BotJS({
    allowSocialTypes: ["discord", "fluxer"],
    useSlashCommands: false,
    commandPrefix: ["!", "?"]
})

botClient.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    
    if (message.content == "こんにちは") {
        await message.reply("こんにちは！")
    }
})
```

## 各SNSのクライアントを登録する
```js
import { Client as DiscordClient, GatewayIntentBits } from "discord.js"
import { Client } from "@fluxerjs/core/client";

// DiscordBot
if (process.env.BOT_TYPE == "discord") {
    const discordClient = new DiscordClient({
        intents: [GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMessages, GatewayIntentBits.Guilds]
    })
    
    botClient.discordClient = discordClient

    botClient.login(process.env.BOT_TYPE, process.env.DISCORD_TOKEN)
} else if (process.env.BOT_TYPE == "fluxer") { // FluxerBot
    const fluxerClient = new Client({})

    botClient.fluxerClient = fluxerClient

    botClient.login(process.env.BOT_TYPE, process.env.FLUXER_TOKEN)
}
```