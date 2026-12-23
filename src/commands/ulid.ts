import { randomInt } from './../random'
import { CommandInterface } from './command-interface'

export const CROCKFORD_BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

export class Ulid implements CommandInterface {
    run ():string {
        let time = Date.now()
        let timestamp = ''

        for (let i = 0; i < 10; i++) {
            timestamp = CROCKFORD_BASE32[time % 32] + timestamp
            time = Math.floor(time / 32)
        }

        const randomness = Array.from({ length: 16 }, () => CROCKFORD_BASE32[randomInt(32)]).join('')

        return timestamp + randomness
    }
}
