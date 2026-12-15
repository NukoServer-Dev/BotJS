export class NotAllowSocialTypeError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "NotAllowSocialTypeError";
    }
}

export class ClientNotFoundError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ClientNotFoundError";
    }
}