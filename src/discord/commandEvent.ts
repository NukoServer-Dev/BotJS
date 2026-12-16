import type { Message, ChatInputCommandInteraction } from "discord.js";
import { Events } from "discord.js";
import type { BotJS } from "../index.js";
import type { CommandContext, CommandOption, CommandOptionValue } from "../types/command.js";
import { ClientNotFoundError } from "../error/client.js";
import { parseCommandInput, tokenizeArgs } from "../utils/commandOptions.js";

function enrichParsedOptionsFromDiscordMessage(message: Message, schema: CommandOption[] | undefined, parsed: { args: string[]; options: Record<string, CommandOptionValue> }) {
    if (!schema || schema.length === 0) return;

    const attachments = Array.from(message.attachments.values()) as any[];
    let attachmentIndex = 0;

    for (const opt of schema) {
        const current = parsed.options[opt.name];

        if (opt.type === "attachment") {
            const hasValue = current !== undefined && current !== "";
            if (!hasValue) {
                const att = attachments[attachmentIndex];
                if (att) {
                    parsed.options[opt.name] = { id: String(att.id), url: String(att.url), name: att.name, raw: String(att.url) };
                    parsed.args.push(String(att.url));
                }
            } else if (typeof current === "string") {
                // if schema said attachment but parser returned string (raw id/url), normalize
                const att = attachments.find((a: any) => a.id === current || a.url === current || a.name === current);
                if (att) parsed.options[opt.name] = { id: String(att.id), url: String(att.url), name: att.name, raw: String(att.url) };
            }
            attachmentIndex++;
            continue;
        }

        if (typeof current === "object" && current && "id" in current && !("username" in current) && !("name" in current)) {
            const id = String((current as any).id);
            if (opt.type === "user" || (opt.type === "mentionable" && (current as any).type === "user")) {
                const user = message.mentions.users.get(id) ?? (message.client.users.cache as any).get?.(id);
                if (user) {
                    parsed.options[opt.name] = { id: user.id, username: user.username, raw: `<@${user.id}>`, type: "user" };
                    continue;
                }
            }
            if (opt.type === "role" || (opt.type === "mentionable" && (current as any).type === "role")) {
                const role = message.mentions.roles.get(id) ?? (message.guild?.roles.cache as any)?.get?.(id);
                if (role) {
                    parsed.options[opt.name] = { id: role.id, name: role.name, raw: `<@&${role.id}>`, type: "role" };
                    continue;
                }
            }
            if (opt.type === "channel" || (opt.type === "mentionable" && (current as any).type === "channel")) {
                const channel = message.mentions.channels.get(id) ?? (message.guild?.channels.cache as any)?.get?.(id) ?? (message.client.channels.cache as any).get?.(id);
                if (channel) {
                    parsed.options[opt.name] = { id: (channel as any).id, name: (channel as any).name, raw: `<#${(channel as any).id}>`, type: "channel" };
                    continue;
                }
            }
        }
    }
}

export async function processMessageCommand(client: BotJS, message: Message, prefix: string) {
    const raw = message.content.slice(prefix.length).trim();
    const tokens = tokenizeArgs(raw);
    if (tokens.length < 1) {
        console.log("コマンドが見つかりません。" + tokens)
        return;
    }

    const commandName = tokens[0]!;
    const rawArgs = tokens.slice(1);

    for (const command of client.commands) {
        if (command.name == commandName) {
            if (!command.allowSocialType.includes("discord")) continue;
            if (!command.handler) return;

            const parsed = parseCommandInput(rawArgs, command.options);
            enrichParsedOptionsFromDiscordMessage(message, command.options, parsed);

            const context: CommandContext = {
                message: message,
                source: "message",
                socialType: "discord",
                args: parsed.args,
                options: parsed.options,
            };

            await command.handler(context, parsed.args)
        }
    }
}

export async function messageCommand(client: BotJS) {
    if (!client.discordClient) {
        throw new ClientNotFoundError("discordクライアントが読み込まれていません。")
    }

    client.discordClient.on("messageCreate", async (message: Message) => {
        if (message.author.bot) return;

        for (const prefix of client.commandPrefix) {
            if (message.content.startsWith(prefix)) {
                await processMessageCommand(client, message, prefix);
                return;
            }
        }

        return;
    })
}

const optionTypeMap: Record<CommandOption["type"], number> = {
    string: 3,
    integer: 4,
    boolean: 5,
    user: 6,
    channel: 7,
    role: 8,
    mentionable: 9,
    number: 10,
    attachment: 11,
};

function toDiscordOption(option: CommandOption): any {
    const data: any = {
        name: option.name,
        description: option.description,
        type: optionTypeMap[option.type],
        required: option.required ?? false,
    };
    if (option.choices) data.choices = option.choices;
    if (option.minValue !== undefined) data.min_value = option.minValue;
    if (option.maxValue !== undefined) data.max_value = option.maxValue;
    if (option.minLength !== undefined) data.min_length = option.minLength;
    if (option.maxLength !== undefined) data.max_length = option.maxLength;
    return data;
}

