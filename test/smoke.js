const assert = require('assert')
const { spawnSync } = require('child_process')
const { join } = require('path')

const PEM_PAIR = /^-----BEGIN PRIVATE KEY-----\n[A-Za-z0-9+/=\n]+-----END PRIVATE KEY-----\n-----BEGIN PUBLIC KEY-----\n[A-Za-z0-9+/=\n]+-----END PUBLIC KEY-----\n$/

const bin = join(__dirname, '..', 'dist', 'randomkeygen.js')

function cli (args) {
    return spawnSync(process.execPath, [bin].concat(args), { encoding: 'utf8' })
}

const valid = [
    [[], /^[A-Za-z0-9]{12}\n$/],
    [['strong'], /^[A-Za-z0-9#*@&?!.,:;=]{36}\n$/],
    [['ultra'], /^[A-Za-z0-9#*@&?!.,:;={}[\]<>|/$_\-~^]{50}\n$/],
    [['codeigniter'], /^[A-Z0-9]{32}\n$/],
    [['-l', '16', '-c', 'numeric'], /^[0-9]{16}\n$/],
    [['strong', '-l', '8', '-u'], /^[A-Z0-9#*@&?!.,:;=]{8}\n$/],
    [['phrase', '-w', '4', '-s', ' '], /^[a-z-]+( [a-z-]+){3}\n$/],
    [['uuid'], /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\n$/],
    [['uuidv7'], /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\n$/],
    [['ulid'], /^[0-7][0-9A-HJKMNP-TV-Z]{25}\n$/],
    [['--version'], /^\d+\.\d+\.\d+\n$/],
    [['pin'], /^[0-9]{6}\n$/],
    [['wifi'], /^[A-Za-z0-9]{20}\n$/],
    [['backup'], /^([0-9a-f]{5}-[0-9a-f]{5}\n){10}$/],
    [['recovery'], /^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){7}\n$/],
    [['hex', '-b', '16'], /^[0-9a-f]{32}\n$/],
    [['base64'], /^[A-Za-z0-9+/]{43}=\n$/],
    [['base64url'], /^[A-Za-z0-9_-]{43}\n$/],
    [['csrf'], /^[A-Za-z0-9_-]{43}\n$/],
    [['apikey', '-p', 'myapp_'], /^myapp_[A-Za-z0-9]{32}\n$/],
    [['webhook'], /^whsec_[A-Za-z0-9+/]{43}=\n$/],
    [['totp'], /^[A-Z2-7]{32}\n$/],
    [['nanoid'], /^[A-Za-z0-9_-]{21}\n$/],
    [['objectid'], /^[0-9a-f]{24}\n$/],
    [['laravel'], /^base64:[A-Za-z0-9+/]{43}=\n$/],
    [['codeigniter4'], /^hex2bin:[0-9a-f]{64}\n$/],
    [['django'], /^.{50}\n$/],
    [['rails'], /^[0-9a-f]{128}\n$/],
    [['wordpress'], /^(define\('[A-Z_]+',\s+'.{64}'\);\n){8}$/],
    [['strong', '-a', '-l', '200'], /^[^0O1lI]{200}\n$/],
    [['ed25519'], PEM_PAIR],
    [['rsa', '--size', '2048'], PEM_PAIR],
    [['wireguard'], /^PrivateKey = [A-Za-z0-9+/]{43}=\nPublicKey = [A-Za-z0-9+/]{43}=\n$/],
]

const optional = [
    [['mlkem'], PEM_PAIR, /^error: ml-kem-768 keys are not supported by Node\.js v[\d.]+\n$/],
    [['mldsa'], PEM_PAIR, /^error: ml-dsa-65 keys are not supported by Node\.js v[\d.]+\n$/],
    [['ed25519', '--format', 'jwk'], /^\{.*"crv":"Ed25519".*\}\n$/, /^error: jwk export of ed25519 keys is not supported by Node\.js v[\d.]+\n$/],
]

const invalid = [
    [['-l', '0'], /Length must be between 1 and 4096/],
    [['-c', 'emoji'], /Unknown charset: emoji/],
    [['uuid', '-l', '5'], /Option --length is not supported by uuid/],
    [['--secret'], /Unknown option '--secret'/],
]

for (const [args, output] of valid) {
    const result = cli(args)
    assert.strictEqual(result.status, 0, `${args.join(' ')}: ${result.stderr}`)
    assert.strictEqual(result.stderr, '', args.join(' '))
    assert.ok(output.test(result.stdout), `${args.join(' ')}: ${JSON.stringify(result.stdout)}`)
}

for (const [args, message] of invalid) {
    const result = cli(args)
    assert.strictEqual(result.status, 1, args.join(' '))
    assert.strictEqual(result.stdout, '', args.join(' '))
    assert.ok(message.test(result.stderr), `${args.join(' ')}: ${result.stderr}`)
}

for (const [args, output, unsupported] of optional) {
    const result = cli(args)
    if (result.status === 0) {
        assert.ok(output.test(result.stdout), `${args.join(' ')}: ${JSON.stringify(result.stdout)}`)
    } else {
        assert.strictEqual(result.status, 1, args.join(' '))
        assert.strictEqual(result.stdout, '', args.join(' '))
        assert.ok(unsupported.test(result.stderr), `${args.join(' ')}: ${result.stderr}`)
    }
}

console.log(`smoke ok on node ${process.version}: ${valid.length + invalid.length + optional.length} checks`)
