import { randomInt } from './../random'
import { CommandInterface } from './command-interface'
import { Wordlist } from './../statics/wordlist'

export class Passphrase implements CommandInterface {
    private _words:number
    private _separator:string

    constructor (words:number = 6, separator:string = '-') {
        this._words = words
        this._separator = separator
    }

    get words ():number {
        return this._words
    }

    set words (words:number) {
        this._words = words
    }

    get separator ():string {
        return this._separator
    }

    set separator (separator:string) {
        this._separator = separator
    }

    run ():string {
        const words = Wordlist.words()

        return Array.from({ length: this.words }, () => words[randomInt(words.length)]).join(this.separator)
    }
}
