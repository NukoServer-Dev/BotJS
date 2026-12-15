export interface CommandContext {
    // reply: 
}

type CommandHandlers = (x: number, y: number) => number;

export interface Commands {
    name: string,
    description: string
}