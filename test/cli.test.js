const { describe, it } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { join } = require('node:path')

const bin = join(__dirname, '..', 'dist', 'randomkeygen.js')
const pkg = require('../package.json')

function cli (...args) {
    const result = spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' })
    return { status: result.status, stdout: result.stdout, stderr: result.stderr }
}

function key (...args) {
    const result = cli(...args)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stderr, '')
    assert.match(result.stdout, /^[^\n]+\n$/)
    return result.stdout.slice(0, -1)
}

describe('cli commands', () => {
    it('generates a tiny password by default', () => {
        assert.match(key(), /^[A-Za-z0-9]{12}$/)
        assert.match(key('tiny'), /^[A-Za-z0-9]{12}$/)
    })

    it('generates a strong password', () => {
        assert.match(key('strong'), /^[A-Za-z0-9#*@&?!.,:;=]{36}$/)
    })

    it('generates an ultra password', () => {
        assert.match(key('ultra'), /^[A-Za-z0-9#*@&?!.,:;={}[\]<>|/$_\-~^]{50}$/)
    })

    it('generates a codeigniter key', () => {
        assert.match(key('codeigniter'), /^[A-Z0-9]{32}$/)
    })

    it('generates a passphrase', () => {
        assert.match(key('phrase', '-s', ' '), /^[a-z-]+( [a-z-]+){5}$/)
    })

    it('generates identifiers', () => {
        assert.match(key('uuid'), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
        assert.match(key('uuidv7'), /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
        assert.match(key('ulid'), /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/)
    })

    it('generates a different key on every run', () => {
        const keys = new Set(Array.from({ length: 20 }, () => key('strong')))
        assert.equal(keys.size, 20)
    })
})

describe('cli options', () => {
    it('supports length and charsets', () => {
        assert.match(key('-l', '16', '-c', 'numeric'), /^[0-9]{16}$/)
        assert.match(key('--length=64', '--charsets=alpha,special'), /^[A-Za-z#*@&?!.,:;=]{64}$/)
        assert.match(key('-c', 'numeric, ultra', '-l', '30'), /^[0-9{}[\]<>|/$_\-~^]{30}$/)
    })

    it('applies options to a named command', () => {
        assert.match(key('strong', '-l', '8'), /^[A-Za-z0-9#*@&?!.,:;=]{8}$/)
        assert.match(key('-l', '8', 'ultra'), /^[A-Za-z0-9#*@&?!.,:;={}[\]<>|/$_\-~^]{8}$/)
    })

    it('supports the length limits', () => {
        assert.equal(key('-l', '1').length, 1)
        assert.equal(key('-l', '4096').length, 4096)
    })

    it('uppercases with -u', () => {
        assert.match(key('-u', '-l', '200', '-c', 'alpha'), /^[A-Z]{200}$/)
        assert.match(key('uuid', '-u'), /^[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/)
    })

    it('supports byte counts for secrets', () => {
        assert.match(key('hex', '-b', '16'), /^[0-9a-f]{32}$/)
        assert.match(key('base64url', '--bytes=3'), /^[A-Za-z0-9_-]{4}$/)
        assert.equal(Buffer.from(key('jwt', '-b', '64'), 'base64').length, 64)
        assert.match(key('totp', '-b', '40'), /^[A-Z2-7]{64}$/)
        assert.match(key('csrf', '-b', '16'), /^[A-Za-z0-9_-]{22}$/)
    })

    it('supports api key prefixes', () => {
        assert.match(key('apikey', '-p', 'myapp_'), /^myapp_[A-Za-z0-9]{32}$/)
        assert.match(key('apikey', '--prefix=pk-test-', '-l', '48'), /^pk-test-[A-Za-z0-9]{48}$/)
    })

    it('supports command specific lengths', () => {
        assert.match(key('pin', '-l', '4'), /^[0-9]{4}$/)
        assert.match(key('wifi', '-l', '63'), /^[A-Za-z0-9]{63}$/)
        assert.match(key('nanoid', '-l', '10'), /^[A-Za-z0-9_-]{10}$/)
    })

    it('leaves out look-alike characters with -a', () => {
        assert.match(key('strong', '-a', '-l', '500'), /^[^0O1lI]{500}$/)
        assert.match(key('--no-ambiguous', '-l', '500'), /^[^0O1lI]{500}$/)
    })

    it('generates framework keys', () => {
        assert.match(key('laravel'), /^base64:[A-Za-z0-9+/]{43}=$/)
        assert.match(key('codeigniter4'), /^hex2bin:[0-9a-f]{64}$/)
        assert.match(key('symfony'), /^[0-9a-f]{32}$/)
        assert.match(key('rails'), /^[0-9a-f]{128}$/)
        assert.match(key('flask'), /^[0-9a-f]{64}$/)
        assert.match(key('authjs'), /^[A-Za-z0-9+/]{43}=$/)
        assert.equal(key('django').length, 50)
        assert.equal(key('phoenix').length, 64)
    })

    it('generates key pairs', () => {
        const pem = /^-----BEGIN PRIVATE KEY-----\n[A-Za-z0-9+/=\n]+-----END PRIVATE KEY-----\n-----BEGIN PUBLIC KEY-----\n[A-Za-z0-9+/=\n]+-----END PUBLIC KEY-----\n$/
        for (const args of [['ed25519'], ['rsa', '--size', '2048']]) {
            const result = cli(...args)
            assert.equal(result.status, 0, result.stderr)
            assert.match(result.stdout, pem)
        }
        assert.equal(JSON.parse(key('ed25519', '--format', 'jwk')).crv, 'Ed25519')
        assert.match(cli('wireguard').stdout, /^PrivateKey = \S{44}\nPublicKey = \S{44}\n$/)
    })

    it('reports key pairs the runtime cannot generate without usage hints', () => {
        const result = cli('mlkem')
        if (result.status === 0) {
            assert.match(result.stdout, /^-----BEGIN PRIVATE KEY-----/)
            return
        }
        assert.equal(result.status, 1)
        assert.equal(result.stdout, '')
        assert.equal(result.stderr, `error: ml-kem-768 keys are not supported by Node.js ${process.version}\n`)
    })

    it('prints multi line outputs', () => {
        const result = cli('wordpress')
        assert.equal(result.status, 0)
        assert.equal(result.stdout.split('\n').length, 9)
        assert.ok(result.stdout.endsWith("');\n"))
        assert.equal(cli('backup').stdout.split('\n').length, 11)
    })

    it('lists every command group in help', () => {
        const output = cli('-h').stdout
        for (const heading of ['Passwords:', 'Secrets & tokens:', 'Identifiers:', 'Key pairs:', 'Frameworks:']) {
            assert.ok(output.includes(heading), heading)
        }
        for (const name of ['laravel', 'wordpress', 'totp', 'objectid', 'pin', 'csrf']) {
            assert.match(output, new RegExp(`^  ${name} `, 'm'))
        }
    })

    it('supports passphrase word count and separator', () => {
        assert.match(key('phrase', '-w', '3', '-s', ' '), /^[a-z-]+( [a-z-]+){2}$/)
        assert.match(key('phrase', '--words=10', '--separator=.'), /^[a-z-]+(\.[a-z-]+){9}$/)
        assert.match(key('phrase', '-w', '4', '-s', '_', '-u'), /^[A-Z-]+(_[A-Z-]+){3}$/)
    })

    it('prints the package version', () => {
        assert.equal(key('-v'), pkg.version)
        assert.equal(key('--version'), pkg.version)
    })

    it('prints help', () => {
        const result = cli('--help')
        assert.equal(result.status, 0)
        assert.match(result.stdout, /^Usage: randomkeygen/)
    })
})

describe('cli errors', () => {
    const invalid = [
        [['-l', '0'], /Length must be between 1 and 4096/],
        [['-l', '4097'], /Length must be between 1 and 4096/],
        [['-l', '1.5'], /Invalid length: 1\.5/],
        [['-l', 'abc'], /Invalid length: abc/],
        [['-l=-5'], /Invalid length/],
        [['-l'], /argument missing/],
        [['-c', 'emoji'], /Unknown charset: emoji/],
        [['-c', 'alpha,'], /Unknown charset: /],
        [['nope'], /Unknown command: nope/],
        [['tiny', 'strong'], /Unexpected argument: strong/],
        [['--secret'], /Unknown option '--secret'/],
        [['phrase', '-w', '0'], /Words must be between 1 and 64/],
        [['phrase', '-w', '65'], /Words must be between 1 and 64/],
        [['phrase', '-s', 'a\nb'], /Separator must not contain line breaks/],
        [['phrase', '-l', '10'], /Option --length is not supported by phrase/],
        [['strong', '-w', '4'], /Option --words is not supported by strong/],
        [['uuid', '-c', 'numeric'], /Option --charsets is not supported by uuid/],
        [['ulid', '-s', '-'], /Option --separator is not supported by ulid/],
        [['hex', '-b', '0'], /Bytes must be between 1 and 1024/],
        [['hex', '-b', '1025'], /Bytes must be between 1 and 1024/],
        [['jwt', '-b', '16'], /Bytes must be between 32 and 1024/],
        [['totp', '-b', '8'], /Bytes must be between 16 and 64/],
        [['csrf', '-b', '8'], /Bytes must be between 16 and 1024/],
        [['webhook', '-b', '128'], /Bytes must be between 24 and 64/],
        [['pin', '-l', '3'], /Length must be between 4 and 12/],
        [['wifi', '-l', '7'], /Length must be between 8 and 63/],
        [['wifi', '-l', '64'], /Length must be between 8 and 63/],
        [['apikey', '-l', '8'], /Length must be between 16 and 256/],
        [['apikey', '-p', 'sk live'], /Prefix must be 1-32 letters/],
        [['apikey', '-p', 'a'.repeat(33)], /Prefix must be 1-32 letters/],
        [['apikey', '--prefix='], /Prefix must be 1-32 letters/],
        [['laravel', '-b', '16'], /Option --bytes is not supported by laravel/],
        [['aes256', '-b', '16'], /Option --bytes is not supported by aes256/],
        [['hex', '-u'], /Option --upper is not supported by hex/],
        [['laravel', '-u'], /Option --upper is not supported by laravel/],
        [['hex', '-p', 'x'], /Option --prefix is not supported by hex/],
        [['phrase', '-a'], /Option --no-ambiguous is not supported by phrase/],
        [['pin', '-c', 'alpha'], /Option --charsets is not supported by pin/],
        [['rsa', '--size', '1024'], /Size of rsa must be one of 2048, 3072, 4096: 1024/],
        [['mlkem', '--size', '256'], /Size of mlkem must be one of 512, 768, 1024: 256/],
        [['mldsa', '--size', '128'], /Size of mldsa must be one of 44, 65, 87: 128/],
        [['ed25519', '--size', '256'], /Option --size is not supported by ed25519/],
        [['rsa', '--format', 'der'], /Format must be pem or jwk: der/],
        [['wireguard', '--format', 'jwk'], /Option --format is not supported by wireguard/],
        [['laravel', '--format', 'jwk'], /Option --format is not supported by laravel/],
    ]

    for (const [args, message] of invalid) {
        it(`rejects ${args.join(' ')}`, () => {
            const result = cli(...args)
            assert.equal(result.status, 1)
            assert.equal(result.stdout, '')
            assert.match(result.stderr, message)
        })
    }
})
