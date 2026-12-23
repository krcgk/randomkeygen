const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')

const { Uuid } = require('../dist/commands/uuid')
const { Ulid, CROCKFORD_BASE32 } = require('../dist/commands/ulid')

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const UUID_V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const ULID = /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/

function uuidV7Timestamp (uuid) {
    return parseInt(uuid.replace(/-/g, '').slice(0, 12), 16)
}

function ulidTimestamp (ulid) {
    return [...ulid.slice(0, 10)].reduce((time, chr) => time * 32 + CROCKFORD_BASE32.indexOf(chr), 0)
}

function unique (command, count) {
    const ids = new Set()
    for (let i = 0; i < count; i++) {
        ids.add(command.run())
    }
    return ids.size
}

describe('uuid v4', () => {
    it('follows RFC 9562 version 4 layout', () => {
        const command = new Uuid(4)
        for (let i = 0; i < 2000; i++) {
            assert.match(command.run(), UUID_V4)
        }
    })

    it('fills the random bits from crypto.randomBytes', (t) => {
        t.mock.method(crypto, 'randomBytes', (size) => Buffer.alloc(size, 0xff))
        assert.equal(new Uuid(4).run(), 'ffffffff-ffff-4fff-bfff-ffffffffffff')
    })

    it('keeps only version and variant bits fixed', (t) => {
        t.mock.method(crypto, 'randomBytes', (size) => Buffer.alloc(size, 0))
        assert.equal(new Uuid(4).run(), '00000000-0000-4000-8000-000000000000')
    })

    it('does not repeat', () => {
        assert.equal(unique(new Uuid(4), 20000), 20000)
    })
})

describe('uuid v7', () => {
    it('follows RFC 9562 version 7 layout', () => {
        const command = new Uuid(7)
        for (let i = 0; i < 2000; i++) {
            assert.match(command.run(), UUID_V7)
        }
    })

    it('starts with the current unix time in milliseconds', () => {
        const before = Date.now()
        const uuid = new Uuid(7).run()
        const after = Date.now()
        const timestamp = uuidV7Timestamp(uuid)
        assert.ok(timestamp >= before && timestamp <= after, `${timestamp} not in [${before}, ${after}]`)
    })

    it('encodes a fixed time exactly', (t) => {
        t.mock.method(Date, 'now', () => 0x0123456789ab)
        assert.match(new Uuid(7).run(), /^01234567-89ab-7/)
    })

    it('fills the random bits from crypto.randomBytes', (t) => {
        t.mock.method(Date, 'now', () => 0)
        t.mock.method(crypto, 'randomBytes', (size) => Buffer.alloc(size, 0xff))
        assert.equal(new Uuid(7).run(), '00000000-0000-7fff-bfff-ffffffffffff')
    })

    it('does not repeat', () => {
        assert.equal(unique(new Uuid(7), 20000), 20000)
    })
})

describe('ulid', () => {
    it('is 26 Crockford base32 characters', () => {
        const command = new Ulid()
        for (let i = 0; i < 2000; i++) {
            assert.match(command.run(), ULID)
        }
    })

    it('starts with the current unix time in milliseconds', () => {
        const before = Date.now()
        const ulid = new Ulid().run()
        const after = Date.now()
        const timestamp = ulidTimestamp(ulid)
        assert.ok(timestamp >= before && timestamp <= after, `${timestamp} not in [${before}, ${after}]`)
    })

    it('encodes the maximum timestamp', (t) => {
        t.mock.method(Date, 'now', () => Math.pow(2, 48) - 1)
        assert.equal(new Ulid().run().slice(0, 10), '7ZZZZZZZZZ')
    })

    it('draws the random part from crypto.randomBytes', (t) => {
        t.mock.method(Date, 'now', () => 0)
        const randomBytes = t.mock.method(crypto, 'randomBytes', (size) => Buffer.alloc(size, 0xff))
        assert.equal(new Ulid().run(), '0000000000ZZZZZZZZZZZZZZZZ')
        assert.equal(randomBytes.mock.callCount(), 16)
    })

    it('does not repeat', () => {
        assert.equal(unique(new Ulid(), 20000), 20000)
    })
})
