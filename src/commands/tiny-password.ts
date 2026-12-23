import { AbstractCommand } from './abstract-command'
import { CommandInterface } from './command-interface'

export class TinyPassword extends AbstractCommand implements CommandInterface {
    constructor (length:number = 12, charsets:Array<string> = ['alpha','numeric']) {
        super(length, charsets)
    }
}