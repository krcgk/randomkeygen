import { randomBytes } from 'crypto'
import { CommandInterface } from './command-interface'
import { Encoding, encode } from './../encoding'

export class RandomBytes implements CommandInterface {
    private _bytes:number
    private _encoding:Encoding
    private _prefix:string

    constructor (bytes:number, encoding:Encoding, prefix:string = '') {
        this._bytes = bytes
        this._encoding = encoding
        this._prefix = prefix
    }

    get bytes ():number {
        return this._bytes
    }

    set bytes (bytes:number) {
        this._bytes = bytes
    }

    get encoding ():Encoding {
        return this._encoding
    }

    get prefix ():string {
        return this._prefix
    }

    run ():string {
        return this._prefix + encode(randomBytes(this._bytes), this._encoding)
    }
}
