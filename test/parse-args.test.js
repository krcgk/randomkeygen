const { describe, it } = require('node:test')
const assert = require('node:assert/strict')

const { parseArgs, ArgumentError } = require('../dist/parse-args')

const options = {
    length: { type: 'string', short: 'l' },
    separator: { type: 'string', short: 's' },
    upper: { type: 'boolean', short: 'u' },
    help: { type: 'boolean', short: 'h' },
    verbose: { type: 'boolean' },
}

function parse (...args) {
    return parseArgs(args, options)
}

describe('parseArgs', () => {
    it('returns empty results for no arguments', () => {
        assert.deepEqual(parse(), { values: {}, positionals: [] })
    })

    it('collects positionals', () => {
        assert.deepEqual(parse('strong', 'extra').positionals, ['strong', 'extra'])
    })

    it('reads long options with separate or inline values', () => {
        assert.deepEqual(parse('--length', '16').values, { length: '16' })
        assert.deepEqual(parse('--length=16').values, { length: '16' })
        assert.deepEqual(parse('--separator=').values, { separator: '' })
        assert.deepEqual(parse('--separator=a=b').values, { separator: 'a=b' })
        assert.deepEqual(parse('--separator=--').values, { separator: '--' })
    })

    it('reads short options with separate or attached values', () => {
        assert.deepEqual(parse('-l', '16').values, { length: '16' })
        assert.deepEqual(parse('-l16').values, { length: '16' })
        assert.deepEqual(parse('-l=-5').values, { length: '=-5' })
        assert.deepEqual(parse('-s', '-').values, { separator: '-' })
        assert.deepEqual(parse('-s', '').values, { separator: '' })
    })

    it('reads boolean flags', () => {
        assert.deepEqual(parse('-u').values, { upper: true })
        assert.deepEqual(parse('--upper', '--verbose').values, { upper: true, verbose: true })
    })

    it('reads grouped short flags', () => {
        assert.deepEqual(parse('-uh').values, { upper: true, help: true })
        assert.deepEqual(parse('-ul8').values, { upper: true, length: '8' })
        assert.deepEqual(parse('-ul', '8').values, { upper: true, length: '8' })
    })

    it('mixes options and positionals in any order', () => {
        assert.deepEqual(parse('-l', '8', 'strong', '-u'), {
            values: { length: '8', upper: true },
            positionals: ['strong'],
        })
    })

    it('lets the last occurrence win', () => {
        assert.deepEqual(parse('-l', '8', '--length=9').values, { length: '9' })
    })

    it('treats everything after -- as positionals', () => {
        assert.deepEqual(parse('-u', '--', '-l', '--help'), {
            values: { upper: true },
            positionals: ['-l', '--help'],
        })
    })

    it('treats a single dash as a positional', () => {
        assert.deepEqual(parse('-').positionals, ['-'])
    })

    it('does not resolve inherited object keys as options', () => {
        assert.throws(() => parse('--constructor'), /Unknown option '--constructor'/)
        assert.throws(() => parse('--toString=1'), /Unknown option '--toString'/)
    })

    const invalid = [
        [['--secret'], /Unknown option '--secret'/],
        [['-x'], /Unknown option '-x'/],
        [['-ux'], /Unknown option '-x'/],
        [['--upper=yes'], /Option '-u, --upper' does not take an argument/],
        [['--verbose=1'], /Option '--verbose' does not take an argument/],
        [['-l'], /Option '-l, --length <value>' argument missing/],
        [['--length'], /argument missing/],
        [['-l', '-5'], /argument missing/],
        [['-l', '--upper'], /argument missing/],
        [['-ul'], /argument missing/],
    ]

    for (const [args, message] of invalid) {
        it(`rejects ${args.join(' ')}`, () => {
            assert.throws(() => parse(...args), (error) => error instanceof ArgumentError && message.test(error.message))
        })
    }
})
