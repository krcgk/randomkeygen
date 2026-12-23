import { CommandInterface } from './command-interface'
import { randomInt } from './../random'

export class RandomString implements CommandInterface {
    private _length:number
    private _alphabet:string
    private _prefix:string

    constructor (length:number, alphabet:string, prefix:string = '') {
        this._length = length
        this._alphabet = alphabet
        this._prefix = prefix
    }

    get length ():number {
        return this._length
    }

    set length (length:number) {
        this._length = length
    }

    get alphabet ():string {
        return this._alphabet
    }

    get prefix ():string {
        return this._prefix
    }

    set prefix (prefix:string) {
        this._prefix = prefix
    }

    run ():string {
        return this._prefix + Array.from({ length: this._length }, () => this._alphabet[randomInt(this._alphabet.length)]).join('')
    }
}
