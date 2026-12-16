# BotJS
様々なSNSのBotを一つのコードで実装できます。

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