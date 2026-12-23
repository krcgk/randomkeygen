import { CommandInterface } from './../commands/command-interface'

export class CommandManager {

    private _commands:Record<string, CommandInterface>

    constructor (commands:Record<string, CommandInterface> = {}) {
        this._commands = commands
    }

    get commands ():Record<string, CommandInterface> {
        return this._commands
    }

    set commands (commands:Record<string, CommandInterface>) {
        this._commands = commands
    }

    exists (command:string):boolean {
        return Object.prototype.hasOwnProperty.call(this._commands, command)
    }

    get (command:string):CommandInterface {
        if (this.exists(command) === false) {
            throw new Error('Command Not Found')
        }

        return this._commands[command]
    }

    run (command:string):string {
        return this.get(command).run()
    }
}
