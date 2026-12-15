export type SocialType = "discord" | "fluxer"

export interface EventContext {
    socialType: SocialType;
}

export type EventHandler = (...args: any[]) => void | Promise<void>;

export interface EventListenerOptions {
    /** Which platforms this listener applies to. Defaults to all allowed platforms on the BotJS instance. */
    allowSocialType?: SocialType[];
}