function collectSlashArgsAndOptions(interaction: ChatInputCommandInteraction, defined?: CommandOption[]): { args: string[]; options: Record<string, CommandOptionValue> } {
    const options: Record<string, CommandOptionValue> = {};
    const args: string[] = [];

    // Read declared options in declared order first (stable positional args)
    if (defined && defined.length > 0) {
        for (const opt of defined) {
            if (opt.type === "user") {
                const v = interaction.options.getUser(opt.name);
                options[opt.name] = v ? { id: v.id, username: v.username, raw: `<@${v.id}>`, type: "user" } : undefined;
                if (v?.id) args.push(v.id);
                continue;
            }
            if (opt.type === "channel") {
                const v = interaction.options.getChannel(opt.name) as any;
                const id = v?.id;
                options[opt.name] = id ? { id: String(id), name: v?.name, raw: `<#${id}>`, type: "channel" } : undefined;
                if (id) args.push(String(id));
                continue;
            }
            if (opt.type === "role") {
                const v = interaction.options.getRole(opt.name) as any;
                const id = v?.id;
                options[opt.name] = id ? { id: String(id), name: v?.name, raw: `<@&${id}>`, type: "role" } : undefined;
                if (id) args.push(String(id));
                continue;
            }
            if (opt.type === "mentionable") {
                const v = interaction.options.getMentionable(opt.name) as any;
                const id = v?.id ?? v?.user?.id;
                const kind = v?.user ? "user" : (v?.name ? "role/channel" : "unknown");
                options[opt.name] = id ? { id: String(id), type: kind, raw: String(id), name: v?.name ?? v?.user?.username } : undefined;
                if (id) args.push(String(id));
                continue;
            }
            if (opt.type === "attachment") {
                const v = interaction.options.getAttachment(opt.name);
                options[opt.name] = v ? { id: v.id, url: v.url, name: v.name, raw: v.url } : undefined;
                if (v?.url ?? v?.id) args.push(String(v?.url ?? v?.id));
                continue;
            }

            // string / integer / number / boolean
            const raw = interaction.options.get(opt.name);
            const value = raw?.value as CommandOptionValue;
            options[opt.name] = value;
            if (value !== undefined && value !== null) args.push(String(value));
        }
        return { args, options };
    }

    // Fallback (no schema): preserve previous behavior, but support multiple options.
    for (const opt of interaction.options.data) {
        const value = opt.value as CommandOptionValue;
        options[opt.name] = value;
    }

    // If a single string option named "args" (or any single string) is provided, split it.
    if (interaction.options.data.length === 1) {
        const only = interaction.options.data[0];
        if (typeof only?.value === "string") {
            return { args: tokenizeArgs(String(only.value)), options };
        }
    }

    for (const opt of interaction.options.data) {
        if (opt.value !== undefined && opt.value !== null) args.push(String(opt.value));
    }
    return { args, options };
}

export async function slashCommand(client: BotJS) {
    if (!client.discordClient) {
        throw new ClientNotFoundError("discordクライアントが読み込まれていません。")
    }

    const register = async () => {
        if (!client.discordClient?.application) return;
        const body = client.commands
            .filter((command) => command.allowSocialType.includes("discord"))
            .map((command) => {
                // If options are undefined, keep a default "args" string option for backward compatibility.
                // If options is an explicit empty array, register with no options.
                const options = command.options !== undefined
                    ? command.options.map(toDiscordOption)
                    : [{
                        name: "args",
                        description: "Command arguments",
                        type: 3, // STRING
                        required: false,
                    }];

                return {
                    name: command.name,
                    description: command.description ?? command.name,
                    options,
                };
            });

        await client.discordClient.application.commands.set(body as any);
    };

    // Register when the client becomes ready. If it's already ready, register immediately.
    if (client.discordClient.isReady()) {
        await register();
    } else {
        client.discordClient.once(Events.ClientReady, () => {
            void register();
        });
    }

    client.discordClient.on(Events.InteractionCreate, async (interaction) => {
        if (!interaction.isChatInputCommand()) return;

        for (const command of client.commands) {
            if (command.name == interaction.commandName) {
                if (!command.allowSocialType.includes("discord")) continue;
                if (!command.handler) return;

                const parsed = collectSlashArgsAndOptions(interaction, command.options);
                const context: CommandContext = {
                    message: interaction,
                    interaction,
                    source: "slash",
                    socialType: "discord",
                    args: parsed.args,
                    options: parsed.options,
                };

                await command.handler(context, parsed.args);
                return;
            }
        }
    });
}
