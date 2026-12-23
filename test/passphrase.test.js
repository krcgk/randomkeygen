const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const { readFileSync } = require('node:fs')

const random = require('../dist/random')
const { Wordlist, WORDLIST_PATH } = require('../dist/statics/wordlist')
const { Passphrase } = require('../dist/commands/passphrase')

const EFF_LARGE_WORDLIST_SHA256 = 'addd35536511597a02fa0a9ff1e5284677b8883b83e986e43f15a3db996b903e'

describe('EFF large wordlist', () => {
    it('is the unmodified file published by EFF', () => {
        const hash = crypto.createHash('sha256').update(readFileSync(WORDLIST_PATH)).digest('hex')
        assert.equal(hash, EFF_LARGE_WORDLIST_SHA256)
    })

    it('maps every dice roll from 11111 to 66666 to a unique word', () => {
        const lines = readFileSync(WORDLIST_PATH, 'utf8').trim().split('\n')
        const rolls = lines.map((line) => line.split('\t')[0])
        const expected = []
        for (let i = 0; i < 7776; i++) {
            expected.push(i.toString(6).padStart(5, '0').replace(/./g, (digit) => String(Number(digit) + 1)))
        }
        assert.deepEqual(rolls, expected)
        assert.equal(new Set(Wordlist.words()).size, 7776)
    })

    it('contains lowercase words only', () => {
        for (const word of Wordlist.words()) {
            assert.match(word, /^[a-z-]+$/)
        }
    })
})

describe('passphrase', () => {
    const words = new Set(Wordlist.words())

    it('has six words separated by dashes by default', (t) => {
        t.mock.method(random, 'randomInt', () => 0)
        assert.equal(new Passphrase().run(), 'abacus-abacus-abacus-abacus-abacus-abacus')
    })

    it('only uses words from the wordlist', () => {
        const command = new Passphrase(8, ' ')
        for (let i = 0; i < 2000; i++) {
            const parts = command.run().split(' ')
            assert.equal(parts.length, 8)
            for (const word of parts) {
                assert.ok(words.has(word), `unexpected word ${JSON.stringify(word)}`)
            }
        }
    })

    it('supports custom word counts and separators', () => {
        assert.equal(new Passphrase(1, '.').run().split('.').length, 1)
        assert.equal(new Passphrase(12, '.').run().split('.').length, 12)
        assert.equal(new Passphrase(3, '').run().includes(' '), false)
    })

    it('picks every word over the whole wordlist', (t) => {
        const randomInt = t.mock.method(random, 'randomInt', () => 7775)

        assert.equal(new Passphrase(4, ' ').run(), 'zoom zoom zoom zoom')
        assert.equal(randomInt.mock.callCount(), 4)
        for (const call of randomInt.mock.calls) {
            assert.deepEqual(call.arguments, [7776])
        }
    })

    it('draws every word from crypto.randomBytes', (t) => {
        const randomBytes = t.mock.method(crypto, 'randomBytes', (size) => Buffer.alloc(size, 0))

        assert.equal(new Passphrase(3, ' ').run(), 'abacus abacus abacus')
        assert.equal(randomBytes.mock.callCount(), 3)
    })

    it('does not repeat passphrases', () => {
        const command = new Passphrase()
        const phrases = new Set()
        for (let i = 0; i < 20000; i++) {
            phrases.add(command.run())
        }
        assert.equal(phrases.size, 20000)
    })
})
