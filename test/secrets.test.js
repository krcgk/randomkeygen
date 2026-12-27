const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')

const random = require('../dist/random')
const commands = require('../dist/register').default.commands
const { Alphabets, AMBIGUOUS } = require('../dist/statics/alphabets')
const { RandomBytes } = require('../dist/commands/random-bytes')
const { RandomString } = require('../dist/commands/random-string')
const { Pin, isWeakPin } = require('../dist/commands/pin')
const { ObjectId } = require('../dist/commands/object-id')
const { WORDPRESS_KEYS } = require('../dist/commands/wordpress-salts')
const { TinyPassword } = require('../dist/commands/tiny-password')

function run (name, times = 200) {
    return Array.from({ length: times }, () => commands[name].run())
}

function escape (text) {
    return text.replace(/[\\^$.*+?()[\]{}|/-]/g, '\\$&')
}

function onlyFrom (alphabet, length) {
    return new RegExp(`^[${escape(alphabet)}]{${length}}$`)
}

function decodesTo (encoding, size, prefix = '') {
    return (value) => {
        assert.ok(value.startsWith(prefix), value)
        const body = value.slice(prefix.length)
        const bytes = Buffer.from(body, encoding)
        assert.equal(bytes.length, size, value)
        assert.equal(bytes.toString(encoding), body, value)
    }
}

const formats = {
    hex: decodesTo('hex', 32),
    base64: decodesTo('base64', 32),
    base64url: (value) => assert.match(value, /^[A-Za-z0-9_-]{43}$/),
    token: (value) => assert.match(value, /^[A-Za-z0-9_-]{43}$/),
    csrf: (value) => assert.match(value, /^[A-Za-z0-9_-]{43}$/),
    apikey: (value) => assert.match(value, /^[A-Za-z0-9]{32}$/),
    jwt: decodesTo('base64', 32),
    hmac: decodesTo('hex', 32),
    webhook: decodesTo('base64', 32, 'whsec_'),
    totp: (value) => assert.match(value, /^[A-Z2-7]{32}$/),
    salt: decodesTo('hex', 16),
    aes256: decodesTo('hex', 32),
    psk: decodesTo('base64', 32),
    nanoid: (value) => assert.match(value, /^[A-Za-z0-9_-]{21}$/),
    objectid: (value) => assert.match(value, /^[0-9a-f]{24}$/),
    pin: (value) => assert.match(value, /^[0-9]{6}$/),
    wifi: (value) => assert.match(value, onlyFrom(Alphabets.unambiguous, 20)),
    backup: (value) => assert.match(value, /^[0-9a-f]{5}-[0-9a-f]{5}(\n[0-9a-f]{5}-[0-9a-f]{5}){9}$/),
    recovery: (value) => assert.match(value, /^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){7}$/),
    laravel: decodesTo('base64', 32, 'base64:'),
    codeigniter4: decodesTo('hex', 32, 'hex2bin:'),
    symfony: decodesTo('hex', 16),
    django: (value) => assert.match(value, onlyFrom(Alphabets.django, 50)),
    rails: decodesTo('hex', 64),
    flask: decodesTo('hex', 32),
    authjs: decodesTo('base64', 32),
    phoenix: (value) => assert.match(value, onlyFrom(Alphabets.base64, 64)),
}

describe('alphabets', () => {
    it('have no duplicate characters', () => {
        for (const [name, alphabet] of Object.entries(Alphabets)) {
            assert.equal(new Set(alphabet).size, alphabet.length, name)
        }
    })

    it('match their published definitions', () => {
        assert.equal(Alphabets.base62.length, 62)
        assert.equal(Alphabets.base64.length, 64)
        assert.equal(Alphabets.nanoid.length, 64)
        assert.equal(Alphabets.crockford.length, 32)
        assert.equal(Alphabets.django, 'abcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*(-_=+)')
        assert.equal(Alphabets.wordpress.length, 92)
    })

    it('leave look-alike characters out of the unambiguous alphabet', () => {
        for (const chr of AMBIGUOUS) {
            assert.ok(!Alphabets.unambiguous.includes(chr), chr)
        }
    })

    it('keep WordPress salts safe inside single quoted PHP strings', () => {
        assert.ok(!Alphabets.wordpress.includes("'"))
        assert.ok(!Alphabets.wordpress.includes('\\'))
    })
})

