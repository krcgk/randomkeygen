import { randomInt } from './../random'
import { CommandInterface } from './command-interface'
import { Charsets } from './../statics/charsets'
import { AMBIGUOUS } from './../statics/alphabets'

export abstract class AbstractCommand implements CommandInterface {
    private _length:number
    private _charsets:Array<string>
    private _excludeAmbiguous:boolean = false

    constructor (length:number = 15, charsets:Array<string>) {
        this._length = length
        this._charsets = charsets
    }

    get length ():number {
        return this._length
    }

    set length (length:number) {
        this._length = length
    }

    get charsets ():Array<string> {
        return this._charsets
    }

    set charsets (charsets:Array<string>) {
        this._charsets = charsets
    }

    get excludeAmbiguous ():boolean {
        return this._excludeAmbiguous
    }

    set excludeAmbiguous (excludeAmbiguous:boolean) {
        this._excludeAmbiguous = excludeAmbiguous
    }

    get chars ():Array<string> {
        const chars = this._charsets.flatMap((charset) => Charsets[charset])

        return this._excludeAmbiguous ? chars.filter((chr) => !AMBIGUOUS.includes(chr)) : chars
    }

    generate ():string {
        const chars = this.chars

        return Array.from({ length: this.length }, () => chars[randomInt(chars.length)]).join('')
    }

    run ():string {
        return this.generate()
    }
}
