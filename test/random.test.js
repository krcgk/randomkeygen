const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')

const { randomInt } = require('../dist/random')

const RANGE = 0x100000000

function uint32 (...values) {
    const queue = values.slice()
    return (size) => {
        assert.equal(size, 4)
        assert.ok(queue.length > 0, 'randomBytes called more often than expected')
        const buffer = Buffer.alloc(4)
        buffer.writeUInt32BE(queue.shift(), 0)
        return buffer
    }
}

function chiSquareCritical (df, z) {
    const a = 2 / (9 * df)
    return df * Math.pow(1 - a + z * Math.sqrt(a), 3)
}

describe('randomInt', () => {
    it('stays within [0, max)', () => {
        for (const max of [1, 2, 3, 10, 62, 86, 7776, 1000003, RANGE]) {
            for (let i = 0; i < 2000; i++) {
                const value = randomInt(max)
                assert.ok(Number.isInteger(value) && value >= 0 && value < max, `${value} for max ${max}`)
            }
        }
    })

    it('always returns 0 for max 1', () => {
        for (let i = 0; i < 100; i++) {
            assert.equal(randomInt(1), 0)
        }
    })

    it('reads 32 bits from crypto.randomBytes', (t) => {
        const randomBytes = t.mock.method(crypto, 'randomBytes', uint32(0x01020304))
        assert.equal(randomInt(RANGE), 0x01020304)
        assert.equal(randomBytes.mock.callCount(), 1)
    })

    it('maps accepted values with modulo', (t) => {
        t.mock.method(crypto, 'randomBytes', uint32(0, 61, 62, 123))
        assert.deepEqual([randomInt(62), randomInt(62), randomInt(62), randomInt(62)], [0, 61, 0, 61])
    })

    it('rejects values from the incomplete last block', (t) => {
        const limit = RANGE - (RANGE % 62)
        const randomBytes = t.mock.method(crypto, 'randomBytes', uint32(limit, RANGE - 1, limit - 1))
        assert.equal(randomInt(62), (limit - 1) % 62)
        assert.equal(randomBytes.mock.callCount(), 3)
    })

    it('accepts every value when max divides the range', (t) => {
        t.mock.method(crypto, 'randomBytes', uint32(RANGE - 1))
        assert.equal(randomInt(32), 31)
    })

    it('rejects the single biased value for max 3', (t) => {
        const randomBytes = t.mock.method(crypto, 'randomBytes', uint32(RANGE - 1, 5))
        assert.equal(randomInt(3), 2)
        assert.equal(randomBytes.mock.callCount(), 2)
    })

    it('rejects invalid max values', () => {
        for (const max of [0, -1, 1.5, NaN, Infinity, RANGE + 1, '62']) {
            assert.throws(() => randomInt(max), RangeError)
        }
    })

    for (const max of [3, 62, 86]) {
        it(`is uniform for max ${max}`, () => {
            const samples = 200000
            const counts = new Array(max).fill(0)
            for (let i = 0; i < samples; i++) {
                counts[randomInt(max)]++
            }

            const expected = samples / max
            const chiSquare = counts.reduce((sum, count) => sum + Math.pow(count - expected, 2) / expected, 0)

            assert.ok(
                chiSquare < chiSquareCritical(max - 1, 4.753),
                `chi-square ${chiSquare.toFixed(2)} indicates a biased distribution`
            )
        })
    }

    it('is uniform over the 7776 word indexes', () => {
        const samples = 777600
        const counts = new Array(7776).fill(0)
        for (let i = 0; i < samples; i++) {
            counts[randomInt(7776)]++
        }

        const expected = samples / 7776
        const chiSquare = counts.reduce((sum, count) => sum + Math.pow(count - expected, 2) / expected, 0)

        assert.ok(
            chiSquare < chiSquareCritical(7775, 4.753),
            `chi-square ${chiSquare.toFixed(2)} indicates a biased distribution`
        )
    })
})
