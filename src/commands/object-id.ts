import { randomBytes } from 'crypto'
import { CommandInterface } from './command-interface'
import { randomInt } from './../random'

const COUNTER_RANGE = 0x1000000

export class ObjectId implements CommandInterface {
    private _processRandom:Buffer | undefined
    private _counter:number | undefined

    run ():string {
        if (this._processRandom === undefined || this._counter === undefined) {
            this._processRandom = randomBytes(5)
            this._counter = randomInt(COUNTER_RANGE)
        }

        const bytes = Buffer.alloc(12)

        bytes.writeUInt32BE(Math.floor(Date.now() / 1000), 0)
        this._processRandom.copy(bytes, 4)
        bytes.writeUIntBE(this._counter, 9, 3)

        this._counter = (this._counter + 1) % COUNTER_RANGE

        return bytes.toString('hex')
    }
}
