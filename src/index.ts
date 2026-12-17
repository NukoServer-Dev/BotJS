import type { Client as DiscordClient } from "discord.js";
import type { ClientOptions, SocialType } from "./types/client.js";
import type { CommandHandlers, Commands } from "./types/command.js";
import type { EventHandler, EventListenerOptions } from "./types/event.js";

import { messageCommand as DiscordMessageCommand, slashCommand as DiscordSlashCommand } from "./discord/commandEvent.js";
import { messageCommand as FluxerMessageCommand } from "./fluxer/commandEvent.js";

import { ClientNotFoundError, NotAllowSocialTypeError } from "./error/client.js";
import type { Client as FluxerClient } from "@fluxerjs/core";

export type { ClientOptions, SocialType } from "./types/client.js";
export type { CommandContext, CommandHandlers, Commands, CommandSource, CommandOption, CommandOptionType, CommandOptionChoice, CommandOptionValue } from "./types/command.js";
export type { EventHandler, EventListenerOptions, EventContext } from "./types/event.js";


type AnyClient = {
    on: (event: string, listener: (...args: any[]) => void) => any;
    off: (event: string, listener: (...args: any[]) => void) => any;
};

type StoredListener = {
    event: string;
    handler: EventHandler;
    discordListener?: (...args: any[]) => void;
    fluxerListener?: (...args: any[]) => void;
    allowSocialType: SocialType[];
    once: boolean;
};

export class BotJS {
    allowSocialTypes: SocialType[]
    useSlashCommands: boolean = false
    autoSyncSlashCommands: boolean = true

    commandPrefix: string[]

    commands: Commands[] = []

    private _discordClient: DiscordClient | null = null;
    private _fluxerClient: FluxerClient | null = null;
    private _listeners: StoredListener[] = [];

    constructor(options: ClientOptions) {
        this.allowSocialTypes = options.allowSocialTypes
        this.commandPrefix = options.commandPrefix

        if (this.allowSocialTypes.includes("discord")) {
            this.useSlashCommands = options.useSlashCommands ?? false
            this.autoSyncSlashCommands = options.autoSyncSlashCommands ?? true
            if (options.discordClient) this.discordClient = options.discordClient
        }

        if (this.allowSocialTypes.includes("fluxer")) {
            if (options.fluxerClient) this.fluxerClient = options.fluxerClient
        }
    }

    get discordClient(): DiscordClient | null {
        return this._discordClient;
    }

    set discordClient(client: DiscordClient | null) {
        if (this._discordClient && this._discordClient !== client) {
            this._detachAllFromClient("discord", this._discordClient as unknown as AnyClient);
        }
        this._discordClient = client;
        if (client) this._attachStoredListenersToClient("discord", client as unknown as AnyClient);
    }

    get fluxerClient(): FluxerClient | null {
        return this._fluxerClient;
    }

    set fluxerClient(client: FluxerClient | null) {
        if (this._fluxerClient && this._fluxerClient !== client) {
            this._detachAllFromClient("fluxer", this._fluxerClient as unknown as AnyClient);
        }
        this._fluxerClient = client;
        if (client) this._attachStoredListenersToClient("fluxer", client as unknown as AnyClient);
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

    private _resolveTargetSocialTypes(options?: EventListenerOptions): SocialType[] {
        const requested = options?.allowSocialType ?? this.allowSocialTypes;
        return requested.filter((type) => this.allowSocialTypes.includes(type));
    }

    private _getClient(type: SocialType): AnyClient | null {
        if (type === "discord") return (this._discordClient as unknown as AnyClient) ?? null;
        if (type === "fluxer") return (this._fluxerClient as unknown as AnyClient) ?? null;
        return null;
    }

    private _makeListenerWrapper(stored: StoredListener, type: SocialType): (...args: any[]) => void {
        const wrapper = (...args: any[]) => {
            void Promise.resolve(stored.handler(...args, { socialType: type }));
            if (stored.once) {
                this._removeStoredListener(stored);
            }
        };
        return wrapper;
    }

    private _attachStoredListenerToClient(stored: StoredListener, type: SocialType, client: AnyClient) {
        if (!stored.allowSocialType.includes(type)) return;
        if (type === "discord" && stored.discordListener) return;
        if (type === "fluxer" && stored.fluxerListener) return;

        const wrapper = this._makeListenerWrapper(stored, type);
        if (type === "discord") stored.discordListener = wrapper;
        if (type === "fluxer") stored.fluxerListener = wrapper;

        client.on(stored.event, wrapper);
    }

    private _attachStoredListenersToClient(type: SocialType, client: AnyClient) {
        for (const stored of this._listeners) {
            this._attachStoredListenerToClient(stored, type, client);
        }
    }

    private _detachStoredListenerFromClient(stored: StoredListener, type: SocialType, client: AnyClient) {
        const wrapper = type === "discord" ? stored.discordListener : stored.fluxerListener;
        if (!wrapper) return;
        client.off(stored.event, wrapper);
        if (type === "discord") delete stored.discordListener;
        if (type === "fluxer") delete stored.fluxerListener;
    }

    private _detachAllFromClient(type: SocialType, client: AnyClient) {
        for (const stored of this._listeners) {
            this._detachStoredListenerFromClient(stored, type, client);
        }
    }

    private _removeStoredListener(stored: StoredListener) {
        const idx = this._listeners.indexOf(stored);
        if (idx === -1) return;
        this._listeners.splice(idx, 1);
        for (const type of stored.allowSocialType) {
            const client = this._getClient(type);
            if (client) this._detachStoredListenerFromClient(stored, type, client);
        }
    }

    /**
     * イベントを登録する
     */
    on(event: string, handler: EventHandler, options?: EventListenerOptions): () => void {
        const stored: StoredListener = {
            event,
            handler,
            allowSocialType: this._resolveTargetSocialTypes(options),
            once: false,
        };
        this._listeners.push(stored);
        for (const type of stored.allowSocialType) {
            const client = this._getClient(type);
            if (client) this._attachStoredListenerToClient(stored, type, client);
        }
        return () => this._removeStoredListener(stored);
    }

    /**
     * Register a one-time event listener. It is removed after the first invocation on any selected platform.
     */
    once(event: string, handler: EventHandler, options?: EventListenerOptions): () => void {
        const stored: StoredListener = {
            event,
            handler,
            allowSocialType: this._resolveTargetSocialTypes(options),
            once: true,
        };
        this._listeners.push(stored);
        for (const type of stored.allowSocialType) {
            const client = this._getClient(type);
            if (client) this._attachStoredListenerToClient(stored, type, client);
        }
        return () => this._removeStoredListener(stored);
    }

    /**
     * イベント登録を無効化
     */
    off(event: string, handler: EventHandler, options?: EventListenerOptions): void {
        const targets = this._resolveTargetSocialTypes(options);
        const matches = this._listeners.filter((l) =>
            l.event === event &&
            l.handler === handler &&
            targets.some((t) => l.allowSocialType.includes(t))
        );
        for (const stored of matches) {
            this._removeStoredListener(stored);
        }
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

            if (this.useSlashCommands) {
                await DiscordSlashCommand(this)
            } else {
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

