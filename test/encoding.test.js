const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')

const { base32, encode } = require('../dist/encoding')

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function referenceBase32 (bytes) {
    const bits = [...bytes].map((byte) => byte.toString(2).padStart(8, '0')).join('')
    const padded = bits.padEnd(Math.ceil(bits.length / 5) * 5, '0')
    return (padded.match(/.{5}/g) || []).map((chunk) => BASE32_ALPHABET[parseInt(chunk, 2)]).join('')
}

describe('base32', () => {
    it('matches the RFC 4648 test vectors without padding', () => {
        const vectors = [
            ['', ''],
            ['f', 'MY'],
            ['fo', 'MZXQ'],
            ['foo', 'MZXW6'],
            ['foob', 'MZXW6YQ'],
            ['fooba', 'MZXW6YTB'],
            ['foobar', 'MZXW6YTBOI'],
        ]
        for (const [input, output] of vectors) {
            assert.equal(base32(Buffer.from(input)), output)
        }
    })

    it('matches a bitwise reference implementation for random input', () => {
        for (let size = 0; size < 70; size++) {
            const bytes = crypto.randomBytes(size)
            assert.equal(base32(bytes), referenceBase32(bytes))
        }
    })

    it('encodes edge bytes', () => {
        assert.equal(base32(Buffer.alloc(5, 0)), 'AAAAAAAA')
        assert.equal(base32(Buffer.alloc(5, 0xff)), '77777777')
    })
})

describe('encode', () => {
    it('encodes hex and base64', () => {
        const bytes = Buffer.from([0xfb, 0xff, 0x00, 0x10])
        assert.equal(encode(bytes, 'hex'), 'fbff0010')
        assert.equal(encode(bytes, 'base64'), '+/8AEA==')
    })

    it('encodes unpadded base64url', () => {
        assert.equal(encode(Buffer.from([0xfb, 0xff]), 'base64url'), '-_8')
        assert.equal(encode(Buffer.from([0xfb, 0xff, 0xbf]), 'base64url'), '-_-_')
    })

    it('produces base64url that decodes back to the same bytes', () => {
        for (let size = 0; size < 70; size++) {
            const bytes = crypto.randomBytes(size)
            const encoded = encode(bytes, 'base64url')
            assert.match(encoded, /^[A-Za-z0-9_-]*$/)
            const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
            assert.deepEqual(Buffer.from(base64, 'base64'), bytes)
        }
    })
})
