const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')

const random = require('../dist/random')
const { Charsets } = require('../dist/statics/charsets')
const { TinyPassword } = require('../dist/commands/tiny-password')
const { StrongPassword } = require('../dist/commands/strong-password')
const { UltraPassword } = require('../dist/commands/ultra-password')
const { CodeigniterAppKey } = require('../dist/commands/codeigniter-app-key')
const { CommandManager } = require('../dist/managers/command-manager')

const presets = [
    { name: 'tiny', Command: TinyPassword, length: 12, charsets: ['alpha', 'numeric'] },
    { name: 'strong', Command: StrongPassword, length: 36, charsets: ['alpha', 'numeric', 'special'] },
    { name: 'ultra', Command: UltraPassword, length: 50, charsets: ['alpha', 'numeric', 'special', 'ultra'] },
]

function charsOf (charsets) {
    return new Set(charsets.flatMap((charset) => Charsets[charset]))
}

function chiSquareCritical (df, z) {
    const a = 2 / (9 * df)
    return df * Math.pow(1 - a + z * Math.sqrt(a), 3)
}

describe('Charsets', () => {
    it('contains the expected characters without duplicates', () => {
        assert.equal(Charsets.alpha.length, 52)
        assert.equal(Charsets.numeric.length, 10)
        assert.equal(Charsets.special.length, 11)
        assert.equal(Charsets.ultra.length, 13)

        const all = Object.values(Charsets).flat()
        assert.equal(new Set(all).size, all.length)
    })
})

for (const { name, Command, length, charsets } of presets) {
    describe(`${name} password`, () => {
        it(`always has exactly ${length} characters`, () => {
            const command = new Command()
            for (let i = 0; i < 5000; i++) {
                assert.equal(command.run().length, length)
            }
        })

        it('only uses characters from its charsets', () => {
            const allowed = charsOf(charsets)
            const command = new Command()
            for (let i = 0; i < 2000; i++) {
                for (const chr of command.run()) {
                    assert.ok(allowed.has(chr), `unexpected character ${JSON.stringify(chr)}`)
                }
            }
        })

        it('can produce every character of its charsets', () => {
            const allowed = charsOf(charsets)
            const seen = new Set()
            const command = new Command()
            for (let i = 0; i < 2000 && seen.size < allowed.size; i++) {
                for (const chr of command.run()) {
                    seen.add(chr)
                }
            }
            assert.deepEqual([...seen].sort(), [...allowed].sort())
        })
    })
}

describe('codeigniter key', () => {
    it('is 32 uppercase alphanumeric characters', () => {
        const command = new CodeigniterAppKey()
        for (let i = 0; i < 2000; i++) {
            assert.match(command.run(), /^[A-Z0-9]{32}$/)
        }
    })
})

describe('randomness', () => {
    it('picks characters uniformly', () => {
        const command = new UltraPassword(1000)
        const alphabet = [...charsOf(['alpha', 'numeric', 'special', 'ultra'])]
        const counts = new Map(alphabet.map((chr) => [chr, 0]))
        const samples = 400

        for (let i = 0; i < samples; i++) {
            for (const chr of command.run()) {
                counts.set(chr, counts.get(chr) + 1)
            }
        }

        const expected = (samples * 1000) / alphabet.length
        let chiSquare = 0
        for (const count of counts.values()) {
            chiSquare += Math.pow(count - expected, 2) / expected
        }

        assert.ok(
            chiSquare < chiSquareCritical(alphabet.length - 1, 4.753),
            `chi-square ${chiSquare.toFixed(2)} indicates a biased distribution`
        )
    })

    it('does not use Math.random', (t) => {
        t.mock.method(Math, 'random', () => {
            throw new Error('Math.random must not be used')
        })

        for (const { Command } of presets) {
            new Command().run()
        }
        new CodeigniterAppKey().run()
    })

    it('draws every character from crypto.randomBytes', (t) => {
        const randomBytes = t.mock.method(crypto, 'randomBytes', (size) => Buffer.alloc(size, 0))

        assert.equal(new TinyPassword(8).run(), 'AAAAAAAA')
        assert.equal(randomBytes.mock.callCount(), 8)
    })

    it('picks characters by index of the random value', (t) => {
        const randomInt = t.mock.method(random, 'randomInt', (max) => max - 1)

        assert.equal(new TinyPassword(4).run(), '9999')
        for (const call of randomInt.mock.calls) {
            assert.deepEqual(call.arguments, [62])
        }
    })

    it('does not repeat keys', () => {
        const command = new TinyPassword()
        const keys = new Set()
        for (let i = 0; i < 20000; i++) {
            keys.add(command.run())
        }
        assert.equal(keys.size, 20000)
    })
})

describe('CommandManager', () => {
    function manager () {
        return new CommandManager({ tinyPassword: new TinyPassword() })
    }

    it('runs registered commands', () => {
        assert.match(manager().run('tinyPassword'), /^[A-Za-z0-9]{12}$/)
    })

    it('returns the configured command instance', () => {
        const command = manager().get('tinyPassword')
        command.length = 40
        command.charsets = ['numeric']
        assert.match(command.run(), /^[0-9]{40}$/)
    })

    it('rejects unknown commands', () => {
        assert.throws(() => manager().run('missing'), /Command Not Found/)
        assert.throws(() => manager().run('constructor'), /Command Not Found/)
    })
})