describe('secret formats', () => {
    for (const [name, check] of Object.entries(formats)) {
        it(`${name} has the expected format`, () => {
            for (const value of run(name)) {
                check(value)
            }
        })

        if (name !== 'pin') {
            it(`${name} does not repeat`, () => {
                const values = run(name, 2000)
                assert.equal(new Set(values).size, values.length)
            })
        }
    }
})

describe('RandomBytes', () => {
    it('reads the requested number of bytes from crypto.randomBytes', (t) => {
        const randomBytes = t.mock.method(crypto, 'randomBytes', (size) => Buffer.alloc(size, 0xab))
        assert.equal(new RandomBytes(4, 'hex', 'x_').run(), 'x_abababab')
        assert.deepEqual(randomBytes.mock.calls[0].arguments, [4])
    })

    it('can change the byte count', () => {
        const command = new RandomBytes(32, 'hex')
        command.bytes = 64
        assert.match(command.run(), /^[0-9a-f]{128}$/)
    })
})

describe('RandomString', () => {
    it('picks every character with randomInt over the whole alphabet', (t) => {
        const randomInt = t.mock.method(random, 'randomInt', (max) => max - 1)
        assert.equal(new RandomString(3, 'abc', 'p_').run(), 'p_ccc')
        for (const call of randomInt.mock.calls) {
            assert.deepEqual(call.arguments, [3])
        }
    })

    it('can produce every character of its alphabet', () => {
        const seen = new Set(new RandomString(5000, Alphabets.django).run())
        assert.equal(seen.size, Alphabets.django.length)
    })
})

describe('pin', () => {
    it('detects repeated and sequential digits', () => {
        for (const pin of ['0000', '1111', '1234', '4321', '0123', '9876', '123456', '654321', '999999']) {
            assert.equal(isWeakPin(pin), true, pin)
        }
        for (const pin of ['1357', '0912', '1123', '2468', '1212', '901234', '120000']) {
            assert.equal(isWeakPin(pin), false, pin)
        }
    })

    it('draws again when the pin is weak', (t) => {
        const digits = [1, 2, 3, 4, 5, 5, 5, 5, 1, 3, 5, 7]
        t.mock.method(random, 'randomInt', () => digits.shift())
        assert.equal(new Pin(4).run(), '1357')
        assert.equal(digits.length, 0)
    })

    it('never returns a weak pin', () => {
        const command = new Pin(4)
        for (let i = 0; i < 5000; i++) {
            assert.equal(isWeakPin(command.run()), false)
        }
    })
})

describe('objectid', () => {
    it('starts with the current unix time in seconds', () => {
        const before = Math.floor(Date.now() / 1000)
        const id = new ObjectId().run()
        const after = Math.floor(Date.now() / 1000)
        const timestamp = parseInt(id.slice(0, 8), 16)
        assert.ok(timestamp >= before && timestamp <= after, `${timestamp} not in [${before}, ${after}]`)
    })

    it('keeps the process value and increments the counter', () => {
        const command = new ObjectId()
        const first = command.run()
        const second = command.run()
        assert.equal(first.slice(8, 18), second.slice(8, 18))
        assert.equal((parseInt(first.slice(18), 16) + 1) % 0x1000000, parseInt(second.slice(18), 16))
    })

    it('wraps the counter', (t) => {
        t.mock.method(random, 'randomInt', () => 0xffffff)
        const command = new ObjectId()
        assert.ok(command.run().endsWith('ffffff'))
        assert.ok(command.run().endsWith('000000'))
    })
})

describe('wordpress', () => {
    it('outputs the eight wp-config.php definitions', () => {
        for (const output of run('wordpress', 50)) {
            const lines = output.split('\n')
            assert.equal(lines.length, 8)
            lines.forEach((line, index) => {
                const match = line.match(/^define\('([A-Z_]+)',\s+'(.*)'\);$/)
                assert.ok(match, line)
                assert.equal(match[1], WORDPRESS_KEYS[index])
                assert.match(match[2], onlyFrom(Alphabets.wordpress, 64))
            })
            const columns = lines.map((line) => line.match(/^define\('[A-Z_]+',\s+/)[0].length)
            assert.deepEqual(new Set(columns), new Set([27]))
        }
    })
})

describe('no ambiguous option', () => {
    it('leaves look-alike characters out of passwords', () => {
        const command = new TinyPassword(5000)
        command.excludeAmbiguous = true
        const output = command.run()
        for (const chr of AMBIGUOUS) {
            assert.ok(!output.includes(chr), chr)
        }
        assert.equal(new Set(output).size, 62 - AMBIGUOUS.length)
    })
})
