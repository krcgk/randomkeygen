import { randomBytes } from 'crypto'

const RANGE = 0x100000000

export function randomInt (max:number):number {
    if (!Number.isSafeInteger(max) || max < 1 || max > RANGE) {
        throw new RangeError(`max must be an integer between 1 and ${RANGE}: ${max}`)
    }

    const limit = RANGE - (RANGE % max)

    for (;;) {
        const value = randomBytes(4).readUInt32BE(0)

        if (value < limit) {
            return value % max
        }
    }
}
