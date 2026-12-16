import type { CommandOption, CommandOptionValue } from "../types/command.js";

function isQuoted(s: string): boolean {
    return (s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"));
}

function unquote(s: string): string {
    if (s.length >= 2 && isQuoted(s)) return s.slice(1, -1);
    return s;
}

export function tokenizeArgs(input: string): string[] {
    const tokens: string[] = [];
    const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
    let match: RegExpExecArray | null;
    while ((match = re.exec(input)) !== null) {
        tokens.push(match[1] ?? match[2] ?? match[3] ?? "");
    }
    return tokens.filter((t) => t.length > 0);
}

function parseBoolean(raw: string): boolean | undefined {
    const v = raw.toLowerCase();
    if (["true", "1", "yes", "y", "on"].includes(v)) return true;
    if (["false", "0", "no", "n", "off"].includes(v)) return false;
    return undefined;
}

function parseNumber(raw: string): number | undefined {
    if (raw.trim() === "" || !/^[-+]?\d+(\.\d+)?$/.test(raw)) return undefined;
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
}

function parseMention(raw: string): { id: string; type: "user" | "role" | "channel"; raw: string } | undefined {
    const user = raw.match(/^<@!?(\d+)>$/);
    if (user?.[1]) return { id: user[1], type: "user", raw };
    const role = raw.match(/^<@&(\d+)>$/);
    if (role?.[1]) return { id: role[1], type: "role", raw };
    const channel = raw.match(/^<#(\d+)>$/);
    if (channel?.[1]) return { id: channel[1], type: "channel", raw };
    return undefined;
}

function parseByType(type: CommandOption["type"], raw: string): CommandOptionValue {
    const value = unquote(raw);
    switch (type) {
        case "string":
            return value;
        case "integer": {
            const n = parseNumber(value);
            return n === undefined ? undefined : Math.trunc(n);
        }
        case "number":
            return parseNumber(value);
        case "boolean":
            return parseBoolean(value);
        case "user":
        case "role":
        case "channel":
        case "mentionable": {
            const mention = parseMention(value);
            if (mention) return mention;
            // allow raw ID
            if (/^\d+$/.test(value)) return { id: value, type: type === "mentionable" ? "user" : type, raw: value };
            return value;
        }
        case "attachment": {
            // message attachments are URLs or attachment-like refs; keep as string/object
            if (/^https?:\/\//i.test(value)) return { id: value, url: value, raw: value };
            return value;
        }
        default:
            return value;
    }
}

export function parseCommandInput(
    rawArgs: string[],
    schema?: CommandOption[]
): { args: string[]; options: Record<string, CommandOptionValue> } {
    // Keep original positional args (unquoted for convenience) for handlers that still use args.
    const args = rawArgs.map(unquote);
    const options: Record<string, CommandOptionValue> = {};

    if (!schema || schema.length === 0) {
        return { args, options };
    }

    let index = 0;
    for (const opt of schema) {
        if (index >= rawArgs.length) {
            options[opt.name] = undefined;
            continue;
        }

        // For last string option, consume the rest (friendly for message commands)
        if (opt.type === "string" && opt === schema[schema.length - 1]) {
            const rest = rawArgs.slice(index).map(unquote).join(" ");
            options[opt.name] = rest;
            index = rawArgs.length;
            continue;
        }

        const raw = rawArgs[index]!;
        options[opt.name] = parseByType(opt.type, raw);
        index++;
    }

    return { args, options };
}
