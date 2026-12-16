# BotJS
様々なSNSのBotを一つのコードで実装できます。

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