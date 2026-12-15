export type SocialType = "discord" | "fluxer"

export interface ClientOptions {
    allowSocialTypes: SocialType[],

    useSlashCommands: boolean
}