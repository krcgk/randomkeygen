import { randomBytes } from 'crypto'
import { CommandInterface } from './command-interface'

export class Uuid implements CommandInterface {
    private _version:4 | 7

    constructor (version:4 | 7 = 4) {
        this._version = version
    }

    get version ():4 | 7 {
        return this._version
    }

    run ():string {
        const bytes = randomBytes(16)

        if (this._version === 7) {
            bytes.writeUIntBE(Date.now(), 0, 6)
        }

        bytes[6] = (bytes[6] & 0x0f) | (this._version << 4)
        bytes[8] = (bytes[8] & 0x3f) | 0x80

        const hex = bytes.toString('hex')

        return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
    }
}
