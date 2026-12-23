"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandManager = void 0;
class CommandManager {
    constructor(commands = {}) {
        this._commands = commands;
    }
    get commands() {
        return this._commands;
    }
    set commands(commands) {
        this._commands = commands;
    }
    exists(command) {
        return Object.prototype.hasOwnProperty.call(this._commands, command);
    }
    get(command) {
        if (this.exists(command) === false) {
            throw new Error('Command Not Found');
        }
        return this._commands[command];
    }
    run(command) {
        return this.get(command).run();
    }
}
exports.CommandManager = CommandManager;
